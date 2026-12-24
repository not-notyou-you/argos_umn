# CI/CD Argos: deploy otomatis saat push ke main

Status: **belum dipasang.** Kerjakan saat admin GitHub/Proxmox sudah ada. Sampai saat itu, update production mengikuti [DEPLOY.md bagian 5](DEPLOY.md#5-update-kode-saja).

## Gambaran

1. Push ke `main` menjalankan workflow GitHub Actions.
2. Job **check** (server GitHub): `npm ci`, typecheck, unit test. Gagal di sini berarti server tidak disentuh.
3. Job **deploy** (LXC 112, 192.168.0.118) lewat *self-hosted runner*: menjalankan `scripts/deploy.sh` (ambil kode, build, migrasi, `up -d`, tunggu `healthy`).

Server ada di jaringan lokal lab, jadi GitHub tidak bisa menghubunginya. Runner membuka koneksi **keluar** ke GitHub dan mengambil pekerjaan dari sana, jadi tidak ada port yang perlu dibuka. Workflow tidak berjalan untuk pull request, supaya kode dari fork tidak pernah dijalankan di server.

`scripts/deploy.sh` sudah ada di repo dan bisa dipakai manual: `bash /opt/argos/scripts/deploy.sh`.

## Langkah 1. Pindahkan repo ke organisasi

Semua lewat browser, tanpa GitHub CLI.

1. Pastikan **not-notyou-you** adalah member (sebaiknya Owner) di github.com/orgs/Big-Data-Laboratory-UMN/people. Jika belum: login dengan akun Big Data Lab, **Invite member**, lalu terima undangannya dari akun not-notyou-you.
2. Login sebagai not-notyou-you, buka github.com/not-notyou-you/argos_umn > Settings > **Transfer ownership** > `Big-Data-Laboratory-UMN`.
3. Bila not-notyou-you bukan member organisasi, owner organisasi menambahkannya di repo > Settings > Collaborators (role **Admin** atau **Write**).
4. **[Laptop]**
   ```powershell
   cd D:\NOT-NOTYOU-YOU\argos_umn
   git remote set-url origin https://github.com/Big-Data-Laboratory-UMN/argos_umn.git
   git fetch
   ```
5. Di DEPLOY.md, ganti `not-notyou-you/argos_umn` menjadi `Big-Data-Laboratory-UMN/argos_umn`.

## Langkah 2. Pasang runner di LXC 112

**[GitHub]** Repo > Settings > Actions > Runners > **New self-hosted runner** > Linux x64. Halaman itu berisi perintah unduh dan token.

**[Server]** login sebagai `notnot` (pemilik `/opt/argos`, anggota grup docker):
```bash
mkdir -p ~/actions-runner && cd ~/actions-runner
# jalankan perintah "Download" dari halaman GitHub, lalu:
./config.sh --url https://github.com/Big-Data-Laboratory-UMN/argos_umn --token <TOKEN> --name argos-ct112 --labels argos --unattended
sudo ./svc.sh install notnot
sudo ./svc.sh start
cd /opt/argos && git remote set-url origin git@github.com:Big-Data-Laboratory-UMN/argos_umn.git && git fetch
```

Cek di GitHub: runner `argos-ct112` berstatus **Idle**.

## Langkah 3. Tambahkan workflow

Buat file `.github/workflows/deploy.yml` berisi:

```yaml
name: Deploy

# Push ke main: cek kode di GitHub, lalu deploy di server lab lewat self-hosted runner.
# Runner berjalan di LXC 112 dan hanya membuka koneksi keluar, jadi server tidak perlu dibuka ke internet.
on:
  push:
    branches: [main]
  workflow_dispatch:

concurrency:
  group: deploy-production
  cancel-in-progress: false

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci --silent
      - run: npm run typecheck
      - run: npm test

  deploy:
    needs: check
    runs-on: [self-hosted, argos]
    environment: production
    steps:
      - name: Deploy di /opt/argos
        run: bash /opt/argos/scripts/deploy.sh "$GITHUB_SHA"
```

Commit dan push ke `main`. Push ini langsung menjadi deploy otomatis pertama. Pantau di tab **Actions**; bisa juga dijalankan ulang lewat Actions > Deploy > **Run workflow**.

## Masalah yang mungkin muncul

| Masalah | Penyebab | Solusi |
|---|---|---|
| Job deploy menunggu terus | Runner mati | **[Server]** `cd ~/actions-runner && sudo ./svc.sh status`, lalu `sudo ./svc.sh start` |
| `permission denied ... docker.sock` | User runner belum di grup docker | `sudo usermod -aG docker notnot`, lalu `sudo ./svc.sh stop && sudo ./svc.sh start` |
| `git fetch` ditolak di server | Deploy key belum ada di repo baru | Repo > Settings > Deploy keys, tambahkan isi `~/.ssh/id_ed25519.pub` server (read-only) |
| Job check gagal | Typecheck atau test merah | Perbaiki di laptop, push lagi. Server tidak berubah |

Perubahan di folder `worker/` tetap di-deploy manual: `cd worker && npx wrangler deploy`.

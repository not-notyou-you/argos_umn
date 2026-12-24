// data.js
const TV = 'A large screen connected directly to a computer. Great for showing charts, dashboards, presentations, and demos.';
const PC64 = 'High Performance Computer with 64 GB of RAM. Built for big data processing, machine learning, and deep learning. Comes with Tableau, Power BI, Jupyter Notebook, VS Code, and Anaconda.';
const PC32 = 'Medium Performance Computer with 32 GB of RAM. A balanced choice for data analysis, app development, assignments, and self-study. Comes with Tableau, Power BI, Jupyter Notebook, VS Code, and Anaconda.';
const X = 'Unknown';

export const BENDA = [
  { id: 'pc0', jenis: 'pc', nama: 'PC Big Data 0', isi: X, layar: [4.2, .58] },
  { id: 'pc1', jenis: 'pc', nama: 'PC Big Data 64-2', isi: PC64, layar: [5.35, .58] },
  { id: 'pc2', jenis: 'pc', nama: 'PC Big Data 64-1', isi: PC64, layar: [6.75, 1.75] },
  { id: 'pc3', jenis: 'pc', nama: 'PC Big Data 0', isi: X, layar: [6.75, 2.75] },
  { id: 'pc4', jenis: 'pc', nama: 'PC Big Data UI/UX', isi: PC32, layar: [6.82, 5.3] },
  { id: 'pc5', jenis: 'pc', nama: 'PC Big Data 0', isi: X, layar: [6.9, 6.3] },
  { id: 'pc6', jenis: 'pc', nama: 'PC Big Data 02', isi: PC32, layar: [5.55, 7.62] },
  { id: 'tv1', jenis: 'tv', nama: 'Wide Screen Display 1', isi: TV, di: [4.2, 2.1], r: 1.35, lihat: [4.32, 1.78, .3] },
  { id: 'tv2', jenis: 'tv', nama: 'Wide Screen Display 2', isi: TV, di: [5.3, 2.05], r: 1.35, lihat: [5.82, 1.78, .3] },
  { id: 'tv3', jenis: 'tv', nama: 'Wide Screen Display 3', isi: TV, di: [5.35, 1.5], r: 1.35, lihat: [6.9, 1.78, 1.22] },
  { id: 'tv4', jenis: 'tv', nama: 'Wide Screen Display 4', isi: TV, di: [5.25, 2.8], r: 1.4, lihat: [6.9, 1.78, 2.72] },
  { id: 'rapat', jenis: 'belajar', nama: 'Meeting Area with Interactive Screen', isi: 'A wide table with an interactive touchscreen. Show, edit, and discuss content together in real time during presentations or brainstorming.', di: [1.7, 2.9], r: 2.15, lihat: [1.62, 1.5, .5] },
  { id: 'bundar', jenis: 'belajar', nama: 'Meeting Area', isi: 'A collaborative space with a round table and comfortable chairs. Good for discussions, group work, shared projects, and consultations with lecturers.', di: [1.45, 5.9], r: 1.75, lihat: [1.45, .8, 5.9] },
  { id: 'server', jenis: 'server', nama: 'The IO Foundation Server', isi: 'A server for learning and experiments. It can also be used as a VPS for projects, with storage measured in terabytes.', di: [5.95, 6.75], r: 1.3, lihat: [6.8, 1.1, 7.6] },
  { id: 'lemari', jenis: 'lemari', nama: 'Trophy Cabinet', di: [3.75, 7.25], r: 1.2, lihat: [3.75, 1, 7.7] },
  { id: 'botol', jenis: 'botol', nama: 'Water Bottle', di: [1.7, 1.75], r: 1.25, lihat: [1.7, .9, 1.75] },
  { id: 'laptop0', jenis: 'laptop', nama: 'Laptop', di: [1.32, 2.35], r: 1.45, lihat: [1.32, .8, 2.35] },
  { id: 'laptop1', jenis: 'laptop', nama: 'Laptop', di: [1.32, 2.95], r: 1.45, lihat: [1.32, .8, 2.95] },
  { id: 'laptop2', jenis: 'laptop', nama: 'Laptop', di: [6.1, 6.3], r: .9, lihat: [6.62, .8, 6.3] },
  { id: 'pintu', jenis: 'pintu', nama: 'Door', judul: "Hello, I'm Argosmemnon!", isi: 'Argos means bright, and Memnon means great. Welcome to the Big Data Lab, a place to learn, experiment, and build data projects together, with high-performance computers, wide displays, meeting areas, and a server.', di: [1.2, 7.3], r: 1, lihat: [1.05, 1.35, 7.95] },
  { id: 'lampu', jenis: 'lampu', nama: 'Light Switch', di: [2.2, 7.35], r: .9, lihat: [2.13, 1.3, 7.95] }
];

export const DIAM = [
  [3.09, 0, 3.21, 4.16], [1, 1.45, 2.2, 4.05], [1.05, 0, 2.2, .8], [0, 0, .42, .5], [3.62, 0, 6.5, .95], [6.37, 0, 7.2, 3.31], [6.43, 4.92, 7.2, 8], [4.75, 7.25, 7.2, 8], [3.2, 7.54, 4.3, 8]
];
export const BUNDAR = [[1.45, 5.9, .55]];

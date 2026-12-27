export type PkkActivity = {
  title: string;
  date: string;
  location: string;
  description: string;
};

export type PkkPokja = {
  id: string;
  label: string;
  name: string;
  description: string;
  activities: PkkActivity[];
};

export const pkkPokjaRecords: PkkPokja[] = [
  {
    id: "pokja-1",
    label: "Pokja I",
    name: "Penghayatan dan Pengamalan Pancasila",
    description: "Pembinaan keluarga untuk memperkuat nilai kebangsaan, gotong royong, dan ketahanan keluarga.",
    activities: [
      {
        title: "Peningkatan Ketahanan Keluarga",
        date: "2026-11-14",
        location: "Balai Desa",
        description: "Pembinaan keluarga mengenai komunikasi, pengasuhan anak, dan penguatan nilai-nilai Pancasila dalam kehidupan sehari-hari.",
      },
      {
        title: "Kegiatan Kebersamaan Warga",
        date: "2026-10-18",
        location: "RW 03",
        description: "Pertemuan warga untuk mempererat kebersamaan serta menyepakati program kerja sama antar keluarga.",
      },
    ],
  },
  {
    id: "pokja-2",
    label: "Pokja II",
    name: "Pendidikan dan Keterampilan",
    description: "Pengembangan kemampuan anggota PKK melalui pendidikan, pelatihan, dan pendampingan keterampilan.",
    activities: [
      {
        title: "Pelatihan Keterampilan Menjahit",
        date: "2026-12-05",
        location: "Rumah Kegiatan PKK",
        description: "Praktik dasar menjahit dan pembuatan produk sederhana untuk meningkatkan keterampilan dan peluang usaha keluarga.",
      },
      {
        title: "Pendidikan Orang Dewasa",
        date: "2026-09-20",
        location: "Balai Desa",
        description: "Kegiatan belajar bersama untuk meningkatkan literasi, kemampuan berhitung, dan pemanfaatan teknologi sederhana.",
      },
    ],
  },
  {
    id: "pokja-3",
    label: "Pokja III",
    name: "Pangan",
    description: "Penguatan pola makan sehat, pengolahan pangan, dan pemanfaatan sumber pangan keluarga.",
    activities: [
      {
        title: "Dapur Sehat dan Bergizi",
        date: "2026-11-28",
        location: "Posyandu RW 02",
        description: "Demonstrasi penyusunan menu sehat bergizi untuk keluarga serta edukasi pemenuhan kebutuhan gizi harian.",
      },
      {
        title: "Pelatihan Olahan Pangan Lokal",
        date: "2026-08-16",
        location: "Rumah Kegiatan PKK",
        description: "Pelatihan mengolah bahan pangan lokal menjadi produk bernilai tambah dengan proses yang higienis.",
      },
    ],
  },
  {
    id: "pokja-4",
    label: "Pokja IV",
    name: "Sandang",
    description: "Peningkatan keterampilan keluarga di bidang sandang, tata busana, dan pemanfaatan bahan secara efisien.",
    activities: [
      {
        title: "Pelatihan Tata Busana Dasar",
        date: "2026-12-12",
        location: "Rumah Kegiatan PKK",
        description: "Pengenalan pola dasar, pemotongan kain, dan teknik menjahit sederhana untuk kebutuhan rumah tangga.",
      },
      {
        title: "Pemanfaatan Kain Sisa",
        date: "2026-10-04",
        location: "Balai Desa",
        description: "Workshop mengolah kain sisa menjadi produk bermanfaat guna mengurangi limbah dan menambah nilai ekonomi.",
      },
    ],
  },
];

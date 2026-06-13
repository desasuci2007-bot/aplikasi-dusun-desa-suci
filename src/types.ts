export interface User {
  id: string;
  username: string;
  nama: string;
  role: 'Admin' | 'User';
  rwId: string;
  password?: string;
}

export interface Warga {
  id: number;
  nik: string;
  kk: string;
  nama: string;
  tempatLahir?: string;
  tanggalLahir?: string;
  jk: 'L' | 'P';
  agama?: string;
  pendidikan?: string;
  pekerjaan?: string;
  hubungan?: string;
  alamat?: string;
  kontak?: string;
  rt: string;
  rwId: string;
  golonganDarah: string;
  status: 'Aktif' | 'Meninggal' | 'Pindah' | 'Sementara';
  foto?: string;
  catatan?: string;
  tanggalInput: string;
}

export interface RW {
  id: string;
  namaKetua: string;
  wilayah: string;
  kontak: string;
}

export interface Iuran {
  id: number;
  wargaId: number;
  bulanTahun: string; // e.g. "2026-06"
  jumlah: number;
  totalDibayar: number;
  statusBayar: 'Lunas' | 'Kurang' | 'Belum Bayar';
}

export interface TransaksiIuran {
  id: number;
  iuranId: number;
  wargaId: number;
  tanggal: string;
  jenis: 'Masuk' | 'Keluar';
  jumlah: number;
  keterangan: string;
}

export interface Pengajuan {
  id: number;
  wargaId: number;
  rwId: string;
  jenis: 'Rutilahu' | 'Pembangunan' | 'Bansos';
  deskripsi: string;
  tanggal: string;
  status: 'Draft' | 'Kirim' | 'Verifikasi' | 'Setuju' | 'Tolak';
  fotoList: string[];
  komentar: string;
}

export interface Laporan {
  id: number;
  rwId: string;
  wargaId: number;
  kategori: 'Kegiatan' | 'Kejadian' | 'Pengaduan';
  deskripsi: string;
  tanggal: string;
  fotoList: string[];
  status: 'Diproses' | 'Selesai' | 'Arsip';
  komentarAdmin?: string;
}

export interface MutasiLog {
  id: number;
  wargaId: number;
  namaWarga: string;
  nik: string;
  kk: string;
  jenis: 'Lahir' | 'Meninggal' | 'Pindah Masuk' | 'Pindah Keluar' | 'Penduduk Sementara';
  tanggalPeristiwa: string;
  keterangan: string;
  petugasName: string;
  timestamp: string;
}

export interface JadwalRonda {
  id: number;
  rwId: string;
  hari: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu';
  wargaIds: number[]; // array of Warga IDs
  lokasiSektor: string;
  jamMulai: string;
  jamSelesai: string;
  keterangan?: string;
}

export interface KegiatanRutin {
  id: number;
  rwId: string;
  nama: string;
  kategori: 'Kesehatan' | 'Keagamaan' | 'Gotong Royong' | 'Sosial' | 'Rapat / Musyawarah';
  frekuensi: string;
  lokasi: string;
  waktu: string;
  penanggungJawab: string;
  deskripsi: string;
}

export interface ProfilRW {
  id: string; // matches RW ID, e.g., "RW 01", "RW 02", "RW 03"
  ketuaRw: string;
  ketuaRwFoto?: string;
  bendahara: string;
  bendaharaFoto?: string;
  sekretaris: string;
  sekretarisFoto?: string;
  ketuaRt01: string;
  ketuaRt01Foto?: string;
  ketuaRt02: string;
  ketuaRt02Foto?: string;
  ketuaRt03: string;
  ketuaRt03Foto?: string;
  ketuaRt04: string;
  ketuaRt04Foto?: string;
  ketuaRt05: string;
  ketuaRt05Foto?: string;
  ketuaKader: string;
  ketuaKaderFoto?: string;
  anggotaKader: string[]; // Array of names
}

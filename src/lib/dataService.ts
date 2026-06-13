import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  setDoc, 
  addDoc,
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { 
  User, 
  Warga, 
  RW, 
  Iuran, 
  TransaksiIuran, 
  Pengajuan, 
  Laporan, 
  MutasiLog, 
  JadwalRonda, 
  KegiatanRutin,
  ProfilRW
} from '../types';

// Default Seeding Data for Dusun Sukamaju
export const defaultUsers: User[] = [
  { id: "admin-suka", username: "admin", nama: "Bapak Maryono (Kepala Dusun)", role: "Admin", rwId: "Semua", password: "admin" },
  { id: "rw01-suka", username: "rw01", nama: "Bambang Sudjatmiko", role: "User", rwId: "RW 01", password: "rw01" },
  { id: "rw02-suka", username: "rw02", nama: "Siti Rahayu", role: "User", rwId: "RW 02", password: "rw02" },
  { id: "rw03-suka", username: "rw03", nama: "Joko Widodo S.", role: "User", rwId: "RW 03", password: "rw03" }
];

export const defaultRWs: RW[] = [
  { id: "RW 01", namaKetua: "Bambang Sudjatmiko", wilayah: "Sukamaju Utara (RT 01 sampai RT 04)", kontak: "0812-3456-7890" },
  { id: "RW 02", namaKetua: "Siti Rahayu", wilayah: "Sukamaju Tengah (RT 05 sampai RT 08)", kontak: "0813-9876-5432" },
  { id: "RW 03", namaKetua: "Joko Widodo S.", wilayah: "Sukamaju Selatan (RT 09 sampai RT 12)", kontak: "0857-4433-2211" }
];

export const defaultWarga: Warga[] = [
  { 
    id: 1, 
    nik: "3201011212800001", 
    kk: "3201011505100022", 
    nama: "Ahmad Subarjo", 
    tempatLahir: "Bogor", 
    tanggalLahir: "1980-12-12", 
    jk: "L", 
    agama: "Islam", 
    pendidikan: "SMA", 
    pekerjaan: "Wiraswasta", 
    hubungan: "Kepala Keluarga", 
    alamat: "Jl. Mawar No. 12, RT 01/RW 01", 
    kontak: "0811-2233-4455", 
    rt: "RT 01",
    rwId: "RW 01", 
    golonganDarah: "O",
    status: "Aktif", 
    tanggalInput: "2026-01-10" 
  },
  { 
    id: 2, 
    nik: "3201011503850002", 
    kk: "3201011505100022", 
    nama: "Aminah Kartini", 
    tempatLahir: "Bandung", 
    tanggalLahir: "1985-03-15", 
    jk: "P", 
    agama: "Islam", 
    pendidikan: "D3", 
    pekerjaan: "Mengurus Rumah Tangga", 
    hubungan: "Istri", 
    alamat: "Jl. Mawar No. 12, RT 01/RW 01", 
    kontak: "0811-2233-4456", 
    rt: "RT 01",
    rwId: "RW 01", 
    golonganDarah: "A",
    status: "Aktif", 
    tanggalInput: "2026-01-10" 
  },
  { 
    id: 3, 
    nik: "3201024308920005", 
    kk: "3201021708120098", 
    nama: "Budi Setiawan", 
    tempatLahir: "Sleman", 
    tanggalLahir: "1992-08-23", 
    jk: "L", 
    agama: "Kristen", 
    pendidikan: "S1", 
    pekerjaan: "Karyawan Swasta", 
    hubungan: "Kepala Keluarga", 
    alamat: "Gg. Harapan No. 4, RT 05/RW 02", 
    kontak: "0812-4455-6677", 
    rt: "RT 05",
    rwId: "RW 02", 
    golonganDarah: "B",
    status: "Aktif", 
    tanggalInput: "2026-02-15" 
  },
  { 
    id: 4, 
    nik: "3201036101950008", 
    kk: "3201031902150041", 
    nama: "Dewi Lestari", 
    tempatLahir: "Semarang", 
    tanggalLahir: "1995-01-21", 
    jk: "P", 
    agama: "Katolik", 
    pendidikan: "SMA", 
    pekerjaan: "Buruh Harian Lepas", 
    hubungan: "Kepala Keluarga", 
    alamat: "RT 09/RW 03 Sektor Barat", 
    kontak: "0856-7788-9900", 
    rt: "RT 09",
    rwId: "RW 03", 
    golonganDarah: "AB",
    status: "Aktif", 
    tanggalInput: "2026-03-01" 
  },
  { 
    id: 5, 
    nik: "3201011802520001", 
    kk: "3201012502150099", 
    nama: "Eyang Sastro", 
    tempatLahir: "Solo", 
    tanggalLahir: "1952-02-18", 
    jk: "L", 
    agama: "Islam", 
    pendidikan: "SD", 
    pekerjaan: "Pensiunan", 
    hubungan: "Kepala Keluarga", 
    alamat: "Gg. Sepakat No. 2, RT 02/RW 01", 
    kontak: "0812-8888-1111", 
    rt: "RT 02",
    rwId: "RW 01", 
    golonganDarah: "O",
    status: "Sementara", 
    catatan: "Menginap di rumah cucu selama perbaikan rumah asal.", 
    tanggalInput: "2026-04-12" 
  }
];

export const defaultIuran: Iuran[] = [
  { id: 1, wargaId: 1, bulanTahun: "2026-06", jumlah: 50000, totalDibayar: 50000, statusBayar: "Lunas" },
  { id: 2, wargaId: 3, bulanTahun: "2026-06", jumlah: 50000, totalDibayar: 50000, statusBayar: "Lunas" },
  { id: 3, wargaId: 4, bulanTahun: "2026-06", jumlah: 50000, totalDibayar: 20000, statusBayar: "Kurang" },
  { id: 4, wargaId: 5, bulanTahun: "2026-06", jumlah: 50000, totalDibayar: 0, statusBayar: "Belum Bayar" }
];

export const defaultTransaksi: TransaksiIuran[] = [
  { id: 1, iuranId: 1, wargaId: 1, tanggal: "2026-06-05", jenis: "Masuk", jumlah: 50000, keterangan: "Iuran Keamanan & Kebersihan Juni 2026" },
  { id: 2, iuranId: 2, wargaId: 3, tanggal: "2026-06-06", jenis: "Masuk", jumlah: 50000, keterangan: "Iuran RW Juni 2026" },
  { id: 3, iuranId: 3, wargaId: 4, tanggal: "2026-06-10", jenis: "Masuk", jumlah: 20000, keterangan: "Cicilan Iuran Bulan Juni" }
];

export const defaultPengajuan: Pengajuan[] = [
  { 
    id: 1, 
    wargaId: 4, 
    rwId: "RW 03", 
    jenis: "Bansos", 
    deskripsi: "Permohonan Program Keluarga Harapan (PKH) untuk kelangsungan sekolah anak.", 
    tanggal: "2026-06-02", 
    status: "Verifikasi", 
    fotoList: [], 
    komentar: "Dokumen KK dan Surat Keterangan Tidak Mampu sudah dilampirkan." 
  },
  { 
    id: 2, 
    wargaId: 1, 
    rwId: "RW 01", 
    jenis: "Pembangunan", 
    deskripsi: "Pengaspalan jalan rusak di RT 01/RW 01 Dusun Sukamaju.", 
    tanggal: "2026-05-18", 
    status: "Setuju", 
    fotoList: [], 
    komentar: "Disetujui oleh Kepala Dusun untuk APBD Desa Sukamaju Anggaran 2026." 
  }
];

export const defaultLaporan: Laporan[] = [
  { 
    id: 1, 
    rwId: "RW 01", 
    wargaId: 1, 
    kategori: "Kejadian", 
    deskripsi: "Pohon tumbang menutup jalan ditiup angin kencang rimbun dekat gapura RT 01.", 
    tanggal: "2026-06-12", 
    fotoList: [], 
    status: "Selesai", 
    komentarAdmin: "Sudah dievakuasi bersama-sama warga bergotong royong pagi ini." 
  },
  { 
    id: 2, 
    rwId: "RW 02", 
    wargaId: 3, 
    kategori: "Pengaduan", 
    deskripsi: "Lampu penerangan jalan utama dekat Gg. Harapan mati berkedip seharian.", 
    tanggal: "2026-06-13", 
    fotoList: [], 
    status: "Diproses", 
    komentarAdmin: "Telah dilaporkan ke PLN sektor wilayah kecamatan, menunggu petugas." 
  }
];

export const defaultMutasi: MutasiLog[] = [
  { 
    id: 1, 
    wargaId: 5, 
    namaWarga: "Eyang Sastro", 
    nik: "3201011802520001", 
    kk: "3201012502150099", 
    jenis: "Penduduk Sementara", 
    tanggalPeristiwa: "2026-04-12", 
    keterangan: "Pindah sementara mengikuti kerabat dekat.", 
    petugasName: "Bambang Sudjatmiko", 
    timestamp: "2026-04-12T10:00:00Z" 
  }
];

export const defaultRonda: JadwalRonda[] = [
  { id: 1, rwId: "RW 01", hari: "Senin", wargaIds: [1, 5], lokasiSektor: "Sektor Gapura Utama", jamMulai: "22:00", jamSelesai: "03:00", keterangan: "Sedia senter peluit darurat." },
  { id: 2, rwId: "RW 02", hari: "Rabu", wargaIds: [3], lokasiSektor: "Pos Ronda Tengah", jamMulai: "21:00", jamSelesai: "02:00", keterangan: "Keliling tiap 1 jam." }
];

export const defaultKegiatan: KegiatanRutin[] = [
  { 
    id: 1, 
    rwId: "RW 01", 
    nama: "Posyandu Balita & Lansia Melati", 
    kategori: "Kesehatan", 
    frekuensi: "Setiap tanggal 15", 
    lokasi: "Balai RW 01", 
    waktu: "08:00 - 12:00", 
    penanggungJawab: "Ibu Siti Aminah Kartini", 
    deskripsi: "Pemeriksaan tinggi berat balita, imunisasi berkala, pengobatan gratis ramah lansia dusun." 
  },
  { 
    id: 2, 
    rwId: "RW 02", 
    nama: "Kerja Bakti Bersih Selokan", 
    kategori: "Gotong Royong", 
    frekuensi: "Minggu pertama tiap bulan", 
    lokasi: "RT 05 sampai RT 08", 
    waktu: "07:00 - Selesai", 
    penanggungJawab: "Bapak Budi Setiawan", 
    deskripsi: "Mengantisipasi musim penghujan agar menghindari genangan air liar & nyamuk demam berdarah." 
  }
];

export const defaultProfilRW: ProfilRW[] = [
  {
    id: "RW 01",
    ketuaRw: "Bambang Sudjatmiko",
    ketuaRwFoto: "https://images.unsplash.com/photo-1542156822-6924d1a71aba?w=150&auto=format&fit=crop&q=80",
    bendahara: "Suryani Widya",
    bendaharaFoto: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    sekretaris: "Hendra Wijaya",
    sekretarisFoto: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    ketuaRt01: "Budiono Hartono",
    ketuaRt01Foto: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80",
    ketuaRt02: "Suparman S.",
    ketuaRt02Foto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    ketuaRt03: "Kartika Sari",
    ketuaRt03Foto: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80",
    ketuaRt04: "Agus Triyono",
    ketuaRt04Foto: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    ketuaRt05: "Danang Kusuma",
    ketuaRt05Foto: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    ketuaKader: "Ibu Siti Aminah Kartini",
    ketuaKaderFoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    anggotaKader: ["Ibu Sri Lestari", "Ibu Rahmawati", "Ibu Endang S.", "Ibu Nurhayati", "Ibu Dian Pratiwi"]
  },
  {
    id: "RW 02",
    ketuaRw: "Siti Rahayu",
    ketuaRwFoto: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&auto=format&fit=crop&q=80",
    bendahara: "Rina Astuti",
    bendaharaFoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    sekretaris: "Fajar Nugroho",
    sekretarisFoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    ketuaRt01: "Mulyadi Utama",
    ketuaRt01Foto: "https://images.unsplash.com/photo-1500048993953-d23a436266cf?w=150&auto=format&fit=crop&q=80",
    ketuaRt02: "Subarjo Rahardjo",
    ketuaRt02Foto: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=150&auto=format&fit=crop&q=80",
    ketuaRt03: "Wawan Hermawan",
    ketuaRt03Foto: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
    ketuaRt04: "Lilis Karlina",
    ketuaRt04Foto: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&auto=format&fit=crop&q=80",
    ketuaRt05: "Heru Prasetyo",
    ketuaRt05Foto: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80",
    ketuaKader: "Ibu Hartati",
    ketuaKaderFoto: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=150&auto=format&fit=crop&q=80",
    anggotaKader: ["Ibu Maryani", "Ibu Rustini", "Ibu Yani Suryani", "Ibu Tri Wahyuni"]
  },
  {
    id: "RW 03",
    ketuaRw: "Joko Widodo S.",
    ketuaRwFoto: "https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?w=150&auto=format&fit=crop&q=80",
    bendahara: "Taufik Hidayat",
    bendaharaFoto: "https://images.unsplash.com/photo-1513956589380-bad6acb9b9d4?w=150&auto=format&fit=crop&q=80",
    sekretaris: "Dian Sastro",
    sekretarisFoto: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80",
    ketuaRt01: "Roni Setiawan",
    ketuaRt01Foto: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    ketuaRt02: "Slamet Riyadi",
    ketuaRt02Foto: "https://images.unsplash.com/photo-1504257403391-1a95a6f8541a?w=150&auto=format&fit=crop&q=80",
    ketuaRt03: "Purnomo Sidik",
    ketuaRt03Foto: "https://images.unsplash.com/photo-1520341280432-4749d4d7bcf9?w=150&auto=format&fit=crop&q=80",
    ketuaRt04: "Indra Lesmana",
    ketuaRt04Foto: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    ketuaRt05: "Eko Prasetyo",
    ketuaRt05Foto: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    ketuaKader: "Ibu Farida",
    ketuaKaderFoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    anggotaKader: ["Ibu Atikah", "Ibu Susilowati", "Ibu Megawati", "Ibu Puji Lestari"]
  }
];

// LocalStorage Fallback helper
function getLocal<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(`sukamaju_${key}`);
  if (!data) {
    localStorage.setItem(`sukamaju_${key}`, JSON.stringify(defaultValue));
    return defaultValue;
  }
  return JSON.parse(data);
}

function setLocal<T>(key: string, value: T): void {
  localStorage.setItem(`sukamaju_${key}`, JSON.stringify(value));
}

// Data Manager Class supporting complete fallback state synchronization
export class DusunDatastore {
  // Check if Firebase is currently synchronized
  static isFirebaseEnabled(): boolean {
    return true; // We always prefer Firebase and utilize standard try-catch fallback.
  }

  // Generic Get All Function with Local Storage fallback
  static async getAll<T>(colName: string, defaultData: T[]): Promise<T[]> {
    try {
      const snap = await getDocs(collection(db, colName));
      if (snap.empty) {
        // Automatically seed table if empty to deliver beautiful UX!
        console.log(`Collection ${colName} is empty, seeding defaults...`);
        for (const item of defaultData) {
          const docId = (item as any).id?.toString() || (item as any).rwId || Math.random().toString();
          await setDoc(doc(db, colName, docId), item);
        }
        return defaultData;
      }
      return snap.docs.map(d => ({ ...d.data() }) as T);
    } catch (e) {
      console.warn(`Firestore read failed for ${colName}, falling back to localStorage:`, e);
      return getLocal<T[]>(colName, defaultData);
    }
  }

  // Generic Save Function
  static async saveItem<T>(colName: string, id: string | number, data: T, defaultData: T[]): Promise<void> {
    try {
      await setDoc(doc(db, colName, id.toString()), data as any);
      // Sync local as fallback
      const local = getLocal<T[]>(colName, defaultData);
      const filtered = local.filter((x: any) => x.id !== id);
      filtered.push(data);
      setLocal(colName, filtered);
    } catch (e) {
      console.warn(`Firestore save failed for ${colName}, fallback storage update:`, e);
      const local = getLocal<T[]>(colName, defaultData);
      const filtered = local.filter((x: any) => x.id !== id);
      filtered.push(data);
      setLocal(colName, filtered);
    }
  }

  // Generic Delete Function
  static async deleteItem<T>(colName: string, id: string | number, defaultData: T[]): Promise<void> {
    try {
      await deleteDoc(doc(db, colName, id.toString()));
      const local = getLocal<T[]>(colName, defaultData);
      const filtered = local.filter((x: any) => x.id !== id);
      setLocal(colName, filtered);
    } catch (e) {
      console.warn(`Firestore delete failed for ${colName}, local update:`, e);
      const local = getLocal<T[]>(colName, defaultData);
      const filtered = local.filter((x: any) => x.id !== id);
      setLocal(colName, filtered);
    }
  }

  // Force seed database in one click!
  static async forceResetSeed() {
    try {
      console.log("Resetting seed databases in Firestore...");
      const seeds = [
        { name: 'users', data: defaultUsers },
        { name: 'warga', data: defaultWarga },
        { name: 'rws', data: defaultRWs },
        { name: 'iuran', data: defaultIuran },
        { name: 'transaksi', data: defaultTransaksi },
        { name: 'pengajuan', data: defaultPengajuan },
        { name: 'laporan', data: defaultLaporan },
        { name: 'mutasi', data: defaultMutasi },
        { name: 'ronda', data: defaultRonda },
        { name: 'kegiatan', data: defaultKegiatan },
        { name: 'profil_rw', data: defaultProfilRW }
      ];

      for (const col of seeds) {
        setLocal(col.name, col.data);
        for (const item of col.data) {
          const docId = (item as any).id?.toString() || (item as any).rwId || Math.random().toString();
          await setDoc(doc(db, col.name, docId), item);
        }
      }
      return true;
    } catch (e) {
      console.error("Force seeding error: ", e);
      return false;
    }
  }
}

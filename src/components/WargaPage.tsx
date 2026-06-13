import React, { useState } from 'react';
import { Warga, RW, MutasiLog, ProfilRW } from '../types';
import { DusunDatastore } from '../lib/dataService';
import { Search, UserPlus, FileSpreadsheet, Edit3, Trash2, ShieldAlert, Upload, Printer, FileText } from 'lucide-react';
import * as XLSX from 'xlsx';

interface WargaPageProps {
  warga: Warga[];
  rws: RW[];
  rwIdContext: string;
  onRefresh: () => void;
  currentUserNama: string;
  currentUserRole: 'Admin' | 'User';
  mutasi?: MutasiLog[];
  profiles?: ProfilRW[];
}

export default function WargaPage({ 
  warga, 
  rws, 
  rwIdContext, 
  onRefresh, 
  currentUserNama, 
  currentUserRole,
  mutasi = [],
  profiles = []
}: WargaPageProps) {
  const [search, setSearch] = useState('');
  const [filterRw, setFilterRw] = useState(rwIdContext === 'Semua' ? 'Semua' : rwIdContext);
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [filterRt, setFilterRt] = useState('Semua');
  const [filterPendidikan, setFilterPendidikan] = useState('Semua');
  const [filterPekerjaan, setFilterPekerjaan] = useState('Semua');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingWarga, setEditingWarga] = useState<Warga | null>(null);

  // New citizen form states
  const [nik, setNik] = useState('');
  const [kk, setKk] = useState('');
  const [nama, setNama] = useState('');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [jk, setJk] = useState<'L' | 'P'>('L');
  const [agama, setAgama] = useState('Islam');
  const [pendidikan, setPendidikan] = useState('SMA');
  const [pekerjaan, setPekerjaan] = useState('Wiraswasta');
  const [hubungan, setHubungan] = useState('Kepala Keluarga');
  const [alamat, setAlamat] = useState('');
  const [kontak, setKontak] = useState('');
  const [rt, setRt] = useState('RT 01');
  const [rwIdSelect, setRwIdSelect] = useState(rwIdContext === 'Semua' ? 'RW 01' : rwIdContext);
  const [golonganDarah, setGolonganDarah] = useState('O');
  const [status, setStatus] = useState<'Aktif' | 'Meninggal' | 'Pindah' | 'Sementara'>('Aktif');
  const [catatan, setCatatan] = useState('');

  // LAMPID Reporting states
  const [showLampidModal, setShowLampidModal] = useState(false);
  const [lampidMonth, setLampidMonth] = useState('2026-06');
  const [lampidRwSelect, setLampidRwSelect] = useState(rwIdContext === 'Semua' ? 'RW 01' : rwIdContext);

  // Extract unique RTs, Pendidikans, and Pekerjaans for selection options
  const uniqueRts = Array.from(new Set(warga.map(w => w.rt ? w.rt.trim() : '').filter(Boolean))).sort();
  const uniquePendidikans = Array.from(new Set(warga.map(w => w.pendidikan ? w.pendidikan.trim() : '').filter(Boolean))).sort();
  const uniquePekerjaans = Array.from(new Set(warga.map(w => w.pekerjaan ? w.pekerjaan.trim() : '').filter(Boolean))).sort();

  const filteredWarga = warga.filter((w) => {
    const matchesSearch = w.nama.toLowerCase().includes(search.toLowerCase()) || 
                          w.nik.includes(search) || 
                          w.kk.includes(search);
    const matchesRw = rwIdContext === 'Semua' 
      ? (filterRw === 'Semua' || w.rwId === filterRw)
      : w.rwId === rwIdContext;
    const matchesStatus = filterStatus === 'Semua' || w.status === filterStatus;
    const matchesRt = filterRt === 'Semua' || (w.rt && w.rt.trim() === filterRt);
    const matchesPendidikan = filterPendidikan === 'Semua' || (w.pendidikan && w.pendidikan.trim() === filterPendidikan);
    const matchesPekerjaan = filterPekerjaan === 'Semua' || (w.pekerjaan && w.pekerjaan.trim() === filterPekerjaan);
    return matchesSearch && matchesRw && matchesStatus && matchesRt && matchesPendidikan && matchesPekerjaan;
  });

  // Filter and statistics for selected LAMPID month & RW
  const lampidWargaList = warga.filter(w => w.rwId === lampidRwSelect);
  const lampidWargaIds = new Set(lampidWargaList.map(w => w.id));

  // Determine mutasi logs matching criteria
  const lampidMutasiList = mutasi.filter(m => {
    const belongsToSelectedRw = lampidWargaIds.has(m.wargaId) || 
      warga.find(w => w.id === m.wargaId)?.rwId === lampidRwSelect;
    const matchesMonth = m.tanggalPeristiwa && m.tanggalPeristiwa.startsWith(lampidMonth);
    return belongsToSelectedRw && matchesMonth;
  });

  const lahirCount = lampidMutasiList.filter(m => m.jenis === 'Lahir').length;
  const matiCount = lampidMutasiList.filter(m => m.jenis === 'Meninggal').length;
  const pindahKeluarCount = lampidMutasiList.filter(m => m.jenis === 'Pindah Keluar').length;
  const datangCount = lampidMutasiList.filter(m => m.jenis === 'Pindah Masuk').length;
  const sementaraCount = lampidMutasiList.filter(m => m.jenis === 'Penduduk Sementara').length;

  const currentActiveCountInRw = warga.filter(w => w.rwId === lampidRwSelect && w.status === 'Aktif').length;
  const currentSementaraCountInRw = warga.filter(w => w.rwId === lampidRwSelect && w.status === 'Sementara').length;
  const akhirBulanCount = currentActiveCountInRw;
  const awalBulanCount = Math.max(0, akhirBulanCount + matiCount + pindahKeluarCount - lahirCount - datangCount);

  const handlePrintLampid = () => {
    const rwProfile = profiles?.find(p => p.id === lampidRwSelect);
    const ketuaRwName = rwProfile?.ketuaRw || 'Bambang Sudjatmiko';
    const sekretarisName = rwProfile?.sekretaris || 'Agus Setiawan';

    // Format display for selected month
    let formattedBulanTahun = lampidMonth;
    try {
      const [year, month] = lampidMonth.split('-');
      const d = new Date(Number(year), Number(month) - 1, 1);
      formattedBulanTahun = d.toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
    } catch (e) {
      console.error(e);
    }

    const htmlDocContent = `
      <html>
        <head>
          <title>Laporan Bulanan LAMPID - ${lampidRwSelect} - ${formattedBulanTahun}</title>
          <style>
            @media print {
              @page { size: portrait; margin: 40px; }
              body { font-family: 'Times New Roman', serif; color: #000; background-color: #fff; }
            }
            body {
              font-family: 'Times New Roman', Times, serif, Arial, sans-serif;
              margin: 30px;
              color: #111;
              background: #fff;
            }
            .kop-surat {
              text-align: center;
              border-bottom: 5px double #000;
              padding-bottom: 12px;
              margin-bottom: 25px;
            }
            .kop-instansi {
              font-size: 14px;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin: 0 0 2px 0;
            }
            .kop-title {
              font-size: 19px;
              font-weight: bold;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin: 0 0 3px 0;
            }
            .kop-alamat {
              font-size: 11px;
              font-style: italic;
              margin: 0;
              color: #333;
            }
            .doc-title {
              text-align: center;
              font-size: 14px;
              font-weight: bold;
              text-decoration: underline;
              text-transform: uppercase;
              margin-bottom: 5px;
            }
            .doc-subtitle {
              text-align: center;
              font-size: 12px;
              margin-bottom: 25px;
              font-weight: normal;
            }
            .section-header {
              font-size: 12px;
              font-weight: bold;
              background-color: #f1f3f5;
              padding: 5px 8px;
              margin-top: 15px;
              margin-bottom: 8px;
              border-left: 4px solid #000;
              text-transform: uppercase;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 11px;
              margin-bottom: 15px;
            }
            th {
              border: 1px solid #111;
              padding: 5px 7px;
              background-color: #f8f9fa;
              font-weight: bold;
              text-align: left;
            }
            td {
              border: 1px solid #111;
              padding: 5px 7px;
            }
            .num-col {
              width: 4%;
              text-align: center;
            }
            .center-align {
              text-align: center;
            }
            .bold-total {
              font-weight: bold;
              background-color: #f8f9fa;
            }
            .stamp-signature {
              margin-top: 40px;
              width: 100%;
              display: flex;
              justify-content: space-between;
              font-size: 11px;
              clear: both;
              page-break-inside: avoid;
            }
            .sig-holder {
              text-align: center;
              width: 200px;
            }
            .sig-area {
              height: 55px;
            }
            .sig-name {
              font-weight: bold;
              text-decoration: underline;
            }
          </style>
        </head>
        <body>
          <!-- KOP SURAT PENGURUS RW -->
          <div class="kop-surat">
            <div class="kop-instansi">PENGURUS RUKUN WARGA (RW)</div>
            <div class="kop-title">RUKUN WARGA ${lampidRwSelect} - KABUPATEN BOGOR</div>
            <div class="kop-instansi">DUSUN SUKAMAJU - DESA MEGAMENDUNG</div>
            <div class="kop-alamat">Sekretariat: Komplek Perumahan Dusun Sukamaju, Kecamatan Megamendung, Kabupaten Bogor, Jawa Barat 16770</div>
          </div>

          <div class="doc-title">LAPORAN BULANAN PERKEMBANGAN MUTASI KEPENDUDUKAN (LAMPID)</div>
          <div class="doc-subtitle">Periode Pelaporan: <b>${formattedBulanTahun}</b></div>

          <div style="font-size: 11px; margin-bottom: 15px; line-height: 1.4;">
            • <b>Wilayah Administrasi:</b> Rukun Warga ${lampidRwSelect}<br />
            • <b>Tanggal Ekspor Dokumen:</b> ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}<br />
            • <b>Status Pelaporan:</b> Sah / Terverifikasi Pengurus RW
          </div>

          <!-- TABLE REKAP STATS -->
          <div class="section-header">I. Rekapitulasi Statistik Kependudukan (LAMPID)</div>
          <table>
            <thead>
              <tr>
                <th class="num-col" style="text-align: center;">No.</th>
                <th style="width: 50%;">Kategori Perkembangan Penduduk</th>
                <th style="width: 25%; text-align: center;">Singkatan Kependudukan</th>
                <th style="width: 21%; text-align: center;">Jumlah Warga (Jiwa)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="num-col">1</td>
                <td>Penduduk Awal Bulan</td>
                <td class="center-align">-</td>
                <td class="center-align"><b>${awalBulanCount}</b> Jiwa</td>
              </tr>
              <tr>
                <td class="num-col">2</td>
                <td><b>L</b>ahir (Kelahiran Baru)</td>
                <td class="center-align">L</td>
                <td class="center-align" style="color: #2b8a3e;">+ ${lahirCount} Jiwa</td>
              </tr>
              <tr>
                <td class="num-col">3</td>
                <td><b>M</b>ati (Meninggal Dunia)</td>
                <td class="center-align">M</td>
                <td class="center-align" style="color: #c92a2a;">- ${matiCount} Jiwa</td>
              </tr>
              <tr>
                <td class="num-col">4</td>
                <td><b>P</b>indah Keluar (Mutasi Keluar)</td>
                <td class="center-align">P</td>
                <td class="center-align" style="color: #c92a2a;">- ${pindahKeluarCount} Jiwa</td>
              </tr>
              <tr>
                <td class="num-col">5</td>
                <td><b>D</b>atang / Pindah Masuk</td>
                <td class="center-align">D</td>
                <td class="center-align" style="color: #2b8a3e;">+ ${datangCount} Jiwa</td>
              </tr>
              <tr class="bold-total">
                <td class="num-col">*</td>
                <td><b>Penduduk Akhir Bulan (Tetap)</b></td>
                <td class="center-align"><b>LAMPID</b></td>
                <td class="center-align" style="background-color: #e8f5e9; font-weight: bold; border: 1.5px solid #2b8a3e;">${akhirBulanCount} Jiwa</td>
              </tr>
              <tr>
                <td class="num-col">6</td>
                <td><b>S</b>ementara (Penduduk Sementara Baru)</td>
                <td class="center-align">S</td>
                <td class="center-align" style="color: #0b7285;">+ ${sementaraCount} Jiwa</td>
              </tr>
              <tr>
                <td class="num-col">7</td>
                <td>Total Penduduk Sementara Aktif</td>
                <td class="center-align">-</td>
                <td class="center-align"><b>${currentSementaraCountInRw}</b> Jiwa</td>
              </tr>
            </tbody>
          </table>

          <!-- TABLE DETAIL PERISTIWA (DATA YANG MASUK) -->
          <div class="section-header">II. Rincian Peristiwa Mutasi Bulanan (Data Terdaftar)</div>
          <table>
            <thead>
              <tr>
                <th class="num-col">No.</th>
                <th style="width: 25%;">Nomor NIK / KK</th>
                <th style="width: 25%;">Nama Lengkap</th>
                <th style="width: 15%; text-align: center;">Status Mutasi</th>
                <th style="width: 15%; text-align: center;">Tanggal Kejadian</th>
                <th style="width: 16%;">Keterangan & Penyebab</th>
              </tr>
            </thead>
            <tbody>
              ${lampidMutasiList.length === 0 ? `
                <tr>
                  <td colSpan="6" style="text-align: center; font-style: italic; color: #666; padding: 12px 0;">Tidak ada peristiwa mutasi kependudukan tercatat di bulan ini</td>
                </tr>
              ` : lampidMutasiList.map((item, idx) => `
                <tr>
                  <td class="num-col">${idx + 1}</td>
                  <td>
                    NIK: ${item.nik || '-'}<br/>
                    KK: ${item.kk || '-'}
                  </td>
                  <td><b>${item.namaWarga}</b></td>
                  <td class="center-align">
                    <span style="font-weight: bold;">
                      ${item.jenis}
                    </span>
                  </td>
                  <td class="center-align">${item.tanggalPeristiwa}</td>
                  <td>${item.keterangan || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <!-- SIGNATURE BLOCK KOP SURAT -->
          <div class="stamp-signature">
            <div class="sig-holder">
              <div>Mengetahui / Menyetujui,</div>
              <div style="font-weight: bold; margin-top: 2px;">Ketua Rukun Warga / RW</div>
              <div class="sig-area"></div>
              <div class="sig-name">${ketuaRwName}</div>
              <div style="font-size: 10px; color: #444; margin-top: 1px;">Pengurus Resmi ${lampidRwSelect}</div>
            </div>

            <div class="sig-holder">
              <div>Dilaporkan Oleh,</div>
              <div style="font-weight: bold; margin-top: 2px;">Sekretaris Rukun Warga</div>
              <div class="sig-area"></div>
              <div class="sig-name">${sekretarisName}</div>
              <div style="font-size: 10px; color: #444; margin-top: 1px;">Sekretaris Resmi ${lampidRwSelect}</div>
            </div>
          </div>

          <style>
            @media print {
              .no-print { display: none; }
            }
          </style>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `;

    // 1. Direct Blob Download Strategy (Safe against iframe sandboxes)
    try {
      const blob = new Blob([htmlDocContent], { type: 'text/html;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Laporan_LAMPID_RW_${lampidRwSelect.replace(/\s+/g, '_')}_${lampidMonth}.html`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (downloadErr) {
      console.error('Download error:', downloadErr);
    }

    // 2. Inline iFrame Print Strategy (Runs if frame sandbox allows)
    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow?.document;
      if (doc) {
        doc.open();
        doc.write(htmlDocContent);
        doc.close();
        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            document.body.removeChild(iframe);
          } catch (printInFrameErr) {
            console.warn('Iframe print blocked on sandbox frame, fallback triggered gracefully:', printInFrameErr);
          }
        }, 600);
      }
    } catch (iframeErr) {
      console.warn('Iframe setup skipped/blocked:', iframeErr);
    }
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const rawData = XLSX.utils.sheet_to_json(ws);

        if (!rawData || rawData.length === 0) {
          alert("Berkas Excel kosong atau tidak terbaca!");
          return;
        }

        const importedCitizens: Warga[] = [];
        const timestamp = new Date().toISOString().split('T')[0];

        for (let i = 0; i < rawData.length; i++) {
          const row: any = rawData[i];
          
          const itemNama = row["Nama Lengkap"] || row["Nama"] || row["nama"] || row["Nama Warga"] || "";
          const itemNik = String(row["NIK"] || row["nik"] || "").trim();
          const itemKk = String(row["No. KK"] || row["KK"] || row["kk"] || "").trim();

          if (!itemNama || !itemNik || !itemKk) {
            continue;
          }

          const jkRaw = String(row["Jenis Kelamin"] || row["jk"] || "L").toLowerCase();
          const itemJk: 'L' | 'P' = (jkRaw.includes('p') || jkRaw === 'perempuan' || jkRaw === 'wanita') ? 'P' : 'L';

          const statusRaw = String(row["Status"] || row["status"] || "Aktif").trim();
          let itemStatus: 'Aktif' | 'Meninggal' | 'Pindah' | 'Sementara' = 'Aktif';
          if (statusRaw.toLowerCase() === 'meninggal') itemStatus = 'Meninggal';
          else if (statusRaw.toLowerCase() === 'pindah') itemStatus = 'Pindah';
          else if (statusRaw.toLowerCase() === 'sementara') itemStatus = 'Sementara';

          const itemWarga: Warga = {
            id: Date.now() + i + Math.floor(Math.random() * 1000),
            nik: itemNik,
            kk: itemKk,
            nama: itemNama,
            tempatLahir: row["Tempat Lahir"] || row["tempatLahir"] || "",
            tanggalLahir: row["Tanggal Lahir"] || row["tanggalLahir"] || "",
            jk: itemJk,
            agama: row["Agama"] || row["agama"] || "Islam",
            pendidikan: row["Pendidikan"] || row["pendidikan"] || "SMA",
            pekerjaan: row["Pekerjaan"] || row["pekerjaan"] || "Wiraswasta",
            hubungan: row["Hubungan Keluarga"] || row["hubungan"] || "Lainnya",
            alamat: row["Alamat"] || row["alamat"] || "",
            kontak: String(row["No. HP"] || row["HP"] || row["kontak"] || ""),
            rt: row["RT"] || row["rt"] || "RT 01",
            rwId: row["Wilayah RW"] || row["rwId"] || (rwIdContext === 'Semua' ? 'RW 01' : rwIdContext),
            golonganDarah: row["Golongan Darah"] || row["golonganDarah"] || "O",
            status: itemStatus,
            catatan: row["Catatan"] || row["catatan"] || "",
            tanggalInput: timestamp
          };

          importedCitizens.push(itemWarga);
        }

        if (importedCitizens.length === 0) {
          alert("Tidak ada baris data warga yang valid. Pastikan kolom NIK, No. KK, dan Nama Lengkap terisi.");
          return;
        }

        // Save imported citizens sequentially
        const currentList = [...warga];
        for (const item of importedCitizens) {
          await DusunDatastore.saveItem<Warga>('warga', item.id, item, currentList);
          currentList.push(item);

          const mutasiLog: MutasiLog = {
            id: Date.now() + Math.floor(Math.random() * 1000000),
            wargaId: item.id,
            namaWarga: item.nama,
            nik: item.nik,
            kk: item.kk,
            jenis: 'Pindah Masuk',
            tanggalPeristiwa: timestamp,
            keterangan: `Import Excel: pendaftaran warga baru ${item.nama}`,
            petugasName: currentUserNama,
            timestamp: new Date().toISOString()
          };
          await DusunDatastore.saveItem<MutasiLog>('mutasi', mutasiLog.id, mutasiLog, []);
        }

        alert(`Berhasil mengimpor ${importedCitizens.length} data warga dari Excel`);
        onRefresh();
      } catch (err) {
        console.error("Import error: ", err);
        alert("Gagal memproses file Excel, periksa kembali format kolom excel Anda.");
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const handleDownloadExcel = () => {
    // Transform filtered array to clean tabular rows
    const dataToExport = filteredWarga.map((w, index) => ({
      No: index + 1,
      NIK: w.nik,
      "No. KK": w.kk,
      "Nama Lengkap": w.nama,
      "Jenis Kelamin": w.jk === 'L' ? 'Laki-laki' : 'Perempuan',
      "Tempat Lahir": w.tempatLahir || '-',
      "Tanggal Lahir": w.tanggalLahir || '-',
      Agama: w.agama || '-',
      Pendidikan: w.pendidikan || '-',
      Pekerjaan: w.pekerjaan || '-',
      "Hubungan Keluarga": w.hubungan || '-',
      Alamat: w.alamat || '-',
      "No. HP": w.kontak || '-',
      "RT": w.rt || '-',
      "Wilayah RW": w.rwId,
      "Golongan Darah": w.golonganDarah || '-',
      Status: w.status,
      Catatan: w.catatan || '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Warga");
    XLSX.writeFile(workbook, `Sukamaju_Warga_${filterRw}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nik || !kk || !nama) {
      alert("Harap isikan NIK, KK, dan Nama!");
      return;
    }

    const item: Warga = {
      id: editingWarga ? editingWarga.id : Date.now(),
      nik,
      kk,
      nama,
      tempatLahir,
      tanggalLahir,
      jk,
      agama,
      pendidikan,
      pekerjaan,
      hubungan,
      alamat,
      kontak,
      rt,
      rwId: rwIdContext === 'Semua' ? rwIdSelect : rwIdContext,
      golonganDarah,
      status,
      catatan,
      tanggalInput: editingWarga ? editingWarga.tanggalInput : new Date().toISOString().split('T')[0]
    };

    await DusunDatastore.saveItem<Warga>('warga', item.id, item, warga);

    // Register Mutasi demographic log automatically
    if (!editingWarga) {
      const mutasiLog: MutasiLog = {
        id: Date.now() + 1,
        wargaId: item.id,
        namaWarga: item.nama,
        nik: item.nik,
        kk: item.kk,
        jenis: item.status === 'Sementara' ? 'Penduduk Sementara' : 'Pindah Masuk',
        tanggalPeristiwa: item.tanggalInput,
        keterangan: `Registrasi pendaftaran warga baru: ${item.nama}`,
        petugasName: currentUserNama,
        timestamp: new Date().toISOString()
      };
      await DusunDatastore.saveItem<MutasiLog>('mutasi', mutasiLog.id, mutasiLog, []);
    } else if (editingWarga.status !== item.status) {
      // If status changed, log mutasi
      const mutasiType = item.status === 'Meninggal' ? 'Meninggal' : 
                         item.status === 'Pindah' ? 'Pindah Keluar' : 'Penduduk Sementara';
      const mutasiLog: MutasiLog = {
        id: Date.now() + 1,
        wargaId: item.id,
        namaWarga: item.nama,
        nik: item.nik,
        kk: item.kk,
        jenis: mutasiType as any,
        tanggalPeristiwa: new Date().toISOString().split('T')[0],
        keterangan: `Perubahan status kependudukan dari ${editingWarga.status} ke ${item.status}`,
        petugasName: currentUserNama,
        timestamp: new Date().toISOString()
      };
      await DusunDatastore.saveItem<MutasiLog>('mutasi', mutasiLog.id, mutasiLog, []);
    }

    // Reset Form
    resetFields();
    setEditingWarga(null);
    setShowAddForm(false);
    onRefresh();
  };

  const resetFields = () => {
    setNik('');
    setKk('');
    setNama('');
    setTempatLahir('');
    setTanggalLahir('');
    setJk('L');
    setAgama('Islam');
    setPendidikan('SMA');
    setPekerjaan('Wiraswasta');
    setHubungan('Kepala Keluarga');
    setAlamat('');
    setKontak('');
    setRt('RT 01');
    setRwIdSelect(rwIdContext === 'Semua' ? 'RW 01' : rwIdContext);
    setGolonganDarah('O');
    setStatus('Aktif');
    setCatatan('');
  };

  const handleEdit = (w: Warga) => {
    setEditingWarga(w);
    setNik(w.nik);
    setKk(w.kk);
    setNama(w.nama);
    setTempatLahir(w.tempatLahir || '');
    setTanggalLahir(w.tanggalLahir || '');
    setJk(w.jk);
    setAgama(w.agama || 'Islam');
    setPendidikan(w.pendidikan || 'SMA');
    setPekerjaan(w.pekerjaan || 'Wiraswasta');
    setHubungan(w.hubungan || 'Kepala Keluarga');
    setAlamat(w.alamat || '');
    setKontak(w.kontak || '');
    setRt(w.rt || 'RT 01');
    setRwIdSelect(w.rwId);
    setGolonganDarah(w.golonganDarah || 'O');
    setStatus(w.status);
    setCatatan(w.catatan || '');
    setShowAddForm(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus data warga ini? Tindakan ini permanen.")) {
      await DusunDatastore.deleteItem<Warga>('warga', id, warga);
      onRefresh();
    }
  };

  return (
    <div id="warga-page-container" className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 id="warga-title" className="text-2xl font-bold text-slate-800">Administrasi Warga</h2>
          <p className="text-slate-500 text-sm">Kelola data demografis, KK, NIK, dan permohonan status kependudukan.</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            id="btn-show-lampid"
            onClick={() => setShowLampidModal(true)}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm transition font-medium cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Laporan LAMPID PDF
          </button>
          {currentUserRole === 'Admin' && (
            <label className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm transition font-medium cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Impor Excel</span>
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleImportExcel}
                className="hidden"
              />
            </label>
          )}
          <button
            id="btn-download-excel"
            onClick={handleDownloadExcel}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm transition font-medium cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Unduh Excel
          </button>
          <button
            id="btn-tambah-warga"
            onClick={() => {
              if (showAddForm) {
                resetFields();
                setEditingWarga(null);
                setShowAddForm(false);
              } else {
                resetFields();
                setShowAddForm(true);
              }
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition font-medium cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            {showAddForm ? 'Batal' : 'Tambah Warga'}
          </button>
        </div>
      </div>

      {showAddForm && (
        <form id="warga-form" onSubmit={handleSave} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-lg font-semibold text-slate-700">
            {editingWarga ? 'Edit Data Warga' : 'Pendaftaran Warga Baru'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nomor Induk Kependudukan (NIK) *</label>
              <input
                type="text"
                maxLength={16}
                value={nik}
                onChange={(e) => setNik(e.target.value.replace(/\D/g,''))}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="16 digit NIK"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nomor Kartu Keluarga (KK) *</label>
              <input
                type="text"
                maxLength={16}
                value={kk}
                onChange={(e) => setKk(e.target.value.replace(/\D/g,''))}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="16 digit KK"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Lengkap *</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Nama Sesuai KTP"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tempat Lahir</label>
              <input
                type="text"
                value={tempatLahir}
                onChange={(e) => setTempatLahir(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Kabupaten / Kota"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal Lahir</label>
              <input
                type="date"
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Jenis Kelamin</label>
              <select
                value={jk}
                onChange={(e) => setJk(e.target.value as 'L' | 'P')}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="L">Laki-laki</option>
                <option value="P">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Agama</label>
              <input
                type="text"
                value={agama}
                onChange={(e) => setAgama(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Agama"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pendidikan Terakhir</label>
              <input
                type="text"
                value={pendidikan}
                onChange={(e) => setPendidikan(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pekerjaan</label>
              <input
                type="text"
                value={pekerjaan}
                onChange={(e) => setPekerjaan(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hubungan Keluarga</label>
              <select
                value={hubungan}
                onChange={(e) => setHubungan(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="Kepala Keluarga">Kepala Keluarga</option>
                <option value="Suami">Suami</option>
                <option value="Istri">Istri</option>
                <option value="Anak">Anak</option>
                <option value="Orang Tua">Orang Tua</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nomor HP</label>
              <input
                type="text"
                value={kontak}
                onChange={(e) => setKontak(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Contoh: 0812-xxxxx"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">RT (Rukun Tetangga) *</label>
              <input
                type="text"
                value={rt}
                onChange={(e) => setRt(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Contoh: RT 01"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Golongan Darah *</label>
              <select
                value={golonganDarah}
                onChange={(e) => setGolonganDarah(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="AB">AB</option>
                <option value="O">O</option>
                <option value="Tidak Tahu">Tidak Tahu</option>
              </select>
            </div>
            {rwIdContext === 'Semua' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Wilayah RW *</label>
                <select
                  value={rwIdSelect}
                  onChange={(e) => setRwIdSelect(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                >
                  {rws.map(r => (
                    <option key={r.id} value={r.id}>{r.id} ({r.namaKetua})</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Wilayah RW</label>
                <input
                  type="text"
                  value={rwIdContext}
                  disabled
                  className="w-full text-sm border border-slate-200 bg-slate-50 text-slate-500 rounded-lg p-2 outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Status Kependudukan *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
              >
                <option value="Aktif">Aktif (Penduduk Tetap)</option>
                <option value="Sementara">Sementara (Penduduk Pendatang)</option>
                <option value="Meninggal">Meninggal Dunia</option>
                <option value="Pindah">Pindah Keluar Daerah</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Alamat Domisili</label>
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-500 outline-none"
                placeholder="Jl ... No ... RT/RW"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Catatan Tambahan</label>
            <textarea
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2 h-16 focus:ring-1 focus:ring-blue-500 outline-none"
              placeholder="Catatan tambahan mengenai kondisi fisik, bansos, atau kepindahan warga setempat"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                resetFields();
                setEditingWarga(null);
                setShowAddForm(false);
              }}
              className="border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg text-sm"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
            >
              Simpan Data
            </button>
          </div>
        </form>
      )}

      {/* Filter and Search Box */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
        <div className="flex flex-wrap md:flex-nowrap gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan Nama, NIK, KK..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg pl-9 pr-4 py-1.5 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
            />
          </div>
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Terfilter: <b>{filteredWarga.length}</b> dari {warga.length} Warga
          </span>
        </div>

        <div className="flex flex-wrap gap-2 items-center text-xs">
          <span className="font-semibold text-slate-500 mr-1">Filter Tambahan:</span>
          
          {rwIdContext === 'Semua' && (
            <select
              value={filterRw}
              onChange={(e) => { setFilterRw(e.target.value); setFilterRt('Semua'); }}
              className="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-medium text-slate-700 outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="Semua">Semua Wilayah RW</option>
              {rws.map(r => (
                <option key={r.id} value={r.id}>{r.id}</option>
              ))}
            </select>
          )}

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-medium text-slate-700 outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="Semua">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Sementara">Sementara</option>
            <option value="Meninggal">Meninggal</option>
            <option value="Pindah">Pindah</option>
          </select>

          {/* RT Filter Dropdown */}
          <select
            value={filterRt}
            onChange={(e) => setFilterRt(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-medium text-slate-700 outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="Semua">Semua RT</option>
            {uniqueRts.map(rtVal => (
              <option key={rtVal} value={rtVal}>{rtVal}</option>
            ))}
          </select>

          {/* Pendidikan Filter Dropdown */}
          <select
            value={filterPendidikan}
            onChange={(e) => setFilterPendidikan(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-medium text-slate-700 outline-none focus:ring-1 focus:ring-blue-500 max-w-[150px]"
          >
            <option value="Semua">Semua Pendidikan</option>
            {uniquePendidikans.map(eduVal => (
              <option key={eduVal} value={eduVal}>{eduVal}</option>
            ))}
          </select>

          {/* Pekerjaan Filter Dropdown */}
          <select
            value={filterPekerjaan}
            onChange={(e) => setFilterPekerjaan(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg p-1.5 bg-white font-medium text-slate-700 outline-none focus:ring-1 focus:ring-blue-500 max-w-[150px]"
          >
            <option value="Semua">Semua Pekerjaan</option>
            {uniquePekerjaans.map(jobVal => (
              <option key={jobVal} value={jobVal}>{jobVal}</option>
            ))}
          </select>

          {(filterRw !== 'Semua' || filterStatus !== 'Semua' || filterRt !== 'Semua' || filterPendidikan !== 'Semua' || filterPekerjaan !== 'Semua' || search !== '') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilterRw('Semua');
                setFilterStatus('Semua');
                setFilterRt('Semua');
                setFilterPendidikan('Semua');
                setFilterPekerjaan('Semua');
              }}
              className="text-[10px] text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer ml-1"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Warga grid or empty table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase">
              <th className="p-3 pl-4">No.</th>
              <th className="p-3">Nama Warga</th>
              <th className="p-3">NIK / KK</th>
              <th className="p-3">RT</th>
              <th className="p-3">RW</th>
              <th className="p-3">Gol. Darah</th>
              <th className="p-3">Alamat</th>
              <th className="p-3">Status kependudukan</th>
              <th className="p-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
            {filteredWarga.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center p-8 text-slate-400">
                  <ShieldAlert className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  Tidak ada data warga ditemukan yang cocok dengan kriteria filter.
                </td>
              </tr>
            ) : (
              filteredWarga.map((w, index) => (
                <tr key={w.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-3 pl-4 text-xs font-mono text-slate-400">{index + 1}</td>
                  <td className="p-3 font-semibold text-slate-800">
                    <span className="block">{w.nama}</span>
                    <span className="text-xs font-normal text-slate-400">
                      {w.jk === 'L' ? 'Laki-laki' : 'Perempuan'} &bull; {w.hubungan}
                    </span>
                  </td>
                  <td className="p-3 text-xs font-mono">
                    <span className="block">NIK: {w.nik}</span>
                    <span className="block text-slate-400">KK: {w.kk}</span>
                  </td>
                  <td className="p-3 font-medium text-slate-600">
                    {w.rt || '-'}
                  </td>
                  <td className="p-3 font-medium text-slate-600">
                    {w.rwId || '-'}
                  </td>
                  <td className="p-3">
                    <span className="inline-block px-2.5 py-0.5 rounded text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                      {w.golonganDarah || '-'}
                    </span>
                  </td>
                  <td className="p-3 text-xs font-light text-slate-500">
                    {w.alamat || 'Alamat tidak diinput'}
                  </td>
                  <td className="p-3">
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                      w.status === 'Aktif' ? 'bg-green-50 text-green-700 border border-green-200' :
                      w.status === 'Sementara' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      w.status === 'Meninggal' ? 'bg-slate-100 text-slate-700 border border-slate-300' :
                      'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {w.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-center gap-1">
                      <button
                        title="Edit warga"
                        onClick={() => handleEdit(w)}
                        className="p-1 px-2 text-blue-600 hover:bg-blue-50 rounded transition text-xs font-medium cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 inline inline-middle mr-1" />
                        Edit
                      </button>
                      <button
                        title="Hapus warga"
                        onClick={() => handleDelete(w.id)}
                        className="p-1 px-2 text-rose-600 hover:bg-rose-50 rounded transition text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline inline-middle mr-1" />
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showLampidModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-slate-100">
            {/* Header */}
            <div className="p-5 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 text-white rounded-xl">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Laporan Bulanan Kependudukan LAMPID</h3>
                  <p className="text-xs text-slate-500">Mencetak rekapitulasi data Lahir, Mati, Pindah, dan Datang warga secara resmi.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowLampidModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg p-2 hover:bg-slate-100 rounded-full cursor-pointer transition"
              >
                &times;
              </button>
            </div>

            {/* Filter controls inside modal */}
            <div className="p-4 bg-slate-100/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Wilayah RW *</label>
                <select
                  value={lampidRwSelect}
                  onChange={(e) => setLampidRwSelect(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white outline-none focus:ring-1 focus:ring-slate-800"
                >
                  {rws.map((rw) => (
                    <option key={rw.id} value={rw.id}>{rw.id} - {rw.wilayah}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Bulan & Tahun Pelaporan *</label>
                <input
                  type="month"
                  value={lampidMonth}
                  onChange={(e) => setLampidMonth(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white outline-none focus:ring-1 focus:ring-slate-800"
                />
              </div>
            </div>

            {/* Main content scroll area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Stats Breakdown Card Grid */}
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Statistik Mutasi Bulanan (LAMPID - S)</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-7 gap-3">
                  <div className="bg-blue-50/70 border border-blue-100 p-3 rounded-xl text-center">
                    <span className="block text-xs text-blue-600 font-semibold uppercase">L (Lahir)</span>
                    <span className="block text-2xl font-black text-blue-800 mt-1">{lahirCount}</span>
                    <span className="text-[10px] text-blue-500">Bayi Baru Lahir</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center">
                    <span className="block text-xs text-slate-600 font-semibold uppercase">M (Mati)</span>
                    <span className="block text-2xl font-black text-slate-800 mt-1">{matiCount}</span>
                    <span className="text-[10px] text-slate-500">Meninggal Dunia</span>
                  </div>
                  <div className="bg-rose-50/70 border border-rose-100 p-3 rounded-xl text-center">
                    <span className="block text-xs text-rose-600 font-semibold uppercase">P (Pindah)</span>
                    <span className="block text-2xl font-black text-rose-800 mt-1">{pindahKeluarCount}</span>
                    <span className="text-[10px] text-rose-500">Keluar Wilayah</span>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-100 p-3 rounded-xl text-center">
                    <span className="block text-xs text-emerald-600 font-semibold uppercase">D (Datang)</span>
                    <span className="block text-2xl font-black text-emerald-800 mt-1">{datangCount}</span>
                    <span className="text-[10px] text-emerald-500">Masuk Wilayah</span>
                  </div>
                  <div className="bg-cyan-50/80 border border-cyan-100 p-3 rounded-xl text-center">
                    <span className="block text-xs text-cyan-600 font-semibold uppercase">S (Sementara)</span>
                    <span className="block text-2xl font-black text-cyan-800 mt-1">{sementaraCount}</span>
                    <span className="text-[10px] text-cyan-500">Sementara Baru</span>
                  </div>
                  
                  {/* Summary Demography Stats */}
                  <div className="bg-indigo-50/60 border border-indigo-100 p-3 rounded-xl text-center">
                    <span className="block text-xs text-indigo-600 font-semibold uppercase">Awal Bulan</span>
                    <span className="block text-xl font-bold text-indigo-800 mt-1">{awalBulanCount}</span>
                    <span className="text-[10px] text-indigo-500">Jiwa Aktif</span>
                  </div>
                  <div className="bg-indigo-600 border border-indigo-700 p-3 rounded-xl text-center text-white p-3">
                    <span className="block text-xs text-indigo-100 font-semibold uppercase">Akhir Bulan</span>
                    <span className="block text-xl font-bold mt-1">{akhirBulanCount}</span>
                    <span className="text-[10px] text-indigo-200">Total Jiwa</span>
                  </div>
                </div>
              </div>

              {/* Table of mutations listed inside the month ("Data yang Masuk") */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tabel Rincian Mutasi (Data Terdaftar)</h4>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                    {lampidMutasiList.length} peristiwa terekam
                  </span>
                </div>

                <div className="border border-slate-150 rounded-xl overflow-hidden bg-white max-h-64 overflow-y-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-600 text-xs uppercase sticky top-0">
                      <tr>
                        <th className="p-3 w-12 text-center text-slate-600">No</th>
                        <th className="p-3 text-slate-600">Nama Lengkap & NIK</th>
                        <th className="p-3 text-slate-600">Kategori</th>
                        <th className="p-3 text-slate-600">Tanggal Kejadian</th>
                        <th className="p-3 text-slate-600">Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {lampidMutasiList.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-slate-400 italic text-xs">
                            Tidak terdapat data mutasi kependudukan (Lahir, Mati, Pindah, atau Datang) yang tercatat dalam bulan terpilih.
                          </td>
                        </tr>
                      ) : (
                        lampidMutasiList.map((m, idx) => (
                          <tr key={m.id} className="hover:bg-slate-50 text-xs">
                            <td className="p-3 text-center text-slate-400">{idx + 1}</td>
                            <td className="p-3">
                              <span className="font-semibold block text-slate-800">{m.namaWarga}</span>
                              <span className="text-[10px] text-slate-400 font-mono">NIK: {m.nik}</span>
                            </td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                m.jenis === 'Lahir' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                                m.jenis === 'Meninggal' ? 'bg-slate-100 text-slate-705 border border-slate-200' :
                                m.jenis === 'Pindah Keluar' ? 'bg-rose-50 text-rose-700 border border-rose-100' :
                                'bg-green-50 text-green-700 border border-green-100'
                              }`}>
                                {m.jenis}
                              </span>
                            </td>
                            <td className="p-3 text-slate-500 font-mono">
                              {m.tanggalPeristiwa}
                            </td>
                            <td className="p-3 text-slate-500" title={m.keterangan}>
                              {m.keterangan || '-'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Footer with action */}
            <div className="p-5 border-t border-slate-100 bg-slate-50 flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <FileText className="w-4 h-4 flex-shrink-0" />
                <span>Dokumen dicetak instan ke format PDF resmi bertanda tangan Ketua RW</span>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => setShowLampidModal(false)}
                  className="w-full md:w-auto bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl px-4 py-2 text-sm font-medium transition cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handlePrintLampid}
                  className="w-full md:w-auto bg-slate-800 hover:bg-slate-900 text-white rounded-xl px-4 py-2 text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Unduh & Cetak PDF Resmi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

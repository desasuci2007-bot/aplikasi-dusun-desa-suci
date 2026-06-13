import React, { useState } from 'react';
import { Iuran, TransaksiIuran, Warga, ProfilRW } from '../types';
import { DusunDatastore, defaultIuran, defaultTransaksi } from '../lib/dataService';
import { 
  Landmark, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Plus, 
  HelpCircle, 
  Receipt,
  FileText,
  Printer,
  Calendar,
  Layers,
  TrendingUp,
  Percent,
  CheckCircle,
  Clock,
  Coins
} from 'lucide-react';

interface KeuanganPageProps {
  iuran: Iuran[];
  transaksi: TransaksiIuran[];
  warga: Warga[];
  rwIdContext: string;
  profiles?: ProfilRW[];
  onRefresh: () => void;
}

export default function KeuanganPage({ iuran, transaksi, warga, rwIdContext, profiles, onRefresh }: KeuanganPageProps) {
  const [activeSubTab, setActiveSubTab] = useState<'iuran' | 'ledger' | 'rekap'>('iuran');
  const [showPayModal, setShowPayModal] = useState<Iuran | null>(null);
  const [showTransactionForm, setShowTransactionForm] = useState(false);

  // Pay dues form states
  const [jumlahBayar, setJumlahBayar] = useState<number>(0);
  const [keteranganBayar, setKeteranganBayar] = useState('');

  // Cash Ledger form states
  const [txJenis, setTxJenis] = useState<'Masuk' | 'Keluar'>('Masuk');
  const [txJumlah, setTxJumlah] = useState<number>(0);
  const [txKeterangan, setTxKeterangan] = useState('');
  const [txWargaId, setTxWargaId] = useState<number>(0);

  // Filters
  const [filterBulan, setFilterBulan] = useState('2026-06');

  // Filter citizens list depending on RW context
  const targetWargaList = warga.filter(w => rwIdContext === 'Semua' || w.rwId === rwIdContext);
  const targetWargaIds = new Set(targetWargaList.map(w => w.id));

  // Filter dues and transactions belonging to target warga
  const filteredIuran = iuran.filter(i => targetWargaIds.has(i.wargaId) && i.bulanTahun === filterBulan);
  const filteredTransaksi = transaksi.filter(t => targetWargaIds.has(t.wargaId));

  // Sum finances
  const totalMasuk = filteredTransaksi.filter(t => t.jenis === 'Masuk').reduce((acc, c) => acc + c.jumlah, 0);
  const totalKeluar = filteredTransaksi.filter(t => t.jenis === 'Keluar').reduce((acc, c) => acc + c.jumlah, 0);
  const kasSaldo = totalMasuk - totalKeluar;

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showPayModal || jumlahBayar <= 0) return;

    const targetWarga = warga.find(w => w.id === showPayModal.wargaId);
    if (!targetWarga) return;

    const updatedIuran: Iuran = {
      ...showPayModal,
      totalDibayar: showPayModal.totalDibayar + jumlahBayar,
      statusBayar: (showPayModal.totalDibayar + jumlahBayar) >= showPayModal.jumlah ? "Lunas" : "Kurang"
    };

    const newTx: TransaksiIuran = {
      id: Date.now(),
      iuranId: showPayModal.id,
      wargaId: showPayModal.wargaId,
      tanggal: new Date().toISOString().split('T')[0],
      jenis: 'Masuk',
      jumlah: jumlahBayar,
      keterangan: keteranganBayar || `Pembayaran Iuran ${showPayModal.bulanTahun} - ${targetWarga.nama}`
    };

    await DusunDatastore.saveItem<Iuran>('iuran', updatedIuran.id, updatedIuran, defaultIuran);
    await DusunDatastore.saveItem<TransaksiIuran>('transaksi', newTx.id, newTx, defaultTransaksi);

    setShowPayModal(null);
    setJumlahBayar(0);
    setKeteranganBayar('');
    onRefresh();
  };

  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (txJumlah <= 0 || !txKeterangan) return;

    const newTx: TransaksiIuran = {
      id: Date.now(),
      iuranId: 0, // General ledger transaction
      wargaId: txWargaId || (warga[0]?.id || 0),
      tanggal: new Date().toISOString().split('T')[0],
      jenis: txJenis,
      jumlah: txJumlah,
      keterangan: txKeterangan
    };

    await DusunDatastore.saveItem<TransaksiIuran>('transaksi', newTx.id, newTx, defaultTransaksi);
    
    setShowTransactionForm(false);
    setTxJumlah(0);
    setTxKeterangan('');
    onRefresh();
  };

  return (
    <div id="finance-container" className="space-y-6">
      {/* Financial Health Overview Block */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-700 to-blue-800 text-white p-5 rounded-xl border border-blue-900 shadow-md flex items-center justify-between">
          <div>
            <span className="block text-xs text-blue-200 font-semibold uppercase tracking-wider">Saldo Kas Operasional</span>
            <span className="block text-2xl font-bold tracking-tight mt-1">Rp {kasSaldo.toLocaleString('id-ID')}</span>
            <span className="block text-xs text-blue-100 mt-2">Dusun Sukamaju / RW {rwIdContext}</span>
          </div>
          <Landmark className="w-12 h-12 text-blue-500 opacity-50" />
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Dana Masuk</span>
            <span className="flex items-center gap-1.5 text-2xl font-bold text-slate-800 mt-1">
              <span className="text-emerald-600"><ArrowDownLeft className="w-5 h-5 inline" /></span>
              Rp {totalMasuk.toLocaleString('id-ID')}
            </span>
            <span className="block text-xs text-slate-400 mt-2">Iuran warga & sumbangan</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <span className="block text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Pengeluaran</span>
            <span className="flex items-center gap-1.5 text-2xl font-bold text-slate-800 mt-1">
              <span className="text-rose-600"><ArrowUpRight className="w-5 h-5 inline" /></span>
              Rp {totalKeluar.toLocaleString('id-ID')}
            </span>
            <span className="block text-xs text-slate-400 mt-2">Pemeliharaan pos ronda & operasional</span>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-200 flex gap-2">
        <button
          id="btn-subtab-iuran"
          onClick={() => setActiveSubTab('iuran')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeSubTab === 'iuran' ? 'border-blue-600 text-blue-600 animate-fade-in' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Tagihan Bulanan Warga
        </button>
        <button
          id="btn-subtab-ledger"
          onClick={() => setActiveSubTab('ledger')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeSubTab === 'ledger' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Buku Mutasi Kas (Arus Masuk/Keluar)
        </button>
        <button
          id="btn-subtab-rekap"
          onClick={() => setActiveSubTab('rekap')}
          className={`px-4 py-2 text-sm font-semibold border-b-2 transition cursor-pointer ${
            activeSubTab === 'rekap' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Rekapitulasi Bulanan & Ekspor PDF
        </button>
      </div>

      {activeSubTab === 'iuran' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">Filter Bulan Tagihan:</span>
              <select
                value={filterBulan}
                onChange={(e) => setFilterBulan(e.target.value)}
                className="text-sm border border-slate-300 rounded-lg p-1 px-3 bg-white focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="2026-06">Juni 2026 (Urutan Terkini)</option>
                <option value="2026-05">Mei 2026</option>
                <option value="2026-04">April 2026</option>
              </select>
            </div>
            <p className="text-xs text-slate-500">
              * Data iuran otomatis dikoordinasikan berdasarkan entitas Warga terdaftar.
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase">
                  <th className="p-3 pl-4">No.</th>
                  <th className="p-3">Nama Warga</th>
                  <th className="p-3">Bulan</th>
                  <th className="p-3">Total Tagihan</th>
                  <th className="p-3">Telah Dibayar</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {targetWargaList.map((w, index) => {
                  const bill = filteredIuran.find(i => i.wargaId === w.id);
                  const isNullBill = !bill;
                  const currentBill = bill || {
                    id: Date.now() + index,
                    wargaId: w.id,
                    bulanTahun: filterBulan,
                    jumlah: 50000,
                    totalDibayar: 0,
                    statusBayar: "Belum Bayar" as const
                  };

                  return (
                    <tr key={w.id} className="hover:bg-slate-50/50">
                      <td className="p-3 pl-4 font-mono text-xs text-slate-400">{index + 1}</td>
                      <td className="p-3 font-semibold text-slate-800">
                        {w.nama}
                        <span className="block text-xs font-mono font-normal text-slate-400">{w.nik} (RW: {w.rwId})</span>
                      </td>
                      <td className="p-3 font-mono text-xs">{currentBill.bulanTahun}</td>
                      <td className="p-3 font-semibold">Rp {currentBill.jumlah.toLocaleString('id-ID')}</td>
                      <td className="p-3 font-medium text-slate-600">Rp {currentBill.totalDibayar.toLocaleString('id-ID')}</td>
                      <td className="p-3">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          currentBill.statusBayar === 'Lunas' ? 'bg-green-50 text-green-700 border border-green-200' :
                          currentBill.statusBayar === 'Kurang' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {currentBill.statusBayar}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        {currentBill.statusBayar !== 'Lunas' ? (
                          <button
                            onClick={() => {
                              setShowPayModal(currentBill);
                              setJumlahBayar(currentBill.jumlah - currentBill.totalDibayar);
                            }}
                            className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded font-medium transition cursor-pointer"
                          >
                            <Receipt className="w-3.5 h-3.5 inline mr-1" />
                            Bayar Iuran
                          </button>
                        ) : (
                          <span className="text-xs text-green-600 font-semibold">&bull; Sudah Lunas</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <h4 className="text-sm font-semibold text-slate-700">Pencatatan Finansial</h4>
              <p className="text-xs text-slate-500">Mencakup arus kas operasional baik dari pembayaran iuran bulanan maupun donasi mandiri.</p>
            </div>
            <button
              onClick={() => setShowTransactionForm(!showTransactionForm)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-lg font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Input Pengeluaran / Donasi
            </button>
          </div>

          {showTransactionForm && (
            <form onSubmit={handleSaveTransaction} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
              <h4 className="font-semibold text-slate-700 text-sm">Form Transaksi Kas</h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Jenis Transaksi</label>
                  <select
                    value={txJenis}
                    onChange={(e) => setTxJenis(e.target.value as any)}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
                  >
                    <option value="Masuk">Kas Masuk (Sumbangan / Hibah dll)</option>
                    <option value="Keluar">Kas Keluar (Operasional dll)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Jumlah Nominal (Rp)</label>
                  <input
                    type="number"
                    value={txJumlah || ''}
                    onChange={(e) => setTxJumlah(Number(e.target.value))}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2"
                    placeholder="Nilai Rupiah"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Masyarakat Penanggung Jawab (Opsional)</label>
                  <select
                    value={txWargaId}
                    onChange={(e) => setTxWargaId(Number(e.target.value))}
                    className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
                  >
                    <option value={0}>Tidak Dihubungkan ke Profil Warga</option>
                    {warga.map(w => (
                      <option key={w.id} value={w.id}>{w.nama} ({w.rwId})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Keterangan Transaksi</label>
                <input
                  type="text"
                  value={txKeterangan}
                  onChange={(e) => setTxKeterangan(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg p-2"
                  placeholder="e.g. Pembelian CCTV untuk pos jor ronda RT 02"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowTransactionForm(false)}
                  className="border border-slate-300 px-3 py-1.5 rounded-lg text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-1.5 rounded-lg font-semibold"
                >
                  Simpan Transaksi
                </button>
              </div>
            </form>
          )}

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-xs font-semibold uppercase">
                  <th className="p-3 pl-4">Tanggal</th>
                  <th className="p-3">Deskripsi Transaksi</th>
                  <th className="p-3">Penanggung Jawab</th>
                  <th className="p-3">Jenis Aliran</th>
                  <th className="p-3 text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                {filteredTransaksi.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-8 text-slate-400">
                      Belum ada mutasi kas terekam.
                    </td>
                  </tr>
                ) : (
                  filteredTransaksi.sort((a,b) => b.id - a.id).map((t) => {
                    const pic = warga.find(w => w.id === t.wargaId);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/50">
                        <td className="p-3 pl-4 font-mono text-xs">{t.tanggal}</td>
                        <td className="p-3 font-medium text-slate-800">{t.keterangan}</td>
                        <td className="p-3 text-xs text-slate-500">{pic ? pic.nama : '-'}</td>
                        <td className="p-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                            t.jenis === 'Masuk' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {t.jenis === 'Masuk' ? 'Kas Masuk' : 'Pengeluaran'}
                          </span>
                        </td>
                        <td className={`p-3 text-right font-semibold ${
                          t.jenis === 'Masuk' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {t.jenis === 'Masuk' ? '+' : '-'} Rp {t.jumlah.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'rekap' && (
        <div className="space-y-6">
          {/* Section Description */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Rekapitulasi Arus Kas Bulanan</span>
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Visualisasi terpusat seluruh pemasukan (dari iuran warga terdaftar & donasi umum) vs pengeluaran. Anda dapat mengekspor PDF laporan resmi bertanda tangan Ketua RW setempat.
              </p>
            </div>
            <div className="text-xs font-medium bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200">
              Masyarakat RW Terkait: <strong className="text-indigo-600">{rwIdContext}</strong>
            </div>
          </div>

          {/* Monthly incoming funds grid */}
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Grid Distribusi Dana Masuk Bulanan</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {(() => {
                // Generate recap data
                const targetWargaList = warga.filter(w => rwIdContext === 'Semua' || w.rwId === rwIdContext);
                const targetWargaIds = new Set(targetWargaList.map(w => w.id));

                const monthlyRecaps = ['2026-06', '2026-05', '2026-04'].map(m => {
                  const mTx = transaksi.filter(t => {
                    const matchesWarga = targetWargaIds.has(t.wargaId);
                    const matchesMonth = t.tanggal && t.tanggal.startsWith(m);
                    return matchesWarga && matchesMonth;
                  });

                  // Iuran vs Donasi
                  const totalIuran = mTx
                    .filter(t => t.jenis === 'Masuk' && t.iuranId && t.iuranId !== 0)
                    .reduce((sum, t) => sum + t.jumlah, 0);

                  const totalDonasi = mTx
                    .filter(t => t.jenis === 'Masuk' && (!t.iuranId || t.iuranId === 0))
                    .reduce((sum, t) => sum + t.jumlah, 0);

                  const totalKeluar = mTx
                    .filter(t => t.jenis === 'Keluar')
                    .reduce((sum, t) => sum + t.jumlah, 0);

                  const totalIncoming = totalIuran + totalDonasi;
                  const surplus = totalIncoming - totalKeluar;
                  
                  // Paid warga ratio
                  const monthIurans = iuran.filter(i => i.bulanTahun === m && targetWargaIds.has(i.wargaId));
                  const totalExpectedWarga = targetWargaList.length;
                  const paidWarga = monthIurans.filter(i => i.statusBayar === 'Lunas').length;

                  return {
                    month: m,
                    totalIuran,
                    totalDonasi,
                    totalIncoming,
                    totalKeluar,
                    surplus,
                    totalWarga: totalExpectedWarga,
                    paidWarga
                  };
                });

                return monthlyRecaps.map((rec) => {
                  const monthNames: Record<string, string> = {
                    '01': 'Januari', '02': 'Februari', '03': 'Maret', '04': 'April',
                    '05': 'Mei', '06': 'Juni', '07': 'Juli', '08': 'Agustus',
                    '09': 'September', '10': 'Oktober', '11': 'November', '12': 'Desember'
                  };
                  const [yr, mn] = rec.month.split('-');
                  const label = `${monthNames[mn] || mn} ${yr}`;
                  const ratioPercent = rec.totalWarga > 0 ? Math.round((rec.paidWarga / rec.totalWarga) * 100) : 0;

                  return (
                    <div key={rec.month} className="bg-white border border-slate-200 hover:border-indigo-200 rounded-2xl shadow-xs p-5 transition hover:shadow-sm flex flex-col justify-between space-y-4">
                      
                      {/* Header block within card */}
                      <div className="flex justify-between items-start border-b border-slate-100 pb-2.5">
                        <div className="flex items-center gap-2">
                          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="font-bold text-slate-800 text-sm">{label}</h5>
                            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">{rec.month}</span>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rec.surplus >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {rec.surplus >= 0 ? 'Surplus Kas' : 'Defisit Kas'}
                        </span>
                      </div>

                      {/* Cash distributions breakdown */}
                      <div className="space-y-2.5 text-xs">
                        
                        {/* 1. Iuran Warga */}
                        <div className="flex justify-between items-center text-slate-600">
                          <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                            <span>Iuran Warga Masuk:</span>
                          </div>
                          <span className="font-bold text-slate-800 font-mono">Rp {rec.totalIuran.toLocaleString('id-ID')}</span>
                        </div>

                        {/* 2. Donasi & Kas Lainnya */}
                        <div className="flex justify-between items-center text-slate-600">
                          <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                            <span>Sumbangan / Donasi Masuk:</span>
                          </div>
                          <span className="font-bold text-slate-800 font-mono">Rp {rec.totalDonasi.toLocaleString('id-ID')}</span>
                        </div>

                        {/* 3. Total Dana Masuk (Highlighted grid objective) */}
                        <div className="bg-emerald-50/60 p-2.5 rounded-xl border border-emerald-100/50 flex justify-between items-center">
                          <span className="font-bold text-emerald-800 text-xs">TOTAL DANA MASUK:</span>
                          <span className="font-extrabold text-emerald-700 font-mono text-sm">Rp {rec.totalIncoming.toLocaleString('id-ID')}</span>
                        </div>

                        {/* 4. Pengeluaran Belanja */}
                        <div className="flex justify-between items-center text-slate-600 pt-1">
                          <div className="flex items-center gap-1">
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                            <span>Total Pengeluaran Kas:</span>
                          </div>
                          <span className="font-bold text-rose-600 font-mono">Rp {rec.totalKeluar.toLocaleString('id-ID')}</span>
                        </div>

                        {/* 5. Net Surplus */}
                        <div className="flex justify-between items-center border-t border-slate-100 pt-2">
                          <span className="font-semibold text-slate-700">Saldo Netto Bersih:</span>
                          <span className={`font-bold font-mono ${rec.surplus >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {rec.surplus >= 0 ? '+' : '-'} Rp {Math.abs(rec.surplus).toLocaleString('id-ID')}
                          </span>
                        </div>

                      </div>

                      {/* Citizen participation bar */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                          <span>PARTISIPASI IURAN WARGA</span>
                          <span>{rec.paidWarga} dari {rec.totalWarga} KK ({ratioPercent}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${ratioPercent}%` }}
                          />
                        </div>
                      </div>

                      {/* PDF Export action */}
                      <div className="space-y-1.5 w-full">
                        <button
                          type="button"
                          onClick={() => {
                            const activeRwId = rwIdContext === 'Semua' ? 'RW 01' : rwIdContext;
                            const rList = warga.filter(w => rwIdContext === 'Semua' || w.rwId === rwIdContext);
                            const rIds = new Set(rList.map(w => w.id));
                            
                            const monthTx = transaksi.filter(t => {
                              const mw = rIds.has(t.wargaId);
                              const mm = t.tanggal && t.tanggal.startsWith(rec.month);
                              return mw && mm;
                            });

                            const picList = rList;

                            const pemasukan = monthTx.filter(t => t.jenis === 'Masuk');
                            const pengeluaran = monthTx.filter(t => t.jenis === 'Keluar');

                            const totalPemasukan = pemasukan.reduce((sum, t) => sum + t.jumlah, 0);
                            const totalPengeluaran = pengeluaran.reduce((sum, t) => sum + t.jumlah, 0);
                            const saldoAkhir = totalPemasukan - totalPengeluaran;

                            const rwProfile = profiles?.find(p => p.id === activeRwId);
                            const ketuaRwName = rwProfile?.ketuaRw || 'Bambang Sudjatmiko';
                            const bendaharaName = rwProfile?.bendahara || 'Suryani Widya';

                            const htmlDocContent = `
                              <html>
                                <head>
                                  <title>Laporan Keuangan Rukun Warga ${activeRwId} - ${label}</title>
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
                                    .right-align {
                                      text-align: right;
                                      font-variant-numeric: tabular-nums;
                                    }
                                    .summary-panel {
                                      float: right;
                                      width: 280px;
                                      border: 1px solid #000;
                                      padding: 8px;
                                      background: #fafafa;
                                      font-size: 11px;
                                      margin-top: 10px;
                                      margin-bottom: 20px;
                                    }
                                    .summary-item {
                                      display: flex;
                                      justify-content: space-between;
                                      padding: 2px 0;
                                    }
                                    .summary-line {
                                      border-top: 1.5px solid #000;
                                      font-weight: bold;
                                      margin-top: 4px;
                                      padding-top: 3px;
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
                                    <div class="kop-title">RUKUN WARGA ${activeRwId} - KABUPATEN BOGOR</div>
                                    <div class="kop-instansi">DUSUN SUKAMAJU - DESA MEGAMENDUNG</div>
                                    <div class="kop-alamat">Sekretariat: Komplek Perumahan Dusun Sukamaju, Kecamatan Megamendung, Kabupaten Bogor, Jawa Barat 16770</div>
                                  </div>

                                  <div class="doc-title">LAPORAN REKAPITULASI PEMASUKAN DAN PENGELUARAN DANA</div>
                                  <div class="doc-subtitle">Periode Buku Kas: <b>${label}</b></div>

                                  <div style="font-size: 11px; margin-bottom: 12px; line-height: 1.4;">
                                    • <b>Wilayah Penanggung Jawab:</b> ${activeRwId}<br />
                                    • <b>Tanggal Ekspor Dokumen:</b> ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}<br />
                                    • <b>Status Keuangan Buku:</b> Terverifikasi Administrasi RW
                                  </div>

                                  <!-- TABLE PEMASUKAN -->
                                  <div class="section-header">A. Tabel Aliran Kas Dana Masuk (Pemasukan)</div>
                                  <table>
                                    <thead>
                                      <tr>
                                        <th class="num-col">No.</th>
                                        <th style="width: 15%;">Tanggal</th>
                                        <th style="width: 50%;">Keterangan & Rincian Transaksi Pemasukan</th>
                                        <th style="width: 15%;">Penanggung Jawab</th>
                                        <th style="width: 16%; text-align: right;">Nominal (Rp)</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      ${pemasukan.length === 0 ? `
                                        <tr>
                                          <td colSpan="5" style="text-align: center; font-style: italic; color: #777;">Tidak ada data kas masuk terdaftar di bulan ini</td>
                                        </tr>
                                      ` : pemasukan.map((item, idx) => {
                                        const ct = picList.find(p => p.id === item.wargaId);
                                        return `
                                          <tr>
                                            <td class="num-col">${idx + 1}</td>
                                            <td>${item.tanggal}</td>
                                            <td>${item.keterangan}</td>
                                            <td>${ct ? ct.nama : 'Umum/Iuran'}</td>
                                            <td class="right-align">Rp ${item.jumlah.toLocaleString('id-ID')}</td>
                                          </tr>
                                        `;
                                      }).join('')}
                                      <tr style="font-weight: bold; background-color: #f8f9fa;">
                                        <td colSpan="4" style="text-align: right;">Total Dana Masuk Bulanan:</td>
                                        <td class="right-align">Rp ${totalPemasukan.toLocaleString('id-ID')}</td>
                                      </tr>
                                    </tbody>
                                  </table>

                                  <!-- TABLE PENGELUARAN WITH DETAIL DESC -->
                                  <div class="section-header">B. Tabel Aliran Kas Keluar (Pengeluaran & Belanja)</div>
                                  <table>
                                    <thead>
                                      <tr>
                                        <th class="num-col">No.</th>
                                        <th style="width: 15%;">Tanggal</th>
                                        <th style="width: 50%;">Keterangan & Rincian Kebutuhan Operasional</th>
                                        <th style="width: 15%;">Penanggung Jawab</th>
                                        <th style="width: 16%; text-align: right;">Nominal (Rp)</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      ${pengeluaran.length === 0 ? `
                                        <tr>
                                          <td colSpan="5" style="text-align: center; font-style: italic; color: #777;">Tidak ada pengeluaran kas terekam di bulan ini</td>
                                        </tr>
                                      ` : pengeluaran.map((item, idx) => {
                                        const ct = picList.find(p => p.id === item.wargaId);
                                        return `
                                          <tr>
                                            <td class="num-col">${idx + 1}</td>
                                            <td>${item.tanggal}</td>
                                            <td>${item.keterangan}</td>
                                            <td>${ct ? ct.nama : 'Umum/Pengurus'}</td>
                                            <td class="right-align">Rp ${item.jumlah.toLocaleString('id-ID')}</td>
                                          </tr>
                                        `;
                                      }).join('')}
                                      <tr style="font-weight: bold; background-color: #f8f9fa;">
                                        <td colSpan="4" style="text-align: right;">Total Dana Keluar (Pengeluaran):</td>
                                        <td class="right-align">Rp ${totalPengeluaran.toLocaleString('id-ID')}</td>
                                      </tr>
                                    </tbody>
                                  </table>

                                  <!-- BALANCE SUMMARY -->
                                  <div class="summary-panel">
                                    <div style="font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #111; padding-bottom: 2px; margin-bottom: 5px;">Rekapitulasi Saldo</div>
                                    <div class="summary-item">
                                      <span>Total Dana Masuk (Pemasukan):</span>
                                      <span>Rp ${totalPemasukan.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div class="summary-item">
                                      <span>Total Dana Keluar (Belanja):</span>
                                      <span style="color: #c92a2a;">- Rp ${totalPengeluaran.toLocaleString('id-ID')}</span>
                                    </div>
                                    <div class="summary-item summary-line">
                                      <span>Surplus / Defisit Kas:</span>
                                      <span style="color: ${saldoAkhir >= 0 ? '#2b8a3e' : '#c92a2a'};">
                                        Rp ${saldoAkhir.toLocaleString('id-ID')}
                                      </span>
                                    </div>
                                  </div>

                                  <!-- SIGNATURE BLOCK KOP SURAT -->
                                  <div class="stamp-signature">
                                    <div class="sig-holder">
                                      <div>Menyetujui,</div>
                                      <div style="font-weight: bold; margin-top: 2px;">Ketua Rukun Warga / RW</div>
                                      <div class="sig-area"></div>
                                      <div class="sig-name">${ketuaRwName}</div>
                                      <div style="font-size: 10px; color: #444; margin-top: 1px;">Pengurus Resmi ${activeRwId}</div>
                                    </div>

                                    <div class="sig-holder">
                                      <div>Dilaporkan Oleh,</div>
                                      <div style="font-weight: bold; margin-top: 2px;">Bendahara Rukun Warga</div>
                                      <div class="sig-area"></div>
                                      <div class="sig-name">${bendaharaName}</div>
                                      <div style="font-size: 10px; color: #444; margin-top: 1px;">Bendahara Resmi ${activeRwId}</div>
                                    </div>
                                  </div>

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
                              link.setAttribute('download', `Kop_Laporan_Keuangan_RW_${activeRwId.replace(/\s+/g, '_')}_${rec.month}.html`);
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
                          }}
                          className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl py-2 px-4 text-xs font-bold transition shadow-xs cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Unduh Surat & Cetak PDF</span>
                        </button>
                        <p className="text-[10px] text-slate-400 text-center leading-relaxed">
                          Sistem mengunduh berkas Laporan Resmi; silakan buka berkas tersebut untuk langsung mencetaknya secara instan di tab baru browser Anda.
                        </p>
                      </div>

                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Pay Bill Modal */}
      {showPayModal && (
        <div className="fixed inset-0 bg-slate-900/60 bg-opacity-50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-800">Pembayaran Iuran Bulanan</h3>
            <p className="text-xs text-slate-500">
              Warga: <b>{warga.find(w => w.id === showPayModal.wargaId)?.nama}</b><br />
              Periode Tagihan: <b>{showPayModal.bulanTahun}</b>
            </p>
            
            <form onSubmit={handlePaySubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Nominal yang Dibayarkan (Rp)</label>
                <input
                  type="number"
                  value={jumlahBayar || ''}
                  onChange={(e) => setJumlahBayar(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  max={showPayModal.jumlah - showPayModal.totalDibayar}
                  required
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Sisa tagihan yang harus dilunasi: Rp {(showPayModal.jumlah - showPayModal.totalDibayar).toLocaleString('id-ID')}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Keterangan Catatan Kwitansi</label>
                <input
                  type="text"
                  value={keteranganBayar}
                  onChange={(e) => setKeteranganBayar(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Diwakilkan oleh anaknya"
                />
              </div>

              <div className="flex justify-end gap-2 text-xs pt-2">
                <button
                  type="button"
                  onClick={() => setShowPayModal(null)}
                  className="border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 py-2 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold"
                >
                  Konfirmasi Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

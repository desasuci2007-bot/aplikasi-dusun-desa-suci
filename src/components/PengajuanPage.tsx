import React, { useState } from 'react';
import { Pengajuan, Warga } from '../types';
import { DusunDatastore, defaultPengajuan } from '../lib/dataService';
import { FileText, Send, CheckCircle2, XCircle, Plus, MessageSquare } from 'lucide-react';

interface PengajuanPageProps {
  pengajuan: Pengajuan[];
  warga: Warga[];
  rwIdContext: string;
  roleContext: 'Admin' | 'User';
  onRefresh: () => void;
}

export default function PengajuanPage({ pengajuan, warga, rwIdContext, roleContext, onRefresh }: PengajuanPageProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Submit states
  const [wargaIdSelect, setWargaIdSelect] = useState<number>(warga[0]?.id || 0);
  const [jenis, setJenis] = useState<'Rutilahu' | 'Pembangunan' | 'Bansos'>('Bansos');
  const [deskripsi, setDeskripsi] = useState('');
  const [komentar, setKomentar] = useState('');

  // Comment edit pop
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [commentText, setCommentText] = useState('');

  const filteredPengajuan = pengajuan.filter(p => rwIdContext === 'Semua' || p.rwId === rwIdContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi) return;

    const selectedWarga = warga.find(w => w.id === Number(wargaIdSelect));
    if (!selectedWarga) return;

    const item: Pengajuan = {
      id: Date.now(),
      wargaId: Number(wargaIdSelect),
      rwId: selectedWarga.rwId,
      jenis,
      deskripsi,
      tanggal: new Date().toISOString().split('T')[0],
      status: 'Kirim',
      fotoList: [],
      komentar: komentar || 'Dokumen usulan awal diserahkan.'
    };

    await DusunDatastore.saveItem<Pengajuan>('pengajuan', item.id, item, defaultPengajuan);
    
    setShowAddForm(false);
    setDeskripsi('');
    setKomentar('');
    onRefresh();
  };

  const handleUpdateStatus = async (p: Pengajuan, status: 'Verifikasi' | 'Setuju' | 'Tolak') => {
    const updated: Pengajuan = {
      ...p,
      status
    };
    await DusunDatastore.saveItem<Pengajuan>('pengajuan', p.id, updated, defaultPengajuan);
    onRefresh();
  };

  const handleSaveComment = async (p: Pengajuan) => {
    const updated: Pengajuan = {
      ...p,
      komentar: commentText
    };
    await DusunDatastore.saveItem<Pengajuan>('pengajuan', p.id, updated, defaultPengajuan);
    setEditingCommentId(null);
    onRefresh();
  };

  return (
    <div id="pengajuan-container" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Usulan Bansos & Pembangunan</h2>
          <p className="text-sm text-slate-500">Ajukan usulan bansos (PKH, BPNT) atau usul pembangunan fisik wilayah (Rutilahu / jalan rusak).</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buat Usulan Baru
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-semibold text-slate-700 text-sm">Formulir Pengajuan Usulan Mandiri</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Pemohon (Warga Setempat) *</label>
              <select
                value={wargaIdSelect}
                onChange={(e) => setWargaIdSelect(Number(e.target.value))}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
              >
                {warga.map(w => (
                  <option key={w.id} value={w.id}>{w.nama} (NIK: {w.nik} - RW: {w.rwId})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Pengajuan Usulan *</label>
              <select
                value={jenis}
                onChange={(e) => setJenis(e.target.value as any)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="Bansos">Bantuan Sosial (PKH / BPNT / Sembako)</option>
                <option value="Rutilahu">Bantuan Rutilahu (Rumah Tidak Layak Huni)</option>
                <option value="Pembangunan">Pembangunan Sarana & Prasarana Fisik Lingkungan</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi Detail Kondisi / Alasan Usulan *</label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2 h-20 outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Rumah pemohon bocor pada atap bagian dapur dan dinding kayu keropos rawan roboh, berpendapatan rendah harian tidak menentu."
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Lampiran / Catatan Awal Dokumen</label>
            <input
              type="text"
              value={komentar}
              onChange={(e) => setKomentar(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2"
              placeholder="e.g. Surat pendukung terlampir"
            />
          </div>

          <div className="flex justify-end gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="border border-slate-300 px-3 py-1.5 rounded-lg text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-1.5 rounded-lg font-bold"
            >
              Kirim Usulan resmi
            </button>
          </div>
        </form>
      )}

      {/* Grid listing */}
      <div className="grid grid-cols-1 gap-4">
        {filteredPengajuan.length === 0 ? (
          <div className="text-center p-12 bg-slate-50 border border-slate-200 rounded-xl text-slate-400">
            <FileText className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            Tidak ada laporan usulan bantuan atau pembangunan saat ini.
          </div>
        ) : (
          filteredPengajuan.map(p => {
            const applicant = warga.find(w => w.id === p.wargaId);
            return (
              <div key={p.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-md ${
                      p.jenis === 'Rutilahu' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                      p.jenis === 'Pembangunan' ? 'bg-cyan-50 text-cyan-700 border border-cyan-200' :
                      'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {p.jenis === 'Rutilahu' ? 'Rutilahu' : p.jenis === 'Pembangunan' ? 'Pembangunan' : 'Bansos'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{p.tanggal}</span>
                  </div>

                  <h4 className="text-base font-bold text-slate-800">{p.deskripsi}</h4>

                  <p className="text-xs text-slate-500">
                    Diusulkan oleh: <b>{applicant ? applicant.nama : 'Masyarakat Dusun'}</b> ( {p.rwId} )
                  </p>

                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex items-start gap-2">
                    <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="text-xs text-slate-600 w-full">
                      <b className="text-slate-700 font-semibold block mb-0.5">Catatan/Komentar Tim Verifikator:</b>
                      {editingCommentId === p.id ? (
                        <div className="space-y-2 mt-1">
                          <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            className="w-full border border-slate-300 rounded p-1 text-xs"
                          />
                          <div className="flex gap-1 justify-end">
                            <button
                              onClick={() => setEditingCommentId(null)}
                              className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px]"
                            >
                              Batal
                            </button>
                            <button
                              onClick={() => handleSaveComment(p)}
                              className="bg-blue-600 text-white px-2 py-0.5 rounded text-[10px]"
                            >
                              Simpan
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-between items-start gap-1">
                          <span>{p.komentar}</span>
                          <button
                            onClick={() => {
                              setEditingCommentId(p.id);
                              setCommentText(p.komentar);
                            }}
                            className="text-blue-600 hover:underline text-[10px] font-semibold"
                          >
                            Edit Catatan
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Status and Action Buttons */}
                <div className="flex flex-col items-end gap-2 shrink-0 w-full md:w-auto">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                    p.status === 'Setuju' ? 'bg-green-50 text-green-700 border-green-200' :
                    p.status === 'Tolak' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                    p.status === 'Verifikasi' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                    'bg-slate-50 text-slate-600 border-slate-200'
                  }`}>
                    Status: {p.status}
                  </span>

                  {/* Actions depending on RW Context or Admin permission */}
                  <div className="flex gap-1 mt-2 w-full md:w-auto">
                    {p.status === 'Kirim' && (
                      <button
                        onClick={() => handleUpdateStatus(p, 'Verifikasi')}
                        className="bg-amber-500 hover:bg-amber-600 text-white text-[11px] px-3 py-1 rounded font-semibold w-full md:w-auto pivot"
                      >
                        Verifikasi
                      </button>
                    )}
                    {(p.status === 'Kirim' || p.status === 'Verifikasi') && (
                      <>
                        <button
                          onClick={() => handleUpdateStatus(p, 'Setuju')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] px-3 py-1 rounded font-semibold flex items-center justify-center gap-1 w-full md:w-auto"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Setujui
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(p, 'Tolak')}
                          className="bg-rose-600 hover:bg-rose-700 text-white text-[11px] px-3 py-1 rounded font-semibold flex items-center justify-center gap-1 w-full md:w-auto"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Tolak
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

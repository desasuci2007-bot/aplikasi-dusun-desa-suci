import React, { useState } from 'react';
import { Laporan, Warga } from '../types';
import { DusunDatastore, defaultLaporan } from '../lib/dataService';
import { AlertCircle, Plus, CheckCircle, Clock, Archive } from 'lucide-react';

interface LaporanPageProps {
  laporan: Laporan[];
  warga: Warga[];
  rwIdContext: string;
  onRefresh: () => void;
}

export default function LaporanPage({ laporan, warga, rwIdContext, onRefresh }: LaporanPageProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [wargaId, setWargaId] = useState<number>(warga[0]?.id || 1);
  const [kategori, setKategori] = useState<'Kegiatan' | 'Kejadian' | 'Pengaduan'>('Pengaduan');
  const [deskripsi, setDeskripsi] = useState('');
  
  const [editingFeedbackId, setEditingCommentId] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');

  const filtered = laporan.filter(l => rwIdContext === 'Semua' || l.rwId === rwIdContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsi) return;

    const reporter = warga.find(w => w.id === Number(wargaId));
    if (!reporter) return;

    const item: Laporan = {
      id: Date.now(),
      rwId: reporter.rwId,
      wargaId: Number(wargaId),
      kategori,
      deskripsi,
      tanggal: new Date().toISOString().split('T')[0],
      fotoList: [],
      status: 'Diproses',
      komentarAdmin: 'Laporan telah diterima. Menunggu tindak lanjut dari RT/RW setempat.'
    };

    await DusunDatastore.saveItem<Laporan>('laporan', item.id, item, defaultLaporan);
    
    setShowAddForm(false);
    setDeskripsi('');
    onRefresh();
  };

  const handleUpdateStatus = async (l: Laporan, status: 'Diproses' | 'Selesai' | 'Arsip') => {
    const updated: Laporan = {
      ...l,
      status
    };
    await DusunDatastore.saveItem<Laporan>('laporan', l.id, updated, defaultLaporan);
    onRefresh();
  };

  const handleSaveFeedback = async (l: Laporan) => {
    const updated: Laporan = {
      ...l,
      komentarAdmin: feedbackText
    };
    await DusunDatastore.saveItem<Laporan>('laporan', l.id, updated, defaultLaporan);
    setEditingCommentId(null);
    onRefresh();
  };

  return (
    <div id="laporan-container" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Laporan & Aduan Warga</h2>
          <p className="text-sm text-slate-500">Laporkan kejadian darurat atau sampaikan keluhan infrastruktur di lingkungan kependudukan.</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Kirim Aduan / Berita
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-semibold text-slate-700 text-sm">Formulir Laporan / Aduan Baru</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Pelapor (Warga Terdaftar) *</label>
              <select
                value={wargaId}
                onChange={(e) => setWargaId(Number(e.target.value))}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
              >
                {warga.map(w => (
                  <option key={w.id} value={w.id}>{w.nama} ({w.rwId})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Aduan *</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as any)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="Pengaduan">Pengaduan Keluhan / Fasilitas Publik</option>
                <option value="Kejadian">Kejadian Luar Biasa / Emergency Sektor</option>
                <option value="Kegiatan">Dokokumentasi & Laporan Kegiatan Sektor</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi Detail Peristiwa *</label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2 h-20 outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Jelaskan kronologi kejadian secara presisi..."
              required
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
              Kirim Aduan Resmi
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-2 text-center p-12 bg-slate-50 border border-slate-200 rounded-xl text-slate-400">
            <AlertCircle className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            Tidak ada laporan atau aduan warga bertugas.
          </div>
        ) : (
          filtered.map(l => {
            const reporter = warga.find(w => w.id === l.wargaId);
            return (
              <div key={l.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded ${
                      l.kategori === 'Kejadian' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                      l.kategori === 'Kegiatan' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                      'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {l.kategori}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{l.tanggal}</span>
                  </div>

                  <p className="text-sm font-bold text-slate-800">{l.deskripsi}</p>
                  <p className="text-[11px] text-slate-500">
                    Pelapor: <b>{reporter ? reporter.nama : 'Warga'}</b> ({l.rwId})
                  </p>

                  <div className="bg-slate-50/80 p-3 rounded-lg border border-slate-100/50 space-y-1">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Tanggapan Aparat Dusun:</span>
                    {editingFeedbackId === l.id ? (
                      <div className="space-y-1.5">
                        <textarea
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          className="w-full border border-slate-300 rounded p-1 text-xs h-12"
                        />
                        <div className="flex gap-1 justify-end">
                          <button
                            onClick={() => setEditingCommentId(null)}
                            className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px]"
                          >
                            Batal
                          </button>
                          <button
                            onClick={() => handleSaveFeedback(l)}
                            className="bg-blue-600 text-white px-2 py-0.5 rounded text-[10px]"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-start gap-1">
                        <p className="text-xs text-slate-600 font-medium italic">"{l.komentarAdmin || 'Menunggu penanganan...'}"</p>
                        <button
                          onClick={() => {
                            setEditingCommentId(l.id);
                            setFeedbackText(l.komentarAdmin || '');
                          }}
                          className="text-blue-600 text-[10px] hover:underline"
                        >
                          Tanggapi
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                    l.status === 'Selesai' ? 'bg-green-50 text-green-700 border-green-200' :
                    l.status === 'Arsip' ? 'bg-slate-100 text-slate-600 border-slate-300' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {l.status}
                  </span>

                  <div className="flex gap-1">
                    {l.status === 'Diproses' && (
                      <button
                        onClick={() => handleUpdateStatus(l, 'Selesai')}
                        className="bg-green-600 hover:bg-green-700 text-white text-[10px] px-2.5 py-1 rounded font-bold flex items-center gap-0.5"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        Selesai
                      </button>
                    )}
                    {l.status === 'Selesai' && (
                      <button
                        onClick={() => handleUpdateStatus(l, 'Arsip')}
                        className="bg-slate-500 hover:bg-slate-600 text-white text-[10px] px-2.5 py-1 rounded font-bold flex items-center gap-0.5"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Arsipkan
                      </button>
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

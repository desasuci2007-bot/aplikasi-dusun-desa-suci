import React, { useState } from 'react';
import { KegiatanRutin } from '../types';
import { DusunDatastore, defaultKegiatan } from '../lib/dataService';
import { CalendarDays, MapPin, PersonStanding, Plus, Trash2 } from 'lucide-react';

interface KegiatanPageProps {
  kegiatan: KegiatanRutin[];
  rwIdContext: string;
  onRefresh: () => void;
}

export default function KegiatanPage({ kegiatan, rwIdContext, onRefresh }: KegiatanPageProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<'Kesehatan' | 'Keagamaan' | 'Gotong Royong' | 'Sosial' | 'Rapat / Musyawarah'>('Kesehatan');
  const [frekuensi, setFrekuensi] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [waktu, setWaktu] = useState('');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  const filtered = kegiatan.filter(k => rwIdContext === 'Semua' || k.rwId === rwIdContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama || !lokasi || !penanggungJawab) {
      alert("Harap isi Nama Kegiatan, Lokasi, dan Penanggung Jawab!");
      return;
    }

    const item: KegiatanRutin = {
      id: Date.now(),
      rwId: rwIdContext === 'Semua' ? 'RW 01' : rwIdContext,
      nama,
      kategori,
      frekuensi,
      lokasi,
      waktu,
      penanggungJawab,
      deskripsi
    };

    await DusunDatastore.saveItem<KegiatanRutin>('kegiatan', item.id, item, defaultKegiatan);
    
    setShowAddForm(false);
    setNama('');
    setFrekuensi('');
    setLokasi('');
    setWaktu('');
    setPenanggungJawab('');
    setDeskripsi('');
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus agenda kegiatan rutin ini?")) {
      await DusunDatastore.deleteItem<KegiatanRutin>('kegiatan', id, defaultKegiatan);
      onRefresh();
    }
  };

  return (
    <div id="kegiatan-container" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Agenda & Kegiatan Rutin</h2>
          <p className="text-sm text-slate-500">Koordinasikan kalender kegiatan gotong royong, Posyandu, posbindu, serta musyawarah warga desa.</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Tambah Agenda Kegiatan
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-semibold text-slate-700 text-sm">Formulir Pendaftaran Agenda</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nama Kegiatan *</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="e.g. Posyandu Lansia Sukamaju"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Kegiatan *</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value as any)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="Kesehatan">Kesehatan (Posyandu dsb)</option>
                <option value="Keagamaan">Keagamaan (Pengajian dsb)</option>
                <option value="Gotong Royong">Gotong Royong</option>
                <option value="Sosial">Sosial / Pemberdayaan</option>
                <option value="Rapat / Musyawarah">Rapat / Musyawarah RW</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Waktu Pelaksanaan</label>
              <input
                type="text"
                value={waktu}
                onChange={(e) => setWaktu(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="e.g. Hari Minggu Jam 08:00 - Selesai"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Frekuensi Jadwal</label>
              <input
                type="text"
                value={frekuensi}
                onChange={(e) => setFrekuensi(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="e.g. Sebulan Sekali"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tempat / Lokasi Kegiatan *</label>
              <input
                type="text"
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="e.g. Balai Pertemuan RW 01"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Penanggung Jawab Kegiatan *</label>
              <input
                type="text"
                value={penanggungJawab}
                onChange={(e) => setPenanggungJawab(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="e.g. Ibu Siti Rahayu"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi Singkat Acara</label>
            <textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2 h-16 outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="e.g. Penimbangan balita rutin dan deteksi tumbuh kembang dini..."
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
              Simpan Kegiatan
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(k => (
          <div key={k.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase py-0.5 px-2 bg-blue-50 text-blue-700 rounded-md">
                  {k.kategori}
                </span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{k.rwId}</span>
              </div>

              <h4 className="text-base font-bold text-slate-800">{k.nama}</h4>

              <div className="text-xs text-slate-600 space-y-1">
                <p className="flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400" />
                  Waktu: <b>{k.waktu}</b> ({k.frekuensi || 'Rutin'})
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  Tempat: <span>{k.lokasi}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <PersonStanding className="w-3.5 h-3.5 text-slate-400" />
                  Kordinator: <span>{k.penanggungJawab}</span>
                </p>
              </div>

              <p className="text-xs text-slate-500 italic bg-slate-50 p-2.5 rounded border border-slate-100">
                {k.deskripsi}
              </p>
            </div>

            <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleDelete(k.id)}
                className="flex items-center gap-1 text-xs text-rose-600 hover:bg-rose-50 transition px-2.5 py-1 rounded-md"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Agenda
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

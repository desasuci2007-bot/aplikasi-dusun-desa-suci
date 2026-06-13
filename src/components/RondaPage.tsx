import React, { useState } from 'react';
import { JadwalRonda, Warga } from '../types';
import { DusunDatastore, defaultRonda } from '../lib/dataService';
import { Shield, Sparkles, Clock, MapPin, Plus, Trash2 } from 'lucide-react';

interface RondaPageProps {
  ronda: JadwalRonda[];
  warga: Warga[];
  rwIdContext: string;
  onRefresh: () => void;
}

export default function RondaPage({ ronda, warga, rwIdContext, onRefresh }: RondaPageProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedDay, setSelectedDay] = useState<'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu' | 'Minggu'>('Senin');
  const [sektor, setSektor] = useState('');
  const [jamMulai, setJamMulai] = useState('22:00');
  const [jamSelesai, setJamSelesai] = useState('03:00');
  const [keterangan, setKeterangan] = useState('');
  const [selectedWargaIds, setSelectedWargaIds] = useState<number[]>([]);

  const filteredRonda = ronda.filter(r => rwIdContext === 'Semua' || r.rwId === rwIdContext);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sektor || selectedWargaIds.length === 0) {
      alert("Harap isikan sektor lokasi patroli dan pilih minimal 1 petugas ronda!");
      return;
    }

    const item: JadwalRonda = {
      id: Date.now(),
      rwId: rwIdContext === 'Semua' ? 'RW 01' : rwIdContext,
      hari: selectedDay,
      wargaIds: selectedWargaIds,
      lokasiSektor: sektor,
      jamMulai,
      jamSelesai,
      keterangan
    };

    await DusunDatastore.saveItem<JadwalRonda>('ronda', item.id, item, defaultRonda);
    
    setShowAddForm(false);
    setSektor('');
    setKeterangan('');
    setSelectedWargaIds([]);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Hapus jadwal ronda malam ini?")) {
      await DusunDatastore.deleteItem<JadwalRonda>('ronda', id, defaultRonda);
      onRefresh();
    }
  };

  const handleToggleWargaId = (wId: number) => {
    if (selectedWargaIds.includes(wId)) {
      setSelectedWargaIds(selectedWargaIds.filter(id => id !== wId));
    } else {
      setSelectedWargaIds([...selectedWargaIds, wId]);
    }
  };

  return (
    <div id="ronda-container" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Siskamling & Ronda Malam</h2>
          <p className="text-sm text-slate-500">Menejemen jadwal jaga pos keamanan warga secara berkala untuk menjaga kondusivitas wilayah.</p>
        </div>
        {!showAddForm && (
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-lg font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Atur Jadwal Baru
          </button>
        )}
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-semibold text-slate-700 text-sm">Formulir Pembagian Sektor Jaga</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Hari Ronda</label>
              <select
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value as any)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2 bg-white"
              >
                <option value="Senin">Senin</option>
                <option value="Selasa">Selasa</option>
                <option value="Rabu">Rabu</option>
                <option value="Kamis">Kamis</option>
                <option value="Jumat">Jumat</option>
                <option value="Sabtu">Sabtu</option>
                <option value="Minggu">Minggu</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Lokasi Sektor Patroli *</label>
              <input
                type="text"
                value={sektor}
                onChange={(e) => setSektor(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="e.g. Sektor RT 01-04 Utara"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Jam Mulai</label>
              <input
                type="text"
                value={jamMulai}
                onChange={(e) => setJamMulai(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="22:00"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Jam Selesai</label>
              <input
                type="text"
                value={jamSelesai}
                onChange={(e) => setJamSelesai(e.target.value)}
                className="w-full text-sm border border-slate-300 rounded-lg p-2"
                placeholder="03:00"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Pilih Petugas Ronda (Klik warga untuk menugaskan) *</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-40 overflow-y-auto border border-slate-200 p-2.5 rounded-lg">
              {warga.map(w => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => handleToggleWargaId(w.id)}
                  className={`text-left p-1.5 rounded text-xs transition border cursor-pointer ${
                    selectedWargaIds.includes(w.id) 
                      ? 'bg-blue-50 border-blue-400 text-blue-800 font-bold' 
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  {w.nama} <span className="block text-[10px] text-slate-400">{w.rwId}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Keterangan Khusus</label>
            <input
              type="text"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg p-2"
              placeholder="e.g. Sedia senter peluit darurat."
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
              Simpan Jadwal Ronda
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRonda.map(r => (
          <div key={r.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="flex items-center gap-1.5 font-bold text-slate-800">
                  <Shield className="w-5 h-5 text-blue-600" />
                  {r.hari} Malam
                </span>
                <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                  {r.rwId}
                </span>
              </div>

              <div className="space-y-1.5 text-sm my-2">
                <div className="flex items-center gap-2 text-slate-600">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  Sektor Jaga: <b>{r.lokasiSektor}</b>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Clock className="w-4 h-4 text-slate-400" />
                  Durasi Jaga: <span>{r.jamMulai} - {r.jamSelesai} WIB</span>
                </div>
              </div>

              {/* Roster list */}
              <div className="space-y-1">
                <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Aparat / Warga Bertugas:</span>
                <div className="flex flex-wrap gap-1">
                  {r.wargaIds.map(wId => {
                    const person = warga.find(w => w.id === wId);
                    return (
                      <span key={wId} className="bg-blue-50 text-blue-700 border border-blue-100 text-xs px-2.5 py-1 rounded font-medium">
                        {person ? person.nama : 'Warga Sukamaju'}
                      </span>
                    );
                  })}
                </div>
              </div>

              {r.keterangan && (
                <div className="bg-blue-50/50 p-2.5 rounded border border-blue-100/50 text-xs text-sky-800 flex items-start gap-1">
                  <Sparkles className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <span>Keterangan: {r.keterangan}</span>
                </div>
              )}
            </div>

            <div className="flex justify-end mt-4 pt-3 border-t border-slate-100">
              <button
                onClick={() => handleDelete(r.id)}
                className="flex items-center gap-1 text-xs text-rose-600 hover:bg-rose-50 transition px-2.5 py-1 rounded-md"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Jadwal
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

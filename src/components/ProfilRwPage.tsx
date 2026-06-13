import React, { useState } from 'react';
import { ProfilRW } from '../types';
import { DusunDatastore, defaultProfilRW } from '../lib/dataService';
import { 
  Shield, 
  UserCheck, 
  FileText, 
  Coins, 
  MapPin, 
  Heart, 
  Users, 
  Edit3, 
  Check, 
  X, 
  Plus, 
  Trash,
  Sparkles,
  Camera
} from 'lucide-react';

// Reusable avatar indicator helper
function AvatarDisplay({ src, name, fallbackIcon: FallbackIcon, className = "w-12 h-12" }: { src?: string; name: string; fallbackIcon: React.ComponentType<any>; className?: string }) {
  if (src) {
    return (
      <img 
        src={src} 
        alt={name} 
        className={`${className} rounded-full object-cover border-2 border-slate-100 shadow-sm`} 
        referrerPolicy="no-referrer"
      />
    );
  }
  return (
    <div className={`${className} rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold shadow-xs border-2 border-slate-100`}>
      <FallbackIcon className="w-1/2 h-1/2 text-slate-500" />
    </div>
  );
}

// Reusable micro photo selector button
function PhotoUploadButton({ onChange, id }: { onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; id: string }) {
  return (
    <label className="flex items-center gap-1 mt-1 cursor-pointer select-none">
      <div className="flex items-center gap-1 px-1.5 py-0.5 border border-slate-200 rounded bg-slate-50 hover:bg-slate-100 text-[10px] font-bold text-slate-600 transition">
        <Camera className="w-3 h-3 text-slate-500" />
        <span>Ganti Foto</span>
      </div>
      <input
        id={id}
        type="file"
        accept="image/*"
        onChange={onChange}
        className="hidden"
      />
    </label>
  );
}

interface ProfilRwPageProps {
  profiles: ProfilRW[];
  rwIdContext: string;
  currentUserRole: 'Admin' | 'User';
  onRefresh: () => void;
}

export default function ProfilRwPage({ profiles, rwIdContext, currentUserRole, onRefresh }: ProfilRwPageProps) {
  // Determine which RWs can be viewed
  const availableRws = ['RW 01', 'RW 02', 'RW 03'];
  const initialRw = rwIdContext === 'Semua' ? 'RW 01' : rwIdContext;
  
  const [selectedRw, setSelectedRw] = useState<string>(initialRw);
  const [isEditing, setIsEditing] = useState(false);

  // Find profile of selected RW
  const currentProfile = profiles.find(p => p.id === selectedRw) || {
    id: selectedRw,
    ketuaRw: 'Belum diisi',
    ketuaRwFoto: '',
    bendahara: 'Belum diisi',
    bendaharaFoto: '',
    sekretaris: 'Belum diisi',
    sekretarisFoto: '',
    ketuaRt01: 'Belum diisi',
    ketuaRt01Foto: '',
    ketuaRt02: 'Belum diisi',
    ketuaRt02Foto: '',
    ketuaRt03: 'Belum diisi',
    ketuaRt03Foto: '',
    ketuaRt04: 'Belum diisi',
    ketuaRt04Foto: '',
    ketuaRt05: 'Belum diisi',
    ketuaRt05Foto: '',
    ketuaKader: 'Belum diisi',
    ketuaKaderFoto: '',
    anggotaKader: []
  };

  // State for Form fields
  const [ketuaRw, setKetuaRw] = useState(currentProfile.ketuaRw);
  const [ketuaRwFoto, setKetuaRwFoto] = useState(currentProfile.ketuaRwFoto || '');
  const [bendahara, setBendahara] = useState(currentProfile.bendahara);
  const [bendaharaFoto, setBendaharaFoto] = useState(currentProfile.bendaharaFoto || '');
  const [sekretaris, setSekretaris] = useState(currentProfile.sekretaris);
  const [sekretarisFoto, setSekretarisFoto] = useState(currentProfile.sekretarisFoto || '');
  
  const [ketuaRt01, setKetuaRt01] = useState(currentProfile.ketuaRt01);
  const [ketuaRt01Foto, setKetuaRt01Foto] = useState(currentProfile.ketuaRt01Foto || '');
  
  const [ketuaRt02, setKetuaRt02] = useState(currentProfile.ketuaRt02);
  const [ketuaRt02Foto, setKetuaRt02Foto] = useState(currentProfile.ketuaRt02Foto || '');
  
  const [ketuaRt03, setKetuaRt03] = useState(currentProfile.ketuaRt03);
  const [ketuaRt03Foto, setKetuaRt03Foto] = useState(currentProfile.ketuaRt03Foto || '');
  
  const [ketuaRt04, setKetuaRt04] = useState(currentProfile.ketuaRt04);
  const [ketuaRt04Foto, setKetuaRt04Foto] = useState(currentProfile.ketuaRt04Foto || '');
  
  const [ketuaRt05, setKetuaRt05] = useState(currentProfile.ketuaRt05);
  const [ketuaRt05Foto, setKetuaRt05Foto] = useState(currentProfile.ketuaRt05Foto || '');
  
  const [ketuaKader, setKetuaKader] = useState(currentProfile.ketuaKader);
  const [ketuaKaderFoto, setKetuaKaderFoto] = useState(currentProfile.ketuaKaderFoto || '');
  
  const [anggotaInput, setAnggotaInput] = useState('');
  const [anggotaKader, setAnggotaKader] = useState<string[]>(currentProfile.anggotaKader);

  // Sync state with selected profile changes
  React.useEffect(() => {
    setKetuaRw(currentProfile.ketuaRw);
    setKetuaRwFoto(currentProfile.ketuaRwFoto || '');
    setBendahara(currentProfile.bendahara);
    setBendaharaFoto(currentProfile.bendaharaFoto || '');
    setSekretaris(currentProfile.sekretaris);
    setSekretarisFoto(currentProfile.sekretarisFoto || '');
    setKetuaRt01(currentProfile.ketuaRt01);
    setKetuaRt01Foto(currentProfile.ketuaRt01Foto || '');
    setKetuaRt02(currentProfile.ketuaRt02);
    setKetuaRt02Foto(currentProfile.ketuaRt02Foto || '');
    setKetuaRt03(currentProfile.ketuaRt03);
    setKetuaRt03Foto(currentProfile.ketuaRt03Foto || '');
    setKetuaRt04(currentProfile.ketuaRt04);
    setKetuaRt04Foto(currentProfile.ketuaRt04Foto || '');
    setKetuaRt05(currentProfile.ketuaRt05);
    setKetuaRt05Foto(currentProfile.ketuaRt05Foto || '');
    setKetuaKader(currentProfile.ketuaKader);
    setKetuaKaderFoto(currentProfile.ketuaKaderFoto || '');
    setAnggotaKader(currentProfile.anggotaKader || []);
    setIsEditing(false);
  }, [selectedRw, profiles]);

  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<string>>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      alert("Peringatan: Ukuran foto di atas 1MB. Silakan pilih foto dengan ukuran lebih kecil agar performa penyimpanan tetap optimal.");
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      if (evt.target?.result) {
        setter(evt.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddAnggota = () => {
    if (anggotaInput.trim()) {
      setAnggotaKader([...anggotaKader, anggotaInput.trim()]);
      setAnggotaInput('');
    }
  };

  const handleRemoveAnggota = (index: number) => {
    setAnggotaKader(anggotaKader.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ketuaRw.trim()) {
      alert("Nama Ketua RW wajib diisi!");
      return;
    }

    const updatedProfile: ProfilRW = {
      id: selectedRw,
      ketuaRw: ketuaRw.trim(),
      ketuaRwFoto: ketuaRwFoto,
      bendahara: bendahara.trim(),
      bendaharaFoto: bendaharaFoto,
      sekretaris: sekretaris.trim(),
      sekretarisFoto: sekretarisFoto,
      ketuaRt01: ketuaRt01.trim(),
      ketuaRt01Foto: ketuaRt01Foto,
      ketuaRt02: ketuaRt02.trim(),
      ketuaRt02Foto: ketuaRt02Foto,
      ketuaRt03: ketuaRt03.trim(),
      ketuaRt03Foto: ketuaRt03Foto,
      ketuaRt04: ketuaRt04.trim(),
      ketuaRt04Foto: ketuaRt04Foto,
      ketuaRt05: ketuaRt05.trim(),
      ketuaRt05Foto: ketuaRt05Foto,
      ketuaKader: ketuaKader.trim(),
      ketuaKaderFoto: ketuaKaderFoto,
      anggotaKader: anggotaKader
    };

    await DusunDatastore.saveItem<ProfilRW>('profil_rw', selectedRw, updatedProfile, defaultProfilRW);
    setIsEditing(false);
    onRefresh();
  };

  return (
    <div id="profil-rw-container" className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            <span>Profil RW & Tata Pengurus Wilayah</span>
          </h2>
          <p className="text-sm text-slate-500">Struktur lembaga RW, rincian ketua RT 01-05, serta pengurus kader posyandu pendukung.</p>
        </div>

        {/* RW Filter tabs (visible if currentUser's RW configuration is 'Semua' or they are Admin) */}
        {rwIdContext === 'Semua' ? (
          <div className="flex border border-slate-200 bg-white p-1 rounded-xl shadow-xs">
            {availableRws.map((rw) => (
              <button
                key={rw}
                type="button"
                onClick={() => setSelectedRw(rw)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                  selectedRw === rw
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {rw}
              </button>
            ))}
          </div>
        ) : (
          <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs">
            Wilayah Aktif: {selectedRw}
          </div>
        )}
      </div>

      {/* Main Grid View */}
      {!isEditing ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Column 1 & 2: Structural profiles */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Core RW Executives */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>Pengurus Utama {selectedRw}</span>
                </h3>
                {currentUserRole === 'Admin' && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-bold transition hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Sunting Profil & Foto</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Ketua RW */}
                <div className="bg-gradient-to-br from-indigo-50 to-slate-50 p-4 rounded-xl border border-indigo-100/55 flex flex-col justify-between items-center text-center space-y-3">
                  <AvatarDisplay 
                    src={currentProfile.ketuaRwFoto} 
                    name={currentProfile.ketuaRw} 
                    fallbackIcon={UserCheck} 
                    className="w-16 h-16"
                  />
                  <div>
                    <span className="block text-[10px] font-bold text-indigo-500 uppercase tracking-wider">Ketua RW</span>
                    <h4 className="font-bold text-slate-800 text-sm mt-0.5">{currentProfile.ketuaRw || 'Belum ditunjuk'}</h4>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 bg-indigo-100 text-indigo-700 font-semibold rounded-full block">Masa Jabatan Aktif</span>
                </div>

                {/* Sekretaris */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between items-center text-center space-y-3">
                  <AvatarDisplay 
                    src={currentProfile.sekretarisFoto} 
                    name={currentProfile.sekretaris} 
                    fallbackIcon={FileText} 
                    className="w-16 h-16"
                  />
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sekretaris</span>
                    <h4 className="font-bold text-slate-800 text-sm mt-0.5">{currentProfile.sekretaris || 'Belum ditunjuk'}</h4>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 bg-slate-200 text-slate-600 font-semibold rounded-full block">Administrasi</span>
                </div>

                {/* Bendahara */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between items-center text-center space-y-3">
                  <AvatarDisplay 
                    src={currentProfile.bendaharaFoto} 
                    name={currentProfile.bendahara} 
                    fallbackIcon={Coins} 
                    className="w-16 h-16"
                  />
                  <div>
                    <span className="block text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Bendahara</span>
                    <h4 className="font-bold text-slate-800 text-sm mt-0.5">{currentProfile.bendahara || 'Belum ditunjuk'}</h4>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold rounded-full block">Keuangan</span>
                </div>

              </div>
            </div>

            {/* Rukun Tetangga (RT 01 s/d RT 05) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3">
                <MapPin className="w-4 h-4 text-rose-500" />
                <span>Rukun Tetangga (RT 01 s/d RT 05)</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
                
                {/* RT 01 */}
                <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 flex flex-col items-center text-center space-y-2">
                  <div className="bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-md">RT 01</div>
                  <AvatarDisplay 
                    src={currentProfile.ketuaRt01Foto} 
                    name={currentProfile.ketuaRt01} 
                    fallbackIcon={UserCheck} 
                    className="w-12 h-12"
                  />
                  <span className="text-slate-700 font-bold text-xs truncate max-w-full">
                    {currentProfile.ketuaRt01 || 'Belum diisi'}
                  </span>
                  <span className="text-[9px] font-medium text-slate-400">Ketua RT</span>
                </div>

                {/* RT 02 */}
                <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 flex flex-col items-center text-center space-y-2">
                  <div className="bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-md">RT 02</div>
                  <AvatarDisplay 
                    src={currentProfile.ketuaRt02Foto} 
                    name={currentProfile.ketuaRt02} 
                    fallbackIcon={UserCheck} 
                    className="w-12 h-12"
                  />
                  <span className="text-slate-700 font-bold text-xs truncate max-w-full">
                    {currentProfile.ketuaRt02 || 'Belum diisi'}
                  </span>
                  <span className="text-[9px] font-medium text-slate-400">Ketua RT</span>
                </div>

                {/* RT 03 */}
                <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 flex flex-col items-center text-center space-y-2">
                  <div className="bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-md">RT 03</div>
                  <AvatarDisplay 
                    src={currentProfile.ketuaRt03Foto} 
                    name={currentProfile.ketuaRt03} 
                    fallbackIcon={UserCheck} 
                    className="w-12 h-12"
                  />
                  <span className="text-slate-700 font-bold text-xs truncate max-w-full">
                    {currentProfile.ketuaRt03 || 'Belum diisi'}
                  </span>
                  <span className="text-[9px] font-medium text-slate-400">Ketua RT</span>
                </div>

                {/* RT 04 */}
                <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 flex flex-col items-center text-center space-y-2">
                  <div className="bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-md">RT 04</div>
                  <AvatarDisplay 
                    src={currentProfile.ketuaRt04Foto} 
                    name={currentProfile.ketuaRt04} 
                    fallbackIcon={UserCheck} 
                    className="w-12 h-12"
                  />
                  <span className="text-slate-700 font-bold text-xs truncate max-w-full">
                    {currentProfile.ketuaRt04 || 'Belum diisi'}
                  </span>
                  <span className="text-[9px] font-medium text-slate-400">Ketua RT</span>
                </div>

                {/* RT 05 */}
                <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-100 flex flex-col items-center text-center space-y-2">
                  <div className="bg-rose-50 text-rose-600 text-[10px] font-bold px-2 py-0.5 rounded-md">RT 05</div>
                  <AvatarDisplay 
                    src={currentProfile.ketuaRt05Foto} 
                    name={currentProfile.ketuaRt05} 
                    fallbackIcon={UserCheck} 
                    className="w-12 h-12"
                  />
                  <span className="text-slate-700 font-bold text-xs truncate max-w-full">
                    {currentProfile.ketuaRt05 || 'Belum diisi'}
                  </span>
                  <span className="text-[9px] font-medium text-slate-400">Ketua RT</span>
                </div>

              </div>
            </div>

          </div>

          {/* Column 3: Kader Posyandu & Anggota */}
          <div className="lg:col-span-1 space-y-6">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-4 h-full flex flex-col">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3 shrink-0">
                <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
                <span>Pengurus Kader Wilayah</span>
              </h3>

              {/* Chairman block */}
              <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl flex items-center gap-3 shrink-0">
                <AvatarDisplay 
                  src={currentProfile.ketuaKaderFoto} 
                  name={currentProfile.ketuaKader} 
                  fallbackIcon={UserCheck} 
                  className="w-10 h-10"
                />
                <div className="min-w-0">
                  <span className="block text-[9px] font-bold text-rose-600 uppercase tracking-wide">Ketua Kader</span>
                  <h4 className="font-bold text-slate-800 text-xs truncate">{currentProfile.ketuaKader || 'Belum ditunjuk'}</h4>
                </div>
              </div>

              {/* Members block */}
              <div className="flex-1 space-y-2 flex flex-col">
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Anggota Kader ({currentProfile.anggotaKader?.length || 0})</span>
                </div>

                <div className="flex-1 overflow-y-auto max-h-[220px] bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 min-h-[140px]">
                  {currentProfile.anggotaKader && currentProfile.anggotaKader.length > 0 ? (
                    currentProfile.anggotaKader.map((ang, i) => (
                      <div key={i} className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-150 flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <span className="w-4 h-4 rounded-full bg-slate-200 text-[10px] text-slate-600 flex items-center justify-center font-bold">
                          {i + 1}
                        </span>
                        <span className="truncate">{ang}</span>
                      </div>
                    ))
                  ) : (
                    <div className="h-full flex items-center justify-center text-center p-4">
                      <p className="text-[11px] text-slate-400">Belum ada anggota kader terdata.</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : (
        /* Edit Section For Administrators */
        <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm">Formulir Sunting Kepengurusan {selectedRw}</h3>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Core RW Inputs (2 columns) */}
            <div className="lg:col-span-2 space-y-5">
              <h4 className="font-bold text-xs text-indigo-600 uppercase tracking-wider">Pengurus Utama RW</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Ketua RW Input with Photo editor */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col space-y-2.5">
                  <div className="flex items-center gap-3">
                    <AvatarDisplay src={ketuaRwFoto} name={ketuaRw} fallbackIcon={UserCheck} className="w-10 h-10" />
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-600">Ketua RW</label>
                      <PhotoUploadButton id="foto-ketua-rw" onChange={(e) => handleFileRead(e, setKetuaRwFoto)} />
                    </div>
                  </div>
                  <input
                    type="text"
                    value={ketuaRw}
                    onChange={(e) => setKetuaRw(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Nama Ketua RW"
                    required
                  />
                </div>

                {/* Sekretaris Input with Photo editor */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col space-y-2.5">
                  <div className="flex items-center gap-3">
                    <AvatarDisplay src={sekretarisFoto} name={sekretaris} fallbackIcon={FileText} className="w-10 h-10" />
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-600">Sekretaris RW</label>
                      <PhotoUploadButton id="foto-sekretaris" onChange={(e) => handleFileRead(e, setSekretarisFoto)} />
                    </div>
                  </div>
                  <input
                    type="text"
                    value={sekretaris}
                    onChange={(e) => setSekretaris(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Nama Sekretaris"
                  />
                </div>

                {/* Bendahara Input with Photo editor */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 flex flex-col space-y-2.5">
                  <div className="flex items-center gap-3">
                    <AvatarDisplay src={bendaharaFoto} name={bendahara} fallbackIcon={Coins} className="w-10 h-10" />
                    <div className="flex-1">
                      <label className="block text-xs font-bold text-slate-600">Bendahara RW</label>
                      <PhotoUploadButton id="foto-bendahara" onChange={(e) => handleFileRead(e, setBendaharaFoto)} />
                    </div>
                  </div>
                  <input
                    type="text"
                    value={bendahara}
                    onChange={(e) => setBendahara(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2 bg-white outline-none focus:ring-1 focus:ring-indigo-500"
                    placeholder="Nama Bendahara"
                  />
                </div>

              </div>

              {/* RT Inputs with Photo options */}
              <h4 className="font-bold text-xs text-rose-500 uppercase tracking-wider pt-3">Struktur Ketua Rukun Tetangga (RT 01 s/d RT 05)</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5">
                
                {/* RT 01 */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center space-y-1.5 text-center">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-bold text-rose-500">RT 01</span>
                    <PhotoUploadButton id="foto-rt1" onChange={(e) => handleFileRead(e, setKetuaRt01Foto)} />
                  </div>
                  <AvatarDisplay src={ketuaRt01Foto} name={ketuaRt01} fallbackIcon={UserCheck} className="w-10 h-10" />
                  <input
                    type="text"
                    value={ketuaRt01}
                    onChange={(e) => setKetuaRt01(e.target.value)}
                    className="w-full text-[11px] font-semibold border border-slate-300 rounded-lg p-1.5 bg-white text-center outline-none"
                    placeholder="Nama RT 01"
                  />
                </div>

                {/* RT 02 */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center space-y-1.5 text-center">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-bold text-rose-500">RT 02</span>
                    <PhotoUploadButton id="foto-rt2" onChange={(e) => handleFileRead(e, setKetuaRt02Foto)} />
                  </div>
                  <AvatarDisplay src={ketuaRt02Foto} name={ketuaRt02} fallbackIcon={UserCheck} className="w-10 h-10" />
                  <input
                    type="text"
                    value={ketuaRt02}
                    onChange={(e) => setKetuaRt02(e.target.value)}
                    className="w-full text-[11px] font-semibold border border-slate-300 rounded-lg p-1.5 bg-white text-center outline-none"
                    placeholder="Nama RT 02"
                  />
                </div>

                {/* RT 03 */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center space-y-1.5 text-center">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-bold text-rose-500">RT 03</span>
                    <PhotoUploadButton id="foto-rt3" onChange={(e) => handleFileRead(e, setKetuaRt03Foto)} />
                  </div>
                  <AvatarDisplay src={ketuaRt03Foto} name={ketuaRt03} fallbackIcon={UserCheck} className="w-10 h-10" />
                  <input
                    type="text"
                    value={ketuaRt03}
                    onChange={(e) => setKetuaRt03(e.target.value)}
                    className="w-full text-[11px] font-semibold border border-slate-300 rounded-lg p-1.5 bg-white text-center outline-none"
                    placeholder="Nama RT 03"
                  />
                </div>

                {/* RT 04 */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center space-y-1.5 text-center">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-bold text-rose-500">RT 04</span>
                    <PhotoUploadButton id="foto-rt4" onChange={(e) => handleFileRead(e, setKetuaRt04Foto)} />
                  </div>
                  <AvatarDisplay src={ketuaRt04Foto} name={ketuaRt04} fallbackIcon={UserCheck} className="w-10 h-10" />
                  <input
                    type="text"
                    value={ketuaRt04}
                    onChange={(e) => setKetuaRt04(e.target.value)}
                    className="w-full text-[11px] font-semibold border border-slate-300 rounded-lg p-1.5 bg-white text-center outline-none"
                    placeholder="Nama RT 04"
                  />
                </div>

                {/* RT 05 */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex flex-col items-center space-y-1.5 text-center">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-bold text-rose-500">RT 05</span>
                    <PhotoUploadButton id="foto-rt5" onChange={(e) => handleFileRead(e, setKetuaRt05Foto)} />
                  </div>
                  <AvatarDisplay src={ketuaRt05Foto} name={ketuaRt05} fallbackIcon={UserCheck} className="w-10 h-10" />
                  <input
                    type="text"
                    value={ketuaRt05}
                    onChange={(e) => setKetuaRt05(e.target.value)}
                    className="w-full text-[11px] font-semibold border border-slate-300 rounded-lg p-1.5 bg-white text-center outline-none"
                    placeholder="Nama RT 05"
                  />
                </div>

              </div>
            </div>

            {/* Kader Section inputs (1 column) */}
            <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
              <h4 className="font-bold text-xs text-rose-500 uppercase tracking-wider">Kader Kesehatan & Posyandu</h4>
              
              <div className="bg-white p-3 rounded-xl border border-slate-150 flex flex-col space-y-2.5">
                <div className="flex items-center gap-3">
                  <AvatarDisplay src={ketuaKaderFoto} name={ketuaKader} fallbackIcon={UserCheck} className="w-10 h-10" />
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-600">Ketua Kader</label>
                    <PhotoUploadButton id="foto-kader" onChange={(e) => handleFileRead(e, setKetuaKaderFoto)} />
                  </div>
                </div>
                <input
                  type="text"
                  value={ketuaKader}
                  onChange={(e) => setKetuaKader(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-300 rounded-lg p-2 bg-white outline-none"
                  placeholder="Nama Ketua Kader"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-605 mb-1 text-slate-600">Tambah Anggota Kader</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={anggotaInput}
                    onChange={(e) => setAnggotaInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddAnggota();
                      }
                    }}
                    placeholder="Nama anggota baru..."
                    className="flex-1 text-xs border border-slate-300 rounded-lg p-2 bg-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddAnggota}
                    className="bg-slate-700 hover:bg-slate-800 text-white rounded-lg px-3 py-2 text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Anggota Terdaftar</span>
                <div className="max-h-[140px] overflow-y-auto space-y-1.5 bg-white p-2.5 rounded-xl border border-slate-150">
                  {anggotaKader.length > 0 ? (
                    anggotaKader.map((angName, i) => (
                      <div key={i} className="bg-slate-50 px-2 py-1.5 rounded-lg border border-slate-205 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 truncate max-w-[140px]">{angName}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAnggota(i)}
                          className="text-rose-500 hover:text-rose-700 p-0.5 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400 italic block text-center py-2">Belum ada anggota dimasukkan.</span>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-50 rounded-lg transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow-xs cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      )}

    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Warga, 
  RW, 
  Iuran, 
  TransaksiIuran, 
  Pengajuan, 
  Laporan, 
  JadwalRonda, 
  KegiatanRutin, 
  MutasiLog,
  ProfilRW
} from './types';
import { 
  DusunDatastore, 
  defaultUsers, 
  defaultRWs, 
  defaultWarga, 
  defaultIuran, 
  defaultTransaksi, 
  defaultPengajuan, 
  defaultLaporan, 
  defaultMutasi, 
  defaultRonda, 
  defaultKegiatan,
  defaultProfilRW
} from './lib/dataService';
import WargaPage from './components/WargaPage';
import KeuanganPage from './components/KeuanganPage';
import PengajuanPage from './components/PengajuanPage';
import RondaPage from './components/RondaPage';
import LaporanPage from './components/LaporanPage';
import KegiatanPage from './components/KegiatanPage';
import AsistenAIPage from './components/AsistenAIPage';
import ProfilRwPage from './components/ProfilRwPage';

import { 
  Home, 
  Users, 
  Coins, 
  HeartHandshake, 
  ShieldCheck, 
  MessageSquareWarning, 
  CalendarRange, 
  Bot, 
  LogOut, 
  LogIn, 
  Database,
  UsersRound,
  FileCheck,
  TrendingUp,
  Activity,
  FileText,
  PieChart,
  Heart,
  BarChart3,
  Menu,
  X,
  Shield
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'warga' | 'keuangan' | 'pengajuan' | 'ronda' | 'laporan' | 'kegiatan' | 'ai' | 'profil_rw'>('dashboard');
  
  // Datastore States
  const [users, setUsers] = useState<User[]>([]);
  const [rws, setRWs] = useState<RW[]>([]);
  const [warga, setWarga] = useState<Warga[]>([]);
  const [iuran, setIuran] = useState<Iuran[]>([]);
  const [transaksi, setTransaksi] = useState<TransaksiIuran[]>([]);
  const [pengajuan, setPengajuan] = useState<Pengajuan[]>([]);
  const [laporan, setLaporan] = useState<Laporan[]>([]);
  const [ronda, setRonda] = useState<JadwalRonda[]>([]);
  const [kegiatan, setKegiatan] = useState<KegiatanRutin[]>([]);
  const [mutasi, setMutasi] = useState<MutasiLog[]>([]);
  const [profiles, setProfiles] = useState<ProfilRW[]>([]);

  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(defaultUsers[0]); // Starts logged in as Admin for instant testability
  const [showLoginsModal, setShowLoginsModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [demographicTab, setDemographicTab] = useState<'pendidikan' | 'pekerjaan'>('pendidikan');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const openLoginModal = () => {
    setUsernameInput('');
    setPasswordInput('');
    setLoginError('');
    setShowLoginsModal(true);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!usernameInput.trim() || !passwordInput.trim()) {
      setLoginError('Harap masukan username dan password!');
      return;
    }

    const currentUsersList = users.length ? users : defaultUsers;
    const matchedUser = currentUsersList.find(
      u => u.username.toLowerCase() === usernameInput.trim().toLowerCase()
    );

    if (!matchedUser) {
      setLoginError('Username tidak terdaftar!');
      return;
    }

    const correctPassword = matchedUser.password || matchedUser.username;
    if (passwordInput !== correctPassword) {
      setLoginError('Password yang Anda masukkan salah!');
      return;
    }

    // Success Authentication
    setCurrentUser(matchedUser);
    setShowLoginsModal(false);
    setUsernameInput('');
    setPasswordInput('');
    setLoginError('');
    refreshAllData();
  };

  // Sync / Refresh function
  const refreshAllData = async () => {
    setLoading(true);
    try {
      const u = await DusunDatastore.getAll<User>('users', defaultUsers);
      const r = await DusunDatastore.getAll<RW>('rws', defaultRWs);
      const w = await DusunDatastore.getAll<Warga>('warga', defaultWarga);
      const i = await DusunDatastore.getAll<Iuran>('iuran', defaultIuran);
      const t = await DusunDatastore.getAll<TransaksiIuran>('transaksi', defaultTransaksi);
      const p = await DusunDatastore.getAll<Pengajuan>('pengajuan', defaultPengajuan);
      const lap = await DusunDatastore.getAll<Laporan>('laporan', defaultLaporan);
      const ron = await DusunDatastore.getAll<JadwalRonda>('ronda', defaultRonda);
      const keg = await DusunDatastore.getAll<KegiatanRutin>('kegiatan', defaultKegiatan);
      const mut = await DusunDatastore.getAll<MutasiLog>('mutasi', defaultMutasi);
      const prof = await DusunDatastore.getAll<ProfilRW>('profil_rw', defaultProfilRW);

      setUsers(u);
      setRWs(r);
      setWarga(w);
      setIuran(i);
      setTransaksi(t);
      setPengajuan(p);
      setLaporan(lap);
      setRonda(ron);
      setKegiatan(keg);
      setMutasi(mut);
      setProfiles(prof);
    } catch (e) {
      console.error("Data refresh failed", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  const handleForceSeeding = async () => {
    if (confirm("Reset ulang & populate database Firestore dengan data Dusun Sukamaju standar sekarang?")) {
      const res = await DusunDatastore.forceResetSeed();
      if (res) {
        alert("Firestore Dusun Sukamaju berhasil di-seeding baru!");
        refreshAllData();
      } else {
        alert("Data lokal berhasil disimpan (Firestore offline)");
        refreshAllData();
      }
    }
  };

  const handleSignOut = () => {
    setCurrentUser(null);
  };

  // Filter components contextual to current credential role limits
  const currentRwIdContext = currentUser ? currentUser.rwId : "Semua";

  // Filtered dataset mapping to selected RW scope
  const filteredWargaContext = warga.filter(w => currentRwIdContext === 'Semua' || w.rwId === currentRwIdContext);

  // Dashboard Stats Calculations
  const activeWargaCount = filteredWargaContext.filter(w => w.status === 'Aktif').length;
  
  // Calculate unique KK count
  const uniqueKkCount = Array.from(new Set(
    filteredWargaContext.filter(w => w.kk).map(w => w.kk.trim())
  )).length;

  const totalRegisteredResidents = filteredWargaContext.length;

  // Gender demographics
  const totalMale = filteredWargaContext.filter(w => w.jk === 'L').length;
  const totalFemale = filteredWargaContext.filter(w => w.jk === 'P').length;

  // Status breakdown
  const statusAktif = filteredWargaContext.filter(w => w.status === 'Aktif').length;
  const statusSementara = filteredWargaContext.filter(w => w.status === 'Sementara').length;
  const statusPindah = filteredWargaContext.filter(w => w.status === 'Pindah').length;
  const statusMeninggal = filteredWargaContext.filter(w => w.status === 'Meninggal').length;

  // Pendidikan (Education) distribution mapping
  const pendidikanPopulationMap: Record<string, number> = {};
  filteredWargaContext.forEach(w => {
    const key = w.pendidikan && w.pendidikan.trim() ? w.pendidikan.trim() : 'Tidak / Belum Sekolah';
    pendidikanPopulationMap[key] = (pendidikanPopulationMap[key] || 0) + 1;
  });
  const pendidikanDemographics = Object.entries(pendidikanPopulationMap).sort((a, b) => b[1] - a[1]);

  // Pekerjaan (Occupation) distribution mapping
  const pekerjaanPopulationMap: Record<string, number> = {};
  filteredWargaContext.forEach(w => {
    const key = w.pekerjaan && w.pekerjaan.trim() ? w.pekerjaan.trim() : 'Tidak / Belum Bekerja';
    pekerjaanPopulationMap[key] = (pekerjaanPopulationMap[key] || 0) + 1;
  });
  const pekerjaanDemographics = Object.entries(pekerjaanPopulationMap).sort((a, b) => b[1] - a[1]);

  // RT population registry
  const rtPopulationMap: Record<string, number> = {};
  filteredWargaContext.forEach(w => {
    const rtKey = w.rt ? w.rt.trim() : 'Tanpa RT';
    rtPopulationMap[rtKey] = (rtPopulationMap[rtKey] || 0) + 1;
  });
  const rtDemographics = Object.entries(rtPopulationMap).sort((a, b) => a[0].localeCompare(b[0]));

  const pendingBansosCount = pengajuan.filter(p => p.status === 'Kirim' && (currentRwIdContext === 'Semua' || p.rwId === currentRwIdContext)).length;
  const activeComplaintCount = laporan.filter(l => l.status === 'Diproses' && (currentRwIdContext === 'Semua' || l.rwId === currentRwIdContext)).length;

  return (
    <div id="main-app" className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col">
      {/* Header Bar */}
      <header id="app-header" className="bg-[#1e293b] text-white px-3 sm:px-4 py-3 flex items-center justify-between border-b border-slate-700 shadow-md">
        <div className="flex items-center gap-2">
          {/* Mobile Hamburguer Toggle */}
          <button 
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white transition cursor-pointer"
            title="Buka Menu"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="bg-blue-600 p-1.5 rounded-lg flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold tracking-tight truncate max-w-[130px] xs:max-w-xs sm:max-w-none">Administrasi Dusun Sukamaju</h1>
            <p className="text-[10px] text-slate-300 font-medium">Kabupaten Bogor / RW {currentRwIdContext}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 text-xs">
          {currentUser ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="text-right hidden lg:block">
                <span className="block font-semibold text-slate-100 max-w-[120px] truncate">{currentUser.nama}</span>
                <span className="block text-[10px] text-slate-400 capitalize">{currentUser.role} &bull; {currentUser.rwId}</span>
              </div>
              <button 
                id="btn-switch-account"
                onClick={openLoginModal}
                className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-2.5 py-1.5 rounded transition font-medium text-[10px] sm:text-xs cursor-pointer truncate"
              >
                Ganti Akun
              </button>
              <button
                id="btn-signout"
                onClick={handleSignOut}
                className="bg-rose-600 hover:bg-rose-700 text-white p-1.5 sm:p-2 rounded transition cursor-pointer"
                title="Log Keluar"
              >
                <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
            </div>
          ) : (
            <button
              id="btn-login"
              onClick={openLoginModal}
              className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-lg font-semibold transition text-[10px] sm:text-xs cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" />
              <span>Masuk Sesi</span>
            </button>
          )}

          <button
            id="btn-seeding-db"
            onClick={handleForceSeeding}
            className="flex items-center gap-1 border border-slate-600 hover:border-slate-500 hover:bg-slate-700 text-slate-300 px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg font-semibold text-[10px] sm:text-xs cursor-pointer transition shrink-0"
            title="Populate/Reset Seeding"
          >
            <Database className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Seed DB</span>
          </button>
        </div>
      </header>

      {/* Main Panel */}
      <div id="panel-wrapper" className="flex-1 flex flex-col md:flex-row relative">
        
        {/* Mobile Backdrop Overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs md:hidden z-30 transition-opacity"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside 
          id="sidebar" 
          className={`
            fixed md:static inset-y-0 left-0 z-40 w-64 bg-[#0f172a] text-[#94a3b8] p-4 flex flex-col justify-between shrink-0
            transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 
            transition-transform duration-300 ease-in-out border-r border-slate-800 md:border-r-0
          `}
        >
          <div className="space-y-4">
            {/* Mobile Header Inside Sidebar */}
            <div className="flex md:hidden items-center justify-between border-b border-slate-800 pb-3 mb-1">
              <div className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-blue-500" />
                <span className="text-xs font-bold text-slate-200">Menu Dusun Sukamaju</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1 hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-200 transition"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <nav className="space-y-1">
              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 py-1.5">Menu Utama</span>
              
              <button
                id="tab-dashboard"
                onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Home className="w-4 h-4 shrink-0" />
                Dashboard Data
              </button>

              <button
                id="tab-profil-rw"
                onClick={() => { setActiveTab('profil_rw'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'profil_rw' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Shield className="w-4 h-4 shrink-0" />
                Profil RW / Pengurus
              </button>

              <button
                id="tab-warga"
                onClick={() => { setActiveTab('warga'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'warga' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Users className="w-4 h-4 shrink-0" />
                Data Warga RW
              </button>

              <button
                id="tab-keuangan"
                onClick={() => { setActiveTab('keuangan'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'keuangan' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Coins className="w-4 h-4 shrink-0" />
                Laporan Keuangan
              </button>

              <button
                id="tab-pengajuan"
                onClick={() => { setActiveTab('pengajuan'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'pengajuan' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <HeartHandshake className="w-4 h-4 shrink-0" />
                Usulan Bansos
              </button>

              <button
                id="tab-ronda"
                onClick={() => { setActiveTab('ronda'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'ronda' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Ronda Malam rota
              </button>

              <button
                id="tab-laporan"
                onClick={() => { setActiveTab('laporan'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'laporan' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <MessageSquareWarning className="w-4 h-4 shrink-0" />
                Aduan & Kejadian
              </button>

              <button
                id="tab-kegiatan"
                onClick={() => { setActiveTab('kegiatan'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'kegiatan' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <CalendarRange className="w-4 h-4 shrink-0" />
                Kegiatan Rutin
              </button>

              <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest px-3 py-1.5 pt-4">Bantuan Pintar</span>
              <button
                id="tab-ai"
                onClick={() => { setActiveTab('ai'); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition font-semibold cursor-pointer ${
                  activeTab === 'ai' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Bot className="w-4 h-4 shrink-0" />
                Asisten AI Desa
              </button>
            </nav>
          </div>
          
          <div className="border-t border-slate-800 pt-3">
            <span className="block text-[10px] text-slate-500 font-semibold text-center italic">Datastore: Local / Firestore Synced</span>
          </div>
        </aside>

        {/* Dynamic Display Panel */}
        <main id="content" className="flex-1 p-3 sm:p-6 space-y-6 overflow-x-hidden">
          {loading ? (
            <div id="loader" className="flex flex-col items-center justify-center h-96 space-y-3">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-500 text-sm font-medium">sinkronisasi database Firestore...</p>
            </div>
          ) : (
            <>
              {/* Dashboard overview */}
              {activeTab === 'dashboard' && (
                <div id="dashboard-tab" className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">Ringkasan Dusun Sukamaju</h2>
                    <p className="text-sm text-slate-500">Overview performa kegiatan kependudukan, pengajuan sosial, serta siskamling malam.</p>
                  </div>

                  {/* Summary Indicators */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4 animate-transition">
                      <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                        <UsersRound className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase">Warga Aktif</span>
                        <span className="text-2xl font-bold text-slate-800 block mt-0.5">{activeWargaCount} orang</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4 animate-transition">
                      <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600">
                        <FileText className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase">Jumlah KK (Kartu Keluarga)</span>
                        <span className="text-2xl font-bold text-slate-800 block mt-0.5">{uniqueKkCount} KK</span>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center gap-4 animate-transition">
                      <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
                        <PieChart className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="text-xs text-slate-400 font-bold block uppercase">Total Terdaftar</span>
                        <span className="text-2xl font-bold text-slate-800 block mt-0.5">{totalRegisteredResidents} Jiwa</span>
                      </div>
                    </div>
                  </div>

                  {/* Statistik Data Penduduk */}
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
                    <div className="border-b pb-3 flex items-center justify-between">
                      <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                        <BarChart3 className="w-4.5 h-4.5 text-blue-600" />
                        Statistik & Demografi Data Penduduk (RW {currentRwIdContext})
                      </h3>
                      <span className="text-[10px] bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-bold uppercase">
                        Sensus Terorganisir
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      {/* Gender demographics Card */}
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Rasio Gender</span>
                          <span className="text-xs font-semibold text-slate-700 mt-1 block">Jenis Kelamin Terdata</span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs font-semibold text-slate-600">
                            <span>Laki-Laki</span>
                            <span>{totalMale} ({totalMale + totalFemale > 0 ? Math.round((totalMale / (totalMale + totalFemale)) * 100) : 0}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
                            <div className="bg-blue-500 h-full" style={{ width: `${totalMale + totalFemale > 0 ? (totalMale / (totalMale + totalFemale)) * 100 : 0}%` }} />
                          </div>

                          <div className="flex justify-between text-xs font-semibold text-slate-600 pt-1">
                            <span>Perempuan</span>
                            <span>{totalFemale} ({totalMale + totalFemale > 0 ? Math.round((totalFemale / (totalMale + totalFemale)) * 100) : 0}%)</span>
                          </div>
                          <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden flex">
                            <div className="bg-rose-400 h-full" style={{ width: `${totalMale + totalFemale > 0 ? (totalFemale / (totalMale + totalFemale)) * 100 : 0}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* Status breakdown Card */}
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Status Penduduk</span>
                          <span className="text-xs font-semibold text-slate-700 mt-1 block">Sebaran Keaktifan Sensus</span>
                        </div>
                        <div className="space-y-1.5 text-xs">
                          <div className="flex justify-between items-center bg-white px-2 py-1 rounded border border-slate-100">
                            <span className="font-semibold text-slate-600">Aktif</span>
                            <span className="px-1.5 py-0.5 rounded font-bold bg-emerald-50 text-emerald-700 text-[10px]">{statusAktif}</span>
                          </div>
                          <div className="flex justify-between items-center bg-white px-2 py-1 rounded border border-slate-100">
                            <span className="font-semibold text-slate-600">Sementara</span>
                            <span className="px-1.5 py-0.5 rounded font-bold bg-purple-50 text-purple-700 text-[10px]">{statusSementara}</span>
                          </div>
                          <div className="flex justify-between items-center bg-white px-2 py-1 rounded border border-slate-100">
                            <span className="font-semibold text-slate-600">Pindah</span>
                            <span className="px-1.5 py-0.5 rounded font-bold bg-amber-50 text-amber-700 text-[10px]">{statusPindah}</span>
                          </div>
                          <div className="flex justify-between items-center bg-white px-2 py-1 rounded border border-slate-100">
                            <span className="font-semibold text-slate-600">Meninggal</span>
                            <span className="px-1.5 py-0.5 rounded font-bold bg-slate-100 text-slate-600 text-[10px]">{statusMeninggal}</span>
                          </div>
                        </div>
                      </div>

                      {/* Pendidikan & Pekerjaan Demographics Card */}
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Demografi Sosial</span>
                            <div className="flex bg-slate-200 p-0.5 rounded-md text-[9px] font-bold">
                              <button
                                type="button"
                                onClick={() => setDemographicTab('pendidikan')}
                                className={`px-2 py-0.5 rounded cursor-pointer transition ${
                                  demographicTab === 'pendidikan' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                                }`}
                              >
                                Pendidikan
                              </button>
                              <button
                                type="button"
                                onClick={() => setDemographicTab('pekerjaan')}
                                className={`px-2 py-0.5 rounded cursor-pointer transition ${
                                  demographicTab === 'pekerjaan' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-700'
                                }`}
                              >
                                Pekerjaan
                              </button>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-slate-700 mt-1 block">
                            {demographicTab === 'pendidikan' ? 'Tingkat Pendidikan Terdata' : 'Sebaran Pekerjaan Penduduk'}
                          </span>
                        </div>

                        <div className="space-y-1.5 text-xs max-h-[110px] overflow-y-auto pr-1">
                          {demographicTab === 'pendidikan' ? (
                            pendidikanDemographics.length === 0 ? (
                              <span className="text-slate-400 text-[10px] block py-4 text-center">Data pendidikan kosong</span>
                            ) : (
                              pendidikanDemographics.map(([edu, count]) => {
                                const pct = totalRegisteredResidents > 0 ? (count / totalRegisteredResidents) * 100 : 0;
                                return (
                                  <div key={edu} className="space-y-0.5 animate-transition">
                                    <div className="flex justify-between items-center text-[10px] font-medium text-slate-600">
                                      <span className="truncate max-w-[110px] font-semibold">{edu}</span>
                                      <span className="font-bold text-slate-700">{count} org ({Math.round(pct)}%)</span>
                                    </div>
                                    <div className="w-full bg-white h-1.5 rounded-full overflow-hidden">
                                      <div className="bg-emerald-500 h-full transition-all" style={{ width: `${pct}%` }} />
                                    </div>
                                  </div>
                                );
                              })
                            )
                          ) : (
                            pekerjaanDemographics.length === 0 ? (
                              <span className="text-slate-400 text-[10px] block py-4 text-center">Data pekerjaan kosong</span>
                            ) : (
                              pekerjaanDemographics.map(([job, count]) => {
                                const pct = totalRegisteredResidents > 0 ? (count / totalRegisteredResidents) * 100 : 0;
                                return (
                                  <div key={job} className="space-y-0.5 animate-transition">
                                    <div className="flex justify-between items-center text-[10px] font-medium text-slate-600">
                                      <span className="truncate max-w-[110px] font-semibold">{job}</span>
                                      <span className="font-bold text-slate-700">{count} org ({Math.round(pct)}%)</span>
                                    </div>
                                    <div className="w-full bg-white h-1.5 rounded-full overflow-hidden">
                                      <div className="bg-blue-500 h-full transition-all" style={{ width: `${pct}%` }} />
                                    </div>
                                  </div>
                                );
                              })
                            )
                          )}
                        </div>
                      </div>

                      {/* RT population distribution Card */}
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block">Rukun Tetangga (RT)</span>
                          <span className="text-xs font-semibold text-slate-700 mt-1 block">Populasi Warga per RT</span>
                        </div>
                        <div className="space-y-1 text-xs max-h-[110px] overflow-y-auto pr-1">
                          {rtDemographics.length === 0 ? (
                            <span className="text-slate-400 text-[10px]">Data RT kosong</span>
                          ) : (
                            rtDemographics.map(([rtName, count]) => {
                              const pctOfRw = totalRegisteredResidents > 0 ? (count / totalRegisteredResidents) * 100 : 0;
                              return (
                                <div key={rtName} className="space-y-0.5">
                                  <div className="flex justify-between items-center text-[10px] font-medium text-slate-600">
                                    <span className="font-bold">{rtName}</span>
                                    <span>{count} jiwa ({Math.round(pctOfRw)}%)</span>
                                  </div>
                                  <div className="w-full bg-white h-1 rounded-full overflow-hidden">
                                    <div className="bg-indigo-500 h-full" style={{ width: `${pctOfRw}%` }} />
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Logs and Siskamling summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Mutasi Log */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                      <div className="flex items-center justify-between border-b pb-2">
                        <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-emerald-600" />
                          Log Mutasi Kependudukan Terbaru
                        </h4>
                      </div>
                      <div className="space-y-3">
                        {mutasi.length === 0 ? (
                          <p className="text-slate-400 text-xs text-center p-6">Belum ada catatan mutasi warga terdaftar.</p>
                        ) : (
                          mutasi.sort((a,b) => b.id - a.id).slice(0, 4).map(m => (
                            <div key={m.id} className="text-xs bg-slate-50 p-2.5 rounded border border-slate-100 flex items-start gap-2">
                              <span className="inline-block p-1 bg-blue-100 rounded text-blue-700 font-bold shrink-0">
                                {m.jenis.split(' ')[0]}
                              </span>
                              <div>
                                <p className="font-semibold text-slate-800">{m.namaWarga} - {m.jenis}</p>
                                <p className="text-slate-400 mt-0.5">Petugas: {m.petugasName} &bull; {m.tanggalPeristiwa}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Ronda active view */}
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-3">
                      <h4 className="font-bold text-slate-800 text-sm">Aktifitas Siskamling</h4>
                      <div className="space-y-3">
                        {ronda.slice(0,3).map(r => (
                          <div key={r.id} className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1.5">
                            <div className="flex justify-between font-bold text-slate-700">
                              <span>Jadwal Hari {r.hari}</span>
                              <span className="text-blue-600">{r.rwId}</span>
                            </div>
                            <p className="text-slate-600 font-medium">Sektor Pos Ronda: {r.lokasiSektor}</p>
                            <p className="text-slate-400">Petugas: {r.wargaIds.map(wId => warga.find(w => w.id === wId)?.nama).join(', ')}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* Subpages references */}
              {activeTab === 'warga' && (
                <WargaPage 
                  warga={warga} 
                  rws={rws} 
                  rwIdContext={currentRwIdContext} 
                  onRefresh={refreshAllData} 
                  currentUserNama={currentUser ? currentUser.nama : 'Admin'} 
                  currentUserRole={currentUser ? currentUser.role : 'User'}
                  mutasi={mutasi}
                  profiles={profiles}
                />
              )}

              {activeTab === 'keuangan' && (
                <KeuanganPage 
                  iuran={iuran} 
                  transaksi={transaksi} 
                  warga={warga} 
                  rwIdContext={currentRwIdContext} 
                  profiles={profiles}
                  onRefresh={refreshAllData} 
                />
              )}

              {activeTab === 'pengajuan' && (
                <PengajuanPage 
                  pengajuan={pengajuan} 
                  warga={warga} 
                  rwIdContext={currentRwIdContext} 
                  roleContext={currentUser ? currentUser.role : 'User'} 
                  onRefresh={refreshAllData} 
                />
              )}

              {activeTab === 'ronda' && (
                <RondaPage 
                  ronda={ronda} 
                  warga={warga} 
                  rwIdContext={currentRwIdContext} 
                  onRefresh={refreshAllData} 
                />
              )}

              {activeTab === 'laporan' && (
                <LaporanPage 
                  laporan={laporan} 
                  warga={warga} 
                  rwIdContext={currentRwIdContext} 
                  onRefresh={refreshAllData} 
                />
              )}

              {activeTab === 'kegiatan' && (
                <KegiatanPage 
                  kegiatan={kegiatan} 
                  rwIdContext={currentRwIdContext} 
                  onRefresh={refreshAllData} 
                />
              )}

              {activeTab === 'profil_rw' && (
                <ProfilRwPage
                  profiles={profiles}
                  rwIdContext={currentRwIdContext}
                  currentUserRole={currentUser?.role || 'User'}
                  onRefresh={refreshAllData}
                />
              )}

              {activeTab === 'ai' && (
                <AsistenAIPage 
                  warga={warga} 
                  iuran={iuran} 
                  transaksi={transaksi} 
                  pengajuan={pengajuan} 
                  laporan={laporan} 
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Account Switch Modal with real username/password inputs */}
      {showLoginsModal && (
        <div id="accounts-modal" className="fixed inset-0 bg-[#0f172a]/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-5 border border-slate-200">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-800">Sesi Masuk Admin / RW</h3>
              <p className="text-xs text-slate-500 mt-1">Silakan masukkan username dan password akun pengurus Dusun Sukamaju.</p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {loginError && (
                <div className="p-3 bg-rose-50 border border-rose-150 text-rose-700 rounded-lg text-xs font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-600"></span>
                  {loginError}
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Username *</label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Masukkan username (contoh: admin)"
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 bg-white animate-transition"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">Password *</label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full text-sm border border-slate-300 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-blue-500 bg-white animate-transition"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setShowLoginsModal(false)}
                  className="w-1/3 bg-slate-50 border border-slate-300 hover:bg-slate-100 text-slate-700 py-2.5 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-2/3 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg transition flex items-center justify-center gap-1"
                >
                  Masuk Sesi
                </button>
              </div>
            </form>

            <div className="border-t border-slate-150 pt-3">
              <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">Akun Uji Coba Cepat (Klik untuk isi otomatis):</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(users.length ? users : defaultUsers).map((u) => {
                  const psw = u.password || u.username;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setUsernameInput(u.username);
                        setPasswordInput(psw);
                        setLoginError('');
                      }}
                      className="text-left p-2 rounded-lg border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition cursor-pointer"
                    >
                      <span className="block text-xs font-bold text-slate-700 truncate">{u.nama.split(' ')[0]} ({u.rwId})</span>
                      <span className="block text-[9px] text-slate-400">user: <b>{u.username}</b> &bull; pass: <b>{psw}</b></span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Small village footer */}
      <footer id="app-footer" className="bg-slate-900 border-t border-slate-800 text-slate-400 text-center py-3 text-[10px] space-y-1">
        <p>&copy; 2026 Pemerintah Dusun Sukamaju. Didukung oleh teknologi Database Firestore Terdesentralisasi.</p>
      </footer>
    </div>
  );
}

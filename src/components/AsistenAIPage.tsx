import React, { useState } from 'react';
import { Warga, Iuran, TransaksiIuran, Pengajuan, Laporan } from '../types';
import { MessageSquareCode, Sparkles, Send, ArrowRight } from 'lucide-react';

interface AsistenAIPageProps {
  warga: Warga[];
  iuran: Iuran[];
  transaksi: TransaksiIuran[];
  pengajuan: Pengajuan[];
  laporan: Laporan[];
}

export default function AsistenAIPage({ warga, iuran, transaksi, pengajuan, laporan }: AsistenAIPageProps) {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; data?: any }>>([
    { 
      sender: 'bot', 
      text: "Halo! Saya adalah Asisten AI Administrasi Dusun Sukamaju. Anda dapat menanyakan ringkasan data warga, siskamling, status iuran kas, usulan bansos, atau menanyakan info regulasi administrasi. Ada yang bisa saya bantu hari ini?" 
    }
  ]);
  const [input, setInput] = useState('');

  const suggestedQuestions = [
    "Berapa jumlah kelayakan usulan bansos?",
    "Bagaimana rekap kas keuangan warga?",
    "Siapa saja warga di RW 01?",
    "Syarat pengajuan Rutilahu dusun?"
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMessage = text;
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setInput('');

    setTimeout(() => {
      const response = processQuery(userMessage);
      setMessages(prev => [...prev, { sender: 'bot', text: response.answer, data: response.data }]);
    }, 450);
  };

  const processQuery = (queryText: string): { answer: string; data?: any } => {
    const q = queryText.toLowerCase();

    // 1. Demographics count
    if (q.includes('jumlah warga') || q.includes('berapa warga') || q.includes('siapa saja warga')) {
      const active = warga.filter(w => w.status === 'Aktif').length;
      const sementara = warga.filter(w => w.status === 'Sementara').length;
      const jkl = warga.filter(w => w.jk === 'L').length;
      const jkp = warga.filter(w => w.jk === 'P').length;

      if (q.includes('rw 01')) {
        const list = warga.filter(w => w.rwId === 'RW 01');
        return {
          answer: `Berikut adalah rincian data kependudukan untuk **RW 01**:\n\n` +
                  `- Total Warga terdaftar: **${list.length} orang**\n` +
                  `- Warga Laki-laki: **${list.filter(w => w.jk === 'L').length} orang**\n` +
                  `- Warga Perempuan: **${list.filter(w => w.jk === 'P').length} orang**\n` +
                  `- Status Aktif: **${list.filter(w => w.status === 'Aktif').length} orang**`,
          data: list.map(v => ({ Nama: v.nama, Hubungan: v.hubungan, Status: v.status }))
        };
      }

      return {
        answer: `Berdasarkan database kependudukan terkini Dusun Sukamaju:\n\n` +
                `- Total Warga Terdaftar: **${warga.length} orang**\n` +
                `- Penduduk Tetap (Aktif): **${active} orang**\n` +
                `- Penduduk Sementara (Pendatang): **${sementara} orang**\n` +
                `- Jenis Kelamin: **${jkl} Laki-laki** dan **${jkp} Perempuan**.`
      };
    }

    // 2. Financial Overview
    if (q.includes('kas') || q.includes('keuangan') || q.includes('iuran') || q.includes('rekap kas')) {
      const totalMasuk = transaksi.filter(t => t.jenis === 'Masuk').reduce((acc, c) => acc + c.jumlah, 0);
      const totalKeluar = transaksi.filter(t => t.jenis === 'Keluar').reduce((acc, c) => acc + c.jumlah, 0);
      const saldo = totalMasuk - totalKeluar;
      const lunasCount = iuran.filter(i => i.statusBayar === 'Lunas').length;
      const sisaTagihanCount = iuran.filter(i => i.statusBayar !== 'Lunas').length;

      return {
        answer: `Berikut adalah ringkasan keuangan Buku Kas & Iuran Dusun Sukamaju:\n\n` +
                `- **Total Dana Masuk**: Rp ${totalMasuk.toLocaleString('id-ID')}\n` +
                `- **Total Pengeluaran**: Rp ${totalKeluar.toLocaleString('id-ID')}\n` +
                `- **Saldo Kas Terkini**: **Rp ${saldo.toLocaleString('id-ID')}**\n` +
                `- Status Pembayaran Bulan Ini: **${lunasCount} Lunas** dan **${sisaTagihanCount} warga masih memiliki tunggakan/belum bayar**.`
      };
    }

    // 3. Assist / Bansos
    if (q.includes('bansos') || q.includes('bantuan') || q.includes('rutilahu') || q.includes('usulan')) {
      const total = pengajuan.length;
      const disetujui = pengajuan.filter(p => p.status === 'Setuju').length;
      const verif = pengajuan.filter(p => p.status === 'Verifikasi').length;

      if (q.includes('syarat') || q.includes('cara')) {
        return {
          answer: `**Regulasi & Syarat Pengajuan Bantuan Sosial / Rutilahu Dusun Sukamaju**:\n\n` +
                  `1. **Kriteria Kelayakan**: Tergolong keluarga pra-sejahtera (pemasukan tidak menentu, kondisi atap/bakar kayu bocor untuk Rutilahu).\n` +
                  `2. **Berkas yang Diperlukan**:\n` +
                  `   - Fotokopi Kartu Keluarga (KK)\n` +
                  `   - Fotokopi KTP / Surat Keterangan Domisili\n` +
                  `   - Surat Keterangan Tidak Mampu (SKTM) dari Kantor Desa.\n` +
                  `3. **Prosedur Pengajuan**: Ajukan usulan melalui Aplikasi Administrasi ini (masuk ke menu Usulan Bansos), selanjutnya Ketua RW akan memverifikasi di lapangan sebelum dikoordinasikan ke Kepala Dusun.`
        };
      }

      return {
        answer: `Ditemukan **${total} usulan bantuan sosial/pembangunan** di dalam database:\n\n` +
                `- Usulan Disetujui (ACC): **${disetujui} usulan**\n` +
                `- Sedang Proses Verifikasi: **${verif} usulan**\n` +
                `- Silakan buka menu **Usulan Bansos** untuk tinjauan berkas lengkap kependudukan.`
      };
    }

    // 4. Default fallback smart answer
    return {
      answer: `Maaf, saya tidak mengerti maksud pertanyaan Anda secara penuh.\n\n` +
              `Tapi sebagai asisten desa, Anda dapat menanyakan tentang:\n` +
              `- "Berapa jumlah warga RW 01?"\n` +
              `- "Bagaimana rekap kas keuangan warga?"\n` +
              `- "Syarat pengajuan Rutilahu?"`
    };
  };

  return (
    <div id="ai-assistant-container" className="bg-slate-50 border border-slate-200 rounded-xl p-5 shadow-xs space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
          <MessageSquareCode className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-1.5">
            Asisten AI "Smart Dusun"
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          </h3>
          <p className="text-xs text-slate-500">Kanal dialog pintar bantuan administrasi desa & analisis demografis realtime.</p>
        </div>
      </div>

      {/* Messages log */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 h-96 overflow-y-auto space-y-4">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${
              m.sender === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none shadow-xs' 
                : 'bg-slate-100 text-slate-800 rounded-bl-none border border-slate-200'
            }`}>
              <p className="whitespace-pre-line">{m.text}</p>
              
              {m.data && (
                <div className="mt-3 overflow-x-auto bg-white border border-slate-200 rounded-lg p-2 text-slate-700 text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase font-bold text-slate-500">
                        {Object.keys(m.data[0] || {}).map(k => <th key={k} className="p-1">{k}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {m.data.map((row: any, i: number) => (
                        <tr key={i} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50">
                          {Object.values(row).map((v: any, j: number) => <td key={j} className="p-1">{String(v)}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Suggested prompts list */}
      <div className="flex flex-wrap gap-1.5 justify-center py-1">
        {suggestedQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => handleSend(q)}
            className="bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 text-xs px-3 py-1.5 rounded-full transition cursor-pointer"
          >
            {q}
            <ArrowRight className="w-3 h-3 inline ml-1 align-middle" />
          </button>
        ))}
      </div>

      {/* Chat input box */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          placeholder="Tanyakan hal administrasi desa..."
          className="flex-1 border border-slate-300 rounded-xl p-2.5 text-sm bg-white outline-none focus:ring-1 focus:ring-blue-500"
        />
        <button
          onClick={() => handleSend(input)}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2.5 flex items-center justify-center transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

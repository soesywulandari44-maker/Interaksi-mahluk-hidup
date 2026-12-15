import React from 'react';
import { BookOpen, CheckSquare, Code2, Download, X } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';
import { downloadStandaloneHtmlFile } from '../utils/standaloneHtmlExporter';
import { soundEngine } from '../utils/sound';

interface TeacherGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const TeacherGuideModal: React.FC<TeacherGuideModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-modal-title"
    >
      <div className="bg-white border border-emerald-200 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-xl space-y-5">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="text-xs font-semibold text-emerald-700">
              {GAME_CONFIG.schoolName} · Panduan Guru IPA
            </div>
            <h2 id="teacher-modal-title" className="text-xl font-extrabold text-slate-900 mt-0.5">
              Panduan Pengelolaan, Ekspor HTML Mandiri & Checklist Kualitas
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan guru"
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Download Standalone HTML */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-emerald-950 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-emerald-700" />
              <span>Ekspor Versi 1 File HTML Mandiri (.html)</span>
            </div>
            <p className="text-xs text-emerald-900/80 mt-1">
              Unduh satu file .html lengkap (HTML + CSS + JS inline) untuk dibagikan langsung ke siswa via Google Classroom atau WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              downloadStandaloneHtmlFile();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl font-bold text-xs text-white bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Unduh File .html</span>
          </button>
        </div>

        {/* Short Teacher Guide */}
        <div className="space-y-3 text-sm text-slate-700">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-sky-600" />
            <span>Panduan Singkat Guru</span>
          </h3>
          <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm leading-relaxed">
            <li>
              <strong>Mengganti Soal & Pengaturan:</strong> Buka objek <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs">GAME_CONFIG</code> (di file <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs">src/config/gameConfig.ts</code> atau bagian atas file <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-xs">.html</code> hasil unduhan). Guru dapat langsung mengedit <code className="bg-slate-100 px-1 rounded">passThresholdPercent</code>, <code className="bg-slate-100 px-1 rounded">livesPerLevel</code>, pertanyaan, kunci jawaban, dan pembahasan.
            </li>
            <li>
              <strong>Menjalankan di Kelas:</strong> Klik <em>Mulai Petualangan</em> agar musik latar ceria berputar otomatis dan menyimpankan progres siswa di perangkat masing-masing (tersedia tab Eksplorasi Simulasi 3D bebas sebelum atau sesudah kuis).
            </li>
            <li>
              <strong>Mengumpulkan Hasil Siswa:</strong> Setelah menuntaskan Level 5, minta siswa mengklik tombol <strong>Unduh Laporan PDF</strong> (<code className="bg-slate-100 px-1 rounded">Hasil_Interaksi_Makhluk_Hidup_NamaSiswa.pdf</code>) lalu mengumpulkannya ke LMS/Google Classroom.
            </li>
          </ol>
        </div>

        {/* Quality Checklist */}
        <div className="space-y-2 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-emerald-600" />
            <span>Checklist Kualitas Pembelajaran</span>
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-700">
            <li>[x] Setiap soal (30 tantangan di 5 level) memiliki 1 jawaban benar yang terverifikasi & pembahasan ilmiah.</li>
            <li>[x] Tingkat kesulitan naik bertahap (Mengingat/Memahami → Menganalisis/Mengevaluasi); ambang lulus 60%.</li>
            <li>[x] Aturan poin, nyawa (3 hati per level), pengali streak (x2/x3), dan kunci jawaban pasca-kirim mencegah klik asal.</li>
            <li>[x] Seluruh 5 jenis mekanik interaktif + slider simulasi 3D Kebun Raya Bogor mendukung tujuan pembelajaran.</li>
            <li>[x] Nyaman di layar HP kecil, tombol ≥44px, mendukung keyboard, serta menghormati prefers-reduced-motion.</li>
            <li>[x] Laporan PDF mencakup identitas, skor, lencana, ringkasan per level, saran konsep, & daftar salah + pembahasan.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

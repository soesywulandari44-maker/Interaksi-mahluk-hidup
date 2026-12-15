import React from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  RefreshCw,
  Star,
  Trophy,
  AlertCircle,
} from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';
import type { GameState, LeaderboardEntry } from '../types/gameState';
import { BadgeIcon } from './GameVisuals';
import { downloadStudentPdfReport } from '../utils/pdfReport';
import { soundEngine } from '../utils/sound';

interface FinalReportViewProps {
  state: GameState;
  leaderboard: LeaderboardEntry[];
  onRestartAll: () => void;
  onPlayLevel: (levelIdx: number) => void;
}

export const FinalReportView: React.FC<FinalReportViewProps> = ({
  state,
  leaderboard,
  onRestartAll,
  onPlayLevel,
}) => {
  // Compute accuracy per concept
  const conceptMap: Record<string, { correct: number; total: number }> = {};
  state.history.forEach((h) => {
    if (!conceptMap[h.concept]) conceptMap[h.concept] = { correct: 0, total: 0 };
    conceptMap[h.concept].total += 1;
    if (h.isCorrect) conceptMap[h.concept].correct += 1;
  });

  const conceptEntries = Object.entries(conceptMap);
  const weakConcepts = conceptEntries
    .filter(([, v]) => v.total > 0 && v.correct / v.total < 0.7)
    .map(([k]) => k);

  const totalStars = Object.values(state.levelResults).reduce((acc, r) => acc + (r.stars || 0), 0);

  return (
    <div className="space-y-6">
      {/* Summary Header Card */}
      <div className="bg-white border border-emerald-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="text-xs font-semibold text-emerald-700 mb-1">
              {GAME_CONFIG.schoolName} · Laporan Akhir Ekspedisi Biologi
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Selamat, {state.studentName}!
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Kelas {state.studentClass} · Dipandu oleh {GAME_CONFIG.biologistName}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                downloadStudentPdfReport(state);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 transition-all cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Laporan PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onRestartAll();
              }}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[46px] rounded-xl font-semibold text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Mulai Ulang</span>
            </button>
          </div>
        </div>

        {/* Key Score Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5">
            <div className="text-xs text-emerald-800 font-medium">Total Skor</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-emerald-950 mt-0.5">
              {state.score}
            </div>
          </div>

          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5">
            <div className="text-xs text-amber-800 font-medium">Total Bintang</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-amber-950 mt-0.5">
              {totalStars} / {GAME_CONFIG.levels.length * 3}
            </div>
          </div>

          <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-3.5">
            <div className="text-xs text-sky-800 font-medium">Streak Terbaik</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-sky-950 mt-0.5">
              {state.maxStreak}x
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="text-xs text-slate-600 font-medium">Lencana Diraih</div>
            <div className="font-mono-tabular text-2xl font-extrabold text-slate-900 mt-0.5">
              {state.badges.length} / {GAME_CONFIG.badges.length}
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Breakdown: Level Stars & Concept Mastery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Level Stars */}
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500" />
            <span>Peringkat Bintang Per Level</span>
          </h3>
          <div className="space-y-2.5">
            {GAME_CONFIG.levels.map((lvl, idx) => {
              const res = state.levelResults[lvl.id];
              const stars = res?.stars || 0;
              return (
                <div
                  key={lvl.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      Level {lvl.id}: {lvl.title}
                    </div>
                    <div className="text-xs text-slate-500 font-mono-tabular">
                      {res ? `${res.correctCount}/${res.totalCount} Benar` : 'Belum dikerjakan'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-0.5" aria-label={`${stars} dari 3 bintang`}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            n <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayLevel(idx)}
                      className="text-xs font-semibold text-emerald-700 hover:underline px-2 py-1 cursor-pointer"
                    >
                      Ulangi
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Concept Mastery & Remedial */}
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Penguasaan Konsep IPA</span>
          </h3>

          <div className="space-y-2.5">
            {conceptEntries.map(([concept, stat]) => {
              const pct = Math.round((stat.correct / stat.total) * 100);
              return (
                <div key={concept} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{concept}</span>
                    <span className="font-mono-tabular text-slate-900">
                      {stat.correct}/{stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 70 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`rounded-xl border p-3.5 text-sm ${
              weakConcepts.length > 0
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-emerald-50 border-emerald-200 text-emerald-950'
            }`}
          >
            <div className="font-bold flex items-center gap-1.5 mb-1">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Konsep yang Perlu Diulang:</span>
            </div>
            <p className="text-xs leading-relaxed">
              {weakConcepts.length > 0
                ? `Ayo pelajari kembali bagian: ${weakConcepts.join(', ')}. Kamu bisa mengulang level terkait untuk menaikkan bintangmu!`
                : 'Semua konsep sudah kamu kuasai dengan baik! Pertahankan semangat belajarmu untuk menjaga lingkungan.'}
            </p>
          </div>
        </div>
      </div>

      {/* Badges & Top 5 Local Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-emerald-600" />
            <span>Koleksi Lencana Ekspedisi</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {GAME_CONFIG.badges.map((b) => {
              const unlocked = state.badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-3 rounded-xl border flex items-start gap-3 ${
                    unlocked
                      ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                      : 'bg-slate-50 border-slate-200 text-slate-400 opacity-70'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    <BadgeIcon icon={b.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{b.name}</div>
                    <div className="text-[11px] leading-snug mt-0.5">{b.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top 5 Local Leaderboard */}
        <div className="bg-white border border-emerald-200/80 rounded-2xl p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Papan Skor Tertinggi Perangkat (Top 5)</span>
          </h3>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada skor tersimpan di perangkat ini.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {leaderboard.map((entry, idx) => (
                <div key={`${entry.studentName}-${idx}`} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {entry.studentName}
                      </div>
                      <div className="text-xs text-slate-500">
                        Kelas {entry.studentClass} · {new Date(entry.dateIso).toLocaleDateString('id-ID')}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-tabular text-sm font-extrabold text-emerald-700">
                      {entry.score} pts
                    </div>
                    <div className="font-mono-tabular text-[11px] text-amber-600">
                      {entry.starsTotal} Bintang
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

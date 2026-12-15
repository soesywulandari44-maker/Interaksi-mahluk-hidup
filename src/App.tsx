import React, { useEffect, useState } from 'react';
import {
  Award,
  Flame,
  Heart,
  Lock,
  Play,
  RefreshCw,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  CheckCircle2,
  Compass,
} from 'lucide-react';
import { GAME_CONFIG, type ChallengeItem } from './config/gameConfig';
import type { AnswerRecord, GameState, LeaderboardEntry } from './types/gameState';
import { soundEngine } from './utils/sound';
import { KebunRayaDiorama, type SimParams } from './components/KebunRayaDiorama';
import { BiologistMascot } from './components/BiologistMascot';
import { ChallengeCard, type ChallengeSubmission } from './components/ChallengeCard';
import { FinalReportView } from './components/FinalReportView';
import { TeacherGuideModal } from './components/TeacherGuideModal';
import { BadgeIcon, ConfettiBurst } from './components/GameVisuals';

const STORAGE_KEY = 'krb_ipa7_smpn10_state_v1';
const LEADERBOARD_KEY = 'krb_ipa7_smpn10_top5_v1';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const INITIAL_STATE: GameState = {
  studentName: '',
  studentClass: '7A',
  started: false,
  currentLevelIndex: 0,
  unlockedLevelIndex: 0,
  score: 0,
  streak: 0,
  maxStreak: 0,
  badges: [],
  levelResults: {},
  history: [],
  finishedAllLevels: false,
};

type ActiveTab = 'adventure' | 'sandbox' | 'leaderboard';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as GameState;
        if (parsed && typeof parsed.score === 'number') return parsed;
      }
    } catch {
      // Ignore storage read errors
    }
    return INITIAL_STATE;
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      if (raw) return JSON.parse(raw) as LeaderboardEntry[];
    } catch {
      // Ignore storage read errors
    }
    return [];
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('adventure');
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [confirmRestartOpen, setConfirmRestartOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);

  // Onboarding inputs
  const [nameInput, setNameInput] = useState(gameState.studentName || '');
  const [classInput, setClassInput] = useState(gameState.studentClass || '7A');
  const [nameError, setNameError] = useState('');

  // Current level session state (ephemeral per run, shuffled every play)
  const [levelQuestions, setLevelQuestions] = useState<ChallengeItem[]>(() =>
    shuffleArray(GAME_CONFIG.levels[gameState.currentLevelIndex]?.challenges || [])
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [lives, setLives] = useState(GAME_CONFIG.livesPerLevel);
  const [levelCorrectCount, setLevelCorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(() => Date.now());
  const [submitted, setSubmitted] = useState<ChallengeSubmission | null>(null);
  const [levelOutcome, setLevelOutcome] = useState<'playing' | 'passed' | 'failed'>('playing');

  // Visual celebrations
  const [showConfetti, setShowConfetti] = useState(false);
  const [badgeToast, setBadgeToast] = useState<string | null>(null);

  // Free Sandbox 3D Simulation state
  const [sandboxParams, setSandboxParams] = useState<SimParams>({
    sunlight: 85,
    canopy: 75,
    pollution: 15,
    herbivore: 45,
  });

  // Autosave to localStorage (try/catch)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    } catch {
      // Ignore storage quota errors
    }
  }, [gameState]);

  // Resume music if student already started and clicks anywhere
  useEffect(() => {
    if (gameState.started && !gameState.finishedAllLevels) {
      soundEngine.initBgm();
    }
  }, [gameState.started, gameState.finishedAllLevels]);

  const currentLevel = GAME_CONFIG.levels[gameState.currentLevelIndex] || GAME_CONFIG.levels[0];
  const currentQuestion = levelQuestions[questionIndex];

  const streakMultiplier = gameState.streak >= 5 ? 3 : gameState.streak >= 3 ? 2 : 1;

  const triggerBadgeToast = (badgeId: string) => {
    const found = GAME_CONFIG.badges.find((b) => b.id === badgeId);
    if (!found) return;
    soundEngine.playBadge();
    setBadgeToast(found.name);
    setTimeout(() => setBadgeToast(null), 3800);
  };

  const updateLeaderboard = (nextState: GameState) => {
    const starsTotal = Object.values(nextState.levelResults).reduce(
      (acc, r) => acc + (r.stars || 0),
      0
    );
    const entry: LeaderboardEntry = {
      studentName: nextState.studentName || 'Siswa',
      studentClass: nextState.studentClass || '7',
      score: nextState.score,
      starsTotal,
      dateIso: new Date().toISOString(),
    };

    setLeaderboard((prev) => {
      // Update existing student entry if higher score, or append
      const filtered = prev.filter(
        (e) =>
          !(
            e.studentName.toLowerCase() === entry.studentName.toLowerCase() &&
            e.studentClass.toLowerCase() === entry.studentClass.toLowerCase()
          ) || e.score > entry.score
      );
      const alreadyBetter = prev.some(
        (e) =>
          e.studentName.toLowerCase() === entry.studentName.toLowerCase() &&
          e.studentClass.toLowerCase() === entry.studentClass.toLowerCase() &&
          e.score >= entry.score
      );
      const merged = alreadyBetter ? prev : [...filtered, entry];
      const top5 = merged.sort((a, b) => b.score - a.score).slice(0, 5);
      try {
        localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top5));
      } catch {
        // Ignore
      }
      return top5;
    });
  };

  const startLevelSession = (lvlIdx: number) => {
    const lvl = GAME_CONFIG.levels[lvlIdx];
    setLevelQuestions(shuffleArray(lvl.challenges));
    setQuestionIndex(0);
    setLives(GAME_CONFIG.livesPerLevel);
    setLevelCorrectCount(0);
    setHintsUsed(0);
    setQuestionStartTime(Date.now());
    setSubmitted(null);
    setLevelOutcome('playing');
    setGameState((prev) => ({
      ...prev,
      currentLevelIndex: lvlIdx,
      finishedAllLevels: false,
    }));
  };

  const handleStartAdventure = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Mohon tuliskan nama lengkapmu sebelum memulai ekspedisi.');
      return;
    }
    setNameError('');
    soundEngine.playClick();
    soundEngine.startBgm();
    setGameState((prev) => ({
      ...prev,
      studentName: trimmed,
      studentClass: classInput.trim() || '7A',
      started: true,
    }));
    startLevelSession(gameState.started ? gameState.currentLevelIndex : 0);
  };

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    soundEngine.toggleAllMute(nextMuted);
  };

  const handleSubmitChallenge = (result: ChallengeSubmission) => {
    if (!currentQuestion || submitted) return;
    setSubmitted(result);

    const elapsedSec = (Date.now() - questionStartTime) / 1000;
    let pointsEarned = 0;

    if (result.isCorrect) {
      soundEngine.playCorrect();
      const rawSpeedBonus =
        elapsedSec <= GAME_CONFIG.speedBonusWindowSec
          ? Math.max(
              1,
              Math.round(
                GAME_CONFIG.maxSpeedBonus *
                  (1 - elapsedSec / (GAME_CONFIG.speedBonusWindowSec + 4))
              )
            )
          : 0;
      const adjustedBonus = Math.max(0, rawSpeedBonus - hintsUsed * GAME_CONFIG.hintPenalty);
      const nextStreak = gameState.streak + 1;
      const nextMult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 1;
      pointsEarned = (GAME_CONFIG.basePoints + adjustedBonus) * nextMult;

      setLevelCorrectCount((c) => c + 1);

      const newBadges = [...gameState.badges];
      if (nextStreak >= 5 && !newBadges.includes('streak5')) {
        newBadges.push('streak5');
        triggerBadgeToast('streak5');
      }

      const record: AnswerRecord = {
        questionId: currentQuestion.id,
        levelId: currentLevel.id,
        concept: currentQuestion.concept,
        prompt: currentQuestion.prompt,
        studentAnswer: result.studentAnswerLabel,
        correctAnswer: result.correctAnswerLabel,
        explanation: currentQuestion.explanation,
        isCorrect: true,
        pointsEarned,
        hintsUsed,
      };

      setGameState((prev) => ({
        ...prev,
        score: prev.score + pointsEarned,
        streak: nextStreak,
        maxStreak: Math.max(prev.maxStreak, nextStreak),
        badges: newBadges,
        history: [...prev.history.filter((h) => h.questionId !== currentQuestion.id), record],
      }));
    } else {
      soundEngine.playWrong();
      setLives((l) => Math.max(0, l - 1));

      const record: AnswerRecord = {
        questionId: currentQuestion.id,
        levelId: currentLevel.id,
        concept: currentQuestion.concept,
        prompt: currentQuestion.prompt,
        studentAnswer: result.studentAnswerLabel,
        correctAnswer: result.correctAnswerLabel,
        explanation: currentQuestion.explanation,
        isCorrect: false,
        pointsEarned: 0,
        hintsUsed,
      };

      setGameState((prev) => ({
        ...prev,
        streak: 0,
        history: [...prev.history.filter((h) => h.questionId !== currentQuestion.id), record],
      }));
    }
  };

  const handleNextChallenge = () => {
    // Check if lives ran out
    if (lives <= 0) {
      setLevelOutcome('failed');
      return;
    }

    if (questionIndex + 1 < levelQuestions.length) {
      setQuestionIndex((i) => i + 1);
      setHintsUsed(0);
      setSubmitted(null);
      setQuestionStartTime(Date.now());
      return;
    }

    // End of level reached -> evaluate pass threshold
    const total = levelQuestions.length;
    const pct = (levelCorrectCount / total) * 100;

    if (pct >= GAME_CONFIG.passThresholdPercent) {
      const stars =
        levelCorrectCount === total && lives === GAME_CONFIG.livesPerLevel
          ? 3
          : pct >= 80
          ? 2
          : 1;

      soundEngine.playLevelUp();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2200);

      setGameState((prev) => {
        const nextBadges = [...prev.badges];
        if (currentLevel.id === 1 && !nextBadges.includes('pemula')) {
          nextBadges.push('pemula');
          triggerBadgeToast('pemula');
        }
        if (stars === 3 && !nextBadges.includes('tanpa_salah')) {
          nextBadges.push('tanpa_salah');
          triggerBadgeToast('tanpa_salah');
        }
        if (currentLevel.id === 4 && !nextBadges.includes('penjaga_sungai')) {
          nextBadges.push('penjaga_sungai');
          triggerBadgeToast('penjaga_sungai');
        }
        const isFinalLevel = prev.currentLevelIndex === GAME_CONFIG.levels.length - 1;
        if (isFinalLevel && !nextBadges.includes('master_bogor')) {
          nextBadges.push('master_bogor');
          triggerBadgeToast('master_bogor');
        }

        const prevRes = prev.levelResults[currentLevel.id];
        const nextState: GameState = {
          ...prev,
          unlockedLevelIndex: Math.min(
            GAME_CONFIG.levels.length - 1,
            Math.max(prev.unlockedLevelIndex, prev.currentLevelIndex + 1)
          ),
          badges: nextBadges,
          levelResults: {
            ...prev.levelResults,
            [currentLevel.id]: {
              completed: true,
              stars: Math.max(prevRes?.stars || 0, stars),
              bestScore: prev.score,
              correctCount: levelCorrectCount,
              totalCount: total,
            },
          },
        };
        updateLeaderboard(nextState);
        return nextState;
      });

      setLevelOutcome('passed');
    } else {
      setLevelOutcome('failed');
    }
  };

  const handleConfirmRestartAll = () => {
    soundEngine.playClick();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setConfirmRestartOpen(false);
    setGameState(INITIAL_STATE);
    setNameInput('');
    setClassInput('7A');
    setActiveTab('adventure');
    setLevelOutcome('playing');
  };

  const mascotFeedbackMessage = (() => {
    if (!submitted) {
      return `${currentLevel.mascotGreeting} (Fokus konsep: ${currentQuestion?.concept || ''})`;
    }
    if (submitted.isCorrect) {
      return `Tepat sekali, ${gameState.studentName}! Kamu memahami konsep ${currentQuestion?.concept}. Lanjutkan ke tantangan berikutnya!`;
    }
    return `Tidak apa-apa salah mencoba, ${gameState.studentName}! Baca penjelasan ilmiah di bawah agar konsep ${currentQuestion?.concept} makin mantap.`;
  })();

  const levelProgressPercent = Math.round(
    ((questionIndex + (submitted ? 1 : 0)) / Math.max(1, levelQuestions.length)) * 100
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FAF7] text-slate-900">
      <ConfettiBurst active={showConfetti} />

      {/* Badge Unlock Floating Notification */}
      {badgeToast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-emerald-800 text-white px-4 py-3 rounded-2xl shadow-lg border border-emerald-500 flex items-center gap-3"
        >
          <Award className="w-5 h-5 text-amber-300 shrink-0" />
          <div className="text-xs">
            <div className="font-bold text-amber-300">Lencana Baru Terbuka!</div>
            <div className="font-semibold text-sm">{badgeToast}</div>
          </div>
        </div>
      )}

      {/* STRICT 3-ZONE TOP BAR CONTRACT */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-emerald-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('adventure')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-emerald-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Kebun Raya Bogor IPA
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('adventure')}
              className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'adventure' ? 'text-emerald-700 underline underline-offset-4' : ''
              }`}
            >
              Petualangan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sandbox')}
              className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sandbox' ? 'text-emerald-700 underline underline-offset-4' : ''
              }`}
            >
              Simulasi 3D
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('leaderboard')}
              className={`hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'leaderboard' ? 'text-emerald-700 underline underline-offset-4' : ''
              }`}
            >
              Papan Skor
            </button>
            <button
              type="button"
              onClick={() => setTeacherOpen(true)}
              className="hover:text-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Panduan Guru
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action (Audio / Music Toggle) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={soundMuted ? 'Aktifkan musik dan efek suara' : 'Bisukan musik dan efek suara'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundMuted
                  ? 'bg-slate-100 text-slate-600 border-slate-300'
                  : 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
              }`}
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{soundMuted ? 'Suara Bisu' : 'Musik Aktif'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Sub-Nav (kept compact within 15% mobile sticky height) */}
        <div className="md:hidden border-t border-slate-100 px-3 py-1.5 flex items-center justify-around text-xs font-semibold text-slate-600">
          <button
            type="button"
            onClick={() => setActiveTab('adventure')}
            className={`px-2 py-1 rounded-md ${activeTab === 'adventure' ? 'text-emerald-700 bg-emerald-50' : ''}`}
          >
            Petualangan
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={`px-2 py-1 rounded-md ${activeTab === 'sandbox' ? 'text-emerald-700 bg-emerald-50' : ''}`}
          >
            Simulasi 3D
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('leaderboard')}
            className={`px-2 py-1 rounded-md ${activeTab === 'leaderboard' ? 'text-emerald-700 bg-emerald-50' : ''}`}
          >
            Skor
          </button>
          <button
            type="button"
            onClick={() => setTeacherOpen(true)}
            className="px-2 py-1 rounded-md"
          >
            Guru
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* TAB 2: FREE 3D SIMULATION SANDBOX */}
        {activeTab === 'sandbox' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  Simulasi Interaktif 3D Kebun Raya Bogor
                </h1>
                <p className="text-sm text-slate-600">
                  Geser seluruh slider aktivitas untuk mengamati keseimbangan produsen, Sungai Ciliwung, suhu mikro, dan kadar CO₂ secara langsung.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSandboxParams({ sunlight: 85, canopy: 75, pollution: 15, herbivore: 45 })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Ekosistem</span>
              </button>
            </div>

            <KebunRayaDiorama
              scene="kubah_iklim"
              params={sandboxParams}
              onChangeParams={setSandboxParams}
              showSliders
              instructionBanner="Eksperimen Bebas: Coba kombinasikan Tutupan Pohon rendah + Limbah tinggi, lalu bandingkan dengan kondisi Kebun Raya lestari!"
            />

            <BiologistMascot
              message="Tips Ahli Biologi: Perhatikan bagaimana naungan pohon kanopi menjaga suhu tetap sejuk dan menurunkan CO₂, sementara limbah berlebih langsung menurunkan Oksigen Terlarut (DO) di Sungai Ciliwung!"
            />
          </section>
        )}

        {/* TAB 3: LEADERBOARD VIEW */}
        {activeTab === 'leaderboard' && (
          <section className="bg-white border border-emerald-200/80 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Trophy className="w-6 h-6 text-amber-500" />
                  <span>Papan Skor Tertinggi Perangkat (Top 5)</span>
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {GAME_CONFIG.schoolName} · Tersimpan lokal di perangkat ini
                </p>
              </div>
            </div>

            {leaderboard.length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">
                Belum ada skor selesai yang tercatat. Selesaikan minimal Level 1 untuk masuk ke papan skor!
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {leaderboard.map((entry, idx) => (
                  <div
                    key={`${entry.studentName}-${idx}`}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-900 font-mono-tabular font-bold text-sm flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">{entry.studentName}</div>
                        <div className="text-xs text-slate-500">
                          Kelas {entry.studentClass} ·{' '}
                          {new Date(entry.dateIso).toLocaleDateString('id-ID')}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono-tabular font-extrabold text-emerald-700">
                        {entry.score} Poin
                      </div>
                      <div className="font-mono-tabular text-xs text-amber-600 font-semibold">
                        {entry.starsTotal} Bintang
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 1: MAIN ADVENTURE FLOW */}
        {activeTab === 'adventure' && (
          <>
            {/* ONBOARDING / WELCOME SCREEN */}
            {!gameState.started && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 bg-white border border-emerald-200/80 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-emerald-800">
                      {GAME_CONFIG.schoolName} · {GAME_CONFIG.gradeInfo} · {GAME_CONFIG.durationLabel}
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight [text-wrap:balance]">
                      Petualangan Ekosistem Kebun Raya Bogor
                    </h1>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      Jelajahi 5 zona penelitian bersama Ahli Biologi{' '}
                      <strong className="text-slate-900">{GAME_CONFIG.biologistName}</strong>.
                      Pecahkan tantangan interaktif, kendalikan slider simulasi ekosistem 3D,
                      kumpulkan lencana, dan unduh laporan belajarmu!
                    </p>
                  </div>

                  {/* Student Registration (No <form> tag!) */}
                  <div className="space-y-3 bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="student-name"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Nama Lengkap Siswa
                        </label>
                        <input
                          id="student-name"
                          type="text"
                          value={nameInput}
                          onChange={(e) => {
                            setNameInput(e.target.value);
                            setNameError('');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleStartAdventure();
                          }}
                          placeholder="Contoh: Azzahra Putri"
                          className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:border-emerald-600 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="student-class"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Kelas
                        </label>
                        <input
                          id="student-class"
                          type="text"
                          value={classInput}
                          onChange={(e) => setClassInput(e.target.value)}
                          placeholder="7A"
                          className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold focus:border-emerald-600 focus:outline-none"
                        />
                      </div>
                    </div>

                    {nameError && (
                      <p className="text-xs font-semibold text-red-700">{nameError}</p>
                    )}

                    <div className="pt-1 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleStartAdventure}
                        className="inline-flex items-center gap-2 px-6 py-3 min-h-[48px] rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 transition-all cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>Mulai Petualangan</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('sandbox')}
                        className="inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-xl font-semibold text-sm text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Compass className="w-4 h-4" />
                        <span>Coba Simulasi 3D</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Column: Uploaded Biologist Portrait + Live 3D Stage Preview */}
                <div className="lg:col-span-5 flex flex-col gap-4">
                  <div className="bg-white border border-emerald-200/80 rounded-2xl p-4 shadow-sm flex items-center gap-4">
                    <img
                      src={GAME_CONFIG.biologistPhotoUrl}
                      alt={GAME_CONFIG.biologistName}
                      referrerPolicy="no-referrer"
                      className="w-24 h-24 rounded-2xl object-cover object-top border-2 border-emerald-500 shrink-0 bg-emerald-50"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-emerald-700">
                        {GAME_CONFIG.biologistRole}
                      </div>
                      <div className="text-lg font-extrabold text-slate-900">
                        {GAME_CONFIG.biologistName}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        "Musik ekspedisi yang ceria akan menemani perjalanan kita dari Level 1 hingga tuntas!"
                      </p>
                    </div>
                  </div>

                  <KebunRayaDiorama
                    scene="gerbang_kebun_raya"
                    params={sandboxParams}
                    compact
                  />
                </div>
              </section>
            )}

            {/* ACTIVE GAMEPLAY OR FINAL REPORT */}
            {gameState.started && (
              <>
                {/* Workspace HUD Toolbar (Score, Streak, Lives, Level Map, Restart) */}
                <section className="bg-white border border-emerald-200/80 rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-bold text-slate-900">
                        {gameState.studentName} ({gameState.studentClass})
                      </span>
                      <span className="text-slate-300" aria-hidden="true">|</span>
                      <span className="font-mono-tabular font-bold text-emerald-700">
                        Skor: {gameState.score}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-amber-700">
                        <Flame className="w-4 h-4 text-amber-500" />
                        Streak {gameState.streak} (x{streakMultiplier})
                      </span>
                      <span
                        className="inline-flex items-center gap-1 font-mono-tabular font-bold text-rose-700"
                        aria-label={`Sisa nyawa ${lives} dari ${GAME_CONFIG.livesPerLevel}`}
                      >
                        {Array.from({ length: GAME_CONFIG.livesPerLevel }).map((_, i) => (
                          <Heart
                            key={i}
                            className={`w-4 h-4 ${
                              i < lives ? 'text-rose-500 fill-rose-500' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setConfirmRestartOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Mulai Ulang</span>
                    </button>
                  </div>

                  {/* Level Progression Pills / Buttons */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {GAME_CONFIG.levels.map((lvl, idx) => {
                      const isUnlocked = idx <= gameState.unlockedLevelIndex;
                      const isCurrent =
                        !gameState.finishedAllLevels && idx === gameState.currentLevelIndex;
                      const res = gameState.levelResults[lvl.id];

                      return (
                        <button
                          key={lvl.id}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => {
                            soundEngine.playClick();
                            startLevelSession(idx);
                          }}
                          className={`px-3 py-2 min-h-[42px] rounded-xl text-xs font-bold border transition-colors flex items-center gap-2 shrink-0 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                            isCurrent
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : res?.completed
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                              : isUnlocked
                              ? 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              : 'bg-slate-100 text-slate-400 border-slate-200'
                          }`}
                        >
                          {!isUnlocked ? (
                            <Lock className="w-3.5 h-3.5" />
                          ) : res?.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          ) : null}
                          <span>Level {lvl.id}</span>
                          {res?.stars ? (
                            <span className="font-mono-tabular text-[11px] text-amber-500">
                              {'★'.repeat(res.stars)}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}

                    {Object.keys(gameState.levelResults).length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setGameState((prev) => ({ ...prev, finishedAllLevels: true }))
                        }
                        className={`px-3 py-2 min-h-[42px] rounded-xl text-xs font-bold border shrink-0 whitespace-nowrap cursor-pointer ${
                          gameState.finishedAllLevels
                            ? 'bg-sky-600 text-white border-sky-700'
                            : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
                        }`}
                      >
                        Lihat Laporan Akhir
                      </button>
                    )}
                  </div>

                  {/* Progress Bar */}
                  {!gameState.finishedAllLevels && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>
                          <strong className="text-slate-800">
                            Level {currentLevel.id}: {currentLevel.title}
                          </strong>{' '}
                          · {currentLevel.locationName}
                        </span>
                        <span className="font-mono-tabular font-semibold">
                          {levelProgressPercent}%
                        </span>
                      </div>
                      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${levelProgressPercent}%` }}
                        />
                      </div>
                    </div>
                  )}
                </section>

                {/* Inline Restart Confirmation Dialog */}
                {confirmRestartOpen && (
                  <div
                    role="alertdialog"
                    aria-modal="true"
                    className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="text-sm text-amber-950 font-semibold">
                      Yakin ingin memulai ulang seluruh petualangan dari Level 1? Skor dan progres sesi ini akan direset.
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmRestartOpen(false)}
                        className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold bg-white border border-slate-300 text-slate-700 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmRestartAll}
                        className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                      >
                        Ya, Mulai Ulang
                      </button>
                    </div>
                  </div>
                )}

                {/* FINAL REPORT SCREEN */}
                {gameState.finishedAllLevels ? (
                  <FinalReportView
                    state={gameState}
                    leaderboard={leaderboard}
                    onRestartAll={() => setConfirmRestartOpen(true)}
                    onPlayLevel={(idx) => startLevelSession(idx)}
                  />
                ) : levelOutcome === 'passed' ? (
                  /* LEVEL PASSED SCREEN */
                  <section className="bg-white border border-emerald-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-5">
                    <div className="flex justify-center gap-2">
                      {[1, 2, 3].map((n) => {
                        const earnedStars = gameState.levelResults[currentLevel.id]?.stars || 1;
                        return (
                          <Star
                            key={n}
                            className={`w-10 h-10 ${
                              n <= earnedStars
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                        Level {currentLevel.id} Tuntas!
                      </h2>
                      <p className="text-sm text-slate-600 mt-1">
                        Kamu menjawab benar{' '}
                        <strong className="font-mono-tabular text-emerald-700">
                          {levelCorrectCount} dari {levelQuestions.length}
                        </strong>{' '}
                        tantangan di {currentLevel.locationName}.
                      </p>
                    </div>

                    <div className="max-w-xl mx-auto text-left">
                      <BiologistMascot
                        tone="success"
                        message={`Kerja bagus, ${gameState.studentName}! Kamu berhasil menuntaskan ${currentLevel.title}. Ayo lanjutkan ekspedisi kita!`}
                      />
                    </div>

                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      {gameState.currentLevelIndex + 1 < GAME_CONFIG.levels.length ? (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            startLevelSession(gameState.currentLevelIndex + 1);
                          }}
                          className="px-6 py-3 min-h-[48px] rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 cursor-pointer"
                        >
                          Lanjut ke Level {currentLevel.id + 1}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playClick();
                            setGameState((prev) => ({ ...prev, finishedAllLevels: true }));
                          }}
                          className="px-6 py-3 min-h-[48px] rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 border-b-4 border-emerald-800 cursor-pointer"
                        >
                          Buka Laporan Akhir & Unduh PDF
                        </button>
                      )}
                    </div>
                  </section>
                ) : levelOutcome === 'failed' ? (
                  /* LEVEL RETRY SCREEN (NO PERMANENT GAME OVER) */
                  <section className="bg-white border border-amber-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-5">
                    <h2 className="text-2xl font-extrabold text-slate-900">
                      Ayo Ulangi Level {currentLevel.id}!
                    </h2>
                    <p className="text-sm text-slate-600 max-w-lg mx-auto">
                      {lives <= 0
                        ? 'Nyawa pada percobaan ini telah habis.'
                        : `Skor benar (${levelCorrectCount}/${levelQuestions.length}) belum mencapai ambang lulus ${GAME_CONFIG.passThresholdPercent}%.`}{' '}
                      Jangan khawatir — urutan tantangan akan diacak ulang agar kamu bisa mencoba lagi!
                    </p>
                    <div className="max-w-xl mx-auto text-left">
                      <BiologistMascot
                        tone="error"
                        message="Dalam sains, mencoba ulang adalah bagian dari eksperimen! Perhatikan petunjuk dan baca penjelasannya dengan tenang ya."
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        startLevelSession(gameState.currentLevelIndex);
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 min-h-[48px] rounded-xl font-bold text-sm text-white bg-amber-600 hover:bg-amber-700 border-b-4 border-amber-800 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Ulangi Level {currentLevel.id} (Acak Soal)</span>
                    </button>
                  </section>
                ) : (
                  /* ACTIVE CHALLENGE VIEW */
                  currentQuestion && (
                    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                      <div className="lg:col-span-8 space-y-4">
                        <ChallengeCard
                          challenge={currentQuestion}
                          questionIndex={questionIndex}
                          totalQuestions={levelQuestions.length}
                          submitted={submitted}
                          onSubmit={handleSubmitChallenge}
                          onNext={handleNextChallenge}
                          isLastInLevel={questionIndex === levelQuestions.length - 1}
                        />
                      </div>

                      <aside className="lg:col-span-4 space-y-4">
                        <BiologistMascot
                          message={mascotFeedbackMessage}
                          hints={currentQuestion.hints}
                          hintsUsed={hintsUsed}
                          canRequestHint={!submitted}
                          onRequestHint={() => {
                            soundEngine.playClick();
                            setHintsUsed((h) => Math.min(2, h + 1));
                          }}
                          tone={
                            submitted
                              ? submitted.isCorrect
                                ? 'success'
                                : 'error'
                              : 'neutral'
                          }
                        />

                        {/* Mini Visual Diorama when question is not slider_predict */}
                        {currentQuestion.type !== 'slider_predict' && (
                          <KebunRayaDiorama
                            scene={currentQuestion.scene}
                            params={sandboxParams}
                            compact
                          />
                        )}

                        {/* Compact Earned Badges Strip */}
                        <div className="bg-white border border-emerald-200/80 rounded-2xl p-4 shadow-sm">
                          <div className="text-xs font-bold text-slate-700 mb-2.5 flex items-center justify-between">
                            <span>Lencana Ekspedisi</span>
                            <span className="font-mono-tabular text-emerald-700">
                              {gameState.badges.length}/{GAME_CONFIG.badges.length}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {GAME_CONFIG.badges.map((b) => {
                              const has = gameState.badges.includes(b.id);
                              return (
                                <div
                                  key={b.id}
                                  title={`${b.name}: ${b.description}`}
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                                    has
                                      ? 'bg-emerald-600 text-white border-emerald-700'
                                      : 'bg-slate-100 text-slate-400 border-slate-200'
                                  }`}
                                >
                                  <BadgeIcon icon={b.icon} className="w-4 h-4" />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </aside>
                    </section>
                  )
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-emerald-200/70 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {GAME_CONFIG.schoolName} · {GAME_CONFIG.gradeInfo}
          </span>
          <span>Pemandu Ekspedisi: {GAME_CONFIG.biologistName}</span>
        </div>
      </footer>

      <TeacherGuideModal open={teacherOpen} onClose={() => setTeacherOpen(false)} />
    </div>
  );
}

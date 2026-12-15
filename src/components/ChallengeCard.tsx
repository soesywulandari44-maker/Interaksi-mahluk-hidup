import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import type { ChallengeItem } from '../config/gameConfig';
import { KebunRayaDiorama, type SimParams } from './KebunRayaDiorama';
import { soundEngine } from '../utils/sound';

export interface ChallengeSubmission {
  isCorrect: boolean;
  studentAnswerLabel: string;
  correctAnswerLabel: string;
}

interface ChallengeCardProps {
  challenge: ChallengeItem;
  questionIndex: number;
  totalQuestions: number;
  submitted: ChallengeSubmission | null;
  onSubmit: (result: ChallengeSubmission) => void;
  onNext: () => void;
  isLastInLevel: boolean;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeText(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({
  challenge,
  questionIndex,
  totalQuestions,
  submitted,
  onSubmit,
  onNext,
  isLastInLevel,
}) => {
  // MCQ & True/False & Slider-Predict choice
  const shuffledOptions = useMemo(() => {
    if (!challenge.options) return [];
    if (challenge.type === 'true_false') return challenge.options;
    return shuffleArray(challenge.options);
  }, [challenge]);

  const [selectedOption, setSelectedOption] = useState<string>('');

  // Short Answer
  const [shortInput, setShortInput] = useState<string>('');

  // Drag-Match state: leftPairId -> rightText
  const shuffledRightPool = useMemo(() => {
    if (!challenge.pairs) return [];
    return shuffleArray(challenge.pairs.map((p) => p.right));
  }, [challenge]);

  const [matchSlots, setMatchSlots] = useState<Record<string, string>>({});
  const [activeRightChip, setActiveRightChip] = useState<string | null>(null);

  // Drag-Order state
  const [orderedList, setOrderedList] = useState<string[]>([]);
  const [draggedOrderIdx, setDraggedOrderIdx] = useState<number | null>(null);

  // Slider-Predict state
  const [simParams, setSimParams] = useState<SimParams>({
    sunlight: challenge.sliderPreset?.sunlight ?? 80,
    canopy: challenge.sliderPreset?.canopy ?? 70,
    pollution: challenge.sliderPreset?.pollution ?? 15,
    herbivore: challenge.sliderPreset?.herbivore ?? 45,
  });
  const [sliderTouched, setSliderTouched] = useState(false);

  // Reset local interaction state whenever challenge changes
  useEffect(() => {
    setSelectedOption('');
    setShortInput('');
    setMatchSlots({});
    setActiveRightChip(null);
    if (challenge.orderItems) {
      // Ensure initial order is not accidentally already sorted
      let shuffled = shuffleArray(challenge.orderItems);
      if (
        shuffled.length > 1 &&
        shuffled.every((item, idx) => item === challenge.orderItems![idx])
      ) {
        shuffled = [...shuffled.slice(1), shuffled[0]];
      }
      setOrderedList(shuffled);
    } else {
      setOrderedList([]);
    }
    setSimParams({
      sunlight: challenge.sliderPreset?.sunlight ?? 80,
      canopy: challenge.sliderPreset?.canopy ?? 70,
      pollution: challenge.sliderPreset?.pollution ?? 15,
      herbivore: challenge.sliderPreset?.herbivore ?? 45,
    });
    setSliderTouched(false);
  }, [challenge]);

  const handleSliderChange = (next: SimParams) => {
    setSimParams(next);
    setSliderTouched(true);
  };

  const handleCheckSubmit = () => {
    if (submitted) return;
    soundEngine.playClick();

    if (
      challenge.type === 'mcq' ||
      challenge.type === 'true_false' ||
      challenge.type === 'slider_predict'
    ) {
      if (!selectedOption) return;
      const isCorrect = selectedOption === challenge.correctAnswer;
      onSubmit({
        isCorrect,
        studentAnswerLabel: selectedOption,
        correctAnswerLabel: challenge.correctAnswer || '',
      });
      return;
    }

    if (challenge.type === 'short_answer') {
      const cleaned = normalizeText(shortInput);
      if (!cleaned) return;
      const accepted = (challenge.acceptedAnswers || []).map(normalizeText);
      const isCorrect = accepted.includes(cleaned);
      onSubmit({
        isCorrect,
        studentAnswerLabel: shortInput.trim(),
        correctAnswerLabel: challenge.acceptedAnswers?.[0]?.toUpperCase() || '',
      });
      return;
    }

    if (challenge.type === 'drag_match' && challenge.pairs) {
      const allFilled = challenge.pairs.every((p) => Boolean(matchSlots[p.id]));
      if (!allFilled) return;
      const isCorrect = challenge.pairs.every((p) => matchSlots[p.id] === p.right);
      const studentSummary = challenge.pairs
        .map((p) => `${p.left} -> ${matchSlots[p.id]}`)
        .join('; ');
      const correctSummary = challenge.pairs
        .map((p) => `${p.left} -> ${p.right}`)
        .join('; ');
      onSubmit({
        isCorrect,
        studentAnswerLabel: studentSummary,
        correctAnswerLabel: correctSummary,
      });
      return;
    }

    if (challenge.type === 'drag_order' && challenge.orderItems) {
      const isCorrect = challenge.orderItems.every((item, i) => orderedList[i] === item);
      onSubmit({
        isCorrect,
        studentAnswerLabel: orderedList.join(' -> '),
        correctAnswerLabel: challenge.orderItems.join(' -> '),
      });
    }
  };

  // Helper for Drag Match
  const usedRightItems = Object.values(matchSlots);
  const availableRightItems = shuffledRightPool.filter((r) => !usedRightItems.includes(r));

  const assignRightToSlot = (pairId: string, rightText: string) => {
    if (submitted) return;
    soundEngine.playClick();
    setMatchSlots((prev) => {
      const next = { ...prev };
      // Remove rightText from any previous slot
      Object.keys(next).forEach((k) => {
        if (next[k] === rightText) delete next[k];
      });
      next[pairId] = rightText;
      return next;
    });
    setActiveRightChip(null);
  };

  const clearSlot = (pairId: string) => {
    if (submitted) return;
    soundEngine.playClick();
    setMatchSlots((prev) => {
      const next = { ...prev };
      delete next[pairId];
      return next;
    });
  };

  // Helper for Drag Order
  const moveOrderItem = (index: number, direction: -1 | 1) => {
    if (submitted) return;
    const target = index + direction;
    if (target < 0 || target >= orderedList.length) return;
    soundEngine.playClick();
    setOrderedList((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const canSubmit = (() => {
    if (submitted) return false;
    if (challenge.type === 'mcq' || challenge.type === 'true_false') {
      return Boolean(selectedOption);
    }
    if (challenge.type === 'slider_predict') {
      return Boolean(selectedOption) && sliderTouched;
    }
    if (challenge.type === 'short_answer') {
      return shortInput.trim().length > 0;
    }
    if (challenge.type === 'drag_match' && challenge.pairs) {
      return challenge.pairs.every((p) => Boolean(matchSlots[p.id]));
    }
    if (challenge.type === 'drag_order') {
      return orderedList.length > 0;
    }
    return false;
  })();

  const mechanicLabel =
    challenge.type === 'mcq'
      ? 'Pilihan Ganda'
      : challenge.type === 'true_false'
      ? 'Benar / Salah'
      : challenge.type === 'drag_match'
      ? 'Seret & Pasangkan'
      : challenge.type === 'drag_order'
      ? 'Urutkan Konsep'
      : challenge.type === 'short_answer'
      ? 'Isian Singkat Ilmiah'
      : 'Simulasi Slider & Prediksi';

  return (
    <div className="bg-white border border-emerald-200/80 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
      {/* Unboxed Quiet Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-b border-slate-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-emerald-800">
            Tantangan {questionIndex + 1} / {totalQuestions}
          </span>
          <span aria-hidden="true">·</span>
          <span>{challenge.concept}</span>
          <span aria-hidden="true">·</span>
          <span>{mechanicLabel}</span>
        </div>
        <span className="font-medium text-slate-600">Level Kognitif: {challenge.cognitiveLevel}</span>
      </div>

      {/* Live Interactive 3D Diorama for Slider Predict questions */}
      {challenge.type === 'slider_predict' && challenge.sliderPreset && (
        <KebunRayaDiorama
          scene={challenge.scene}
          params={simParams}
          onChangeParams={handleSliderChange}
          showSliders={!submitted}
          focusSlider={challenge.sliderPreset.focusSlider}
          instructionBanner={challenge.sliderPreset.instruction}
          compact
        />
      )}

      {/* Question Prompt */}
      <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug">
        {challenge.prompt}
      </h3>

      {/* MECHANIC 1 & 2 & SLIDER PREDICT OPTIONS */}
      {(challenge.type === 'mcq' ||
        challenge.type === 'true_false' ||
        challenge.type === 'slider_predict') && (
        <div
          className={`grid gap-3 ${
            challenge.type === 'true_false' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          }`}
          role="radiogroup"
          aria-label="Pilihan jawaban"
        >
          {shuffledOptions.map((option, idx) => {
            const isSelected = selectedOption === option;
            const isAnswerCorrect = option === challenge.correctAnswer;

            let cardStyle =
              'bg-slate-50 hover:bg-emerald-50/70 border-slate-200 text-slate-800';
            if (!submitted && isSelected) {
              cardStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950 ring-2 ring-emerald-500/20';
            } else if (submitted && isAnswerCorrect) {
              cardStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950';
            } else if (submitted && isSelected && !isAnswerCorrect) {
              cardStyle = 'bg-red-50 border-red-500 text-red-950';
            }

            const letter = ['A', 'B', 'C', 'D'][idx] || String(idx + 1);

            return (
              <button
                key={option}
                type="button"
                disabled={Boolean(submitted)}
                onClick={() => {
                  soundEngine.playClick();
                  setSelectedOption(option);
                }}
                className={`w-full min-h-[52px] text-left px-4 py-3 rounded-xl border-2 font-medium text-sm sm:text-base transition-all flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${cardStyle}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                      isSelected || (submitted && isAnswerCorrect)
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {challenge.type === 'true_false' ? (idx === 0 ? 'B' : 'S') : letter}
                  </span>
                  <span>{option}</span>
                </div>

                {submitted && isAnswerCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {submitted && isSelected && !isAnswerCorrect && (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* MECHANIC 3: DRAG & DROP / TAP MATCH */}
      {challenge.type === 'drag_match' && challenge.pairs && (
        <div className="space-y-4">
          {!submitted && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-slate-600 mb-2">
                Seret kartu jawaban di bawah ke kotak pasangannya (atau klik kartu lalu klik kotak tujuan):
              </p>
              <div className="flex flex-wrap gap-2">
                {availableRightItems.length === 0 ? (
                  <span className="text-xs text-emerald-700 font-medium">
                    Semua kartu sudah dipasang! Periksa kembali lalu klik Kirim Jawaban.
                  </span>
                ) : (
                  availableRightItems.map((rightText) => {
                    const isPicked = activeRightChip === rightText;
                    return (
                      <button
                        key={rightText}
                        type="button"
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', rightText);
                          setActiveRightChip(rightText);
                        }}
                        onClick={() => {
                          soundEngine.playClick();
                          setActiveRightChip(isPicked ? null : rightText);
                        }}
                        className={`px-3 py-2.5 min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold border-2 transition-all flex items-center gap-2 cursor-grab active:cursor-grabbing ${
                          isPicked
                            ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                            : 'bg-white text-slate-800 border-slate-300 hover:border-emerald-500'
                        }`}
                      >
                        <GripVertical className="w-4 h-4 opacity-60 shrink-0" />
                        <span>{rightText}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}

          <div className="space-y-2.5">
            {challenge.pairs.map((pair) => {
              const placed = matchSlots[pair.id];
              const isSlotCorrect = placed === pair.right;

              return (
                <div
                  key={pair.id}
                  onDragOver={(e) => {
                    if (!submitted) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const text = e.dataTransfer.getData('text/plain');
                    if (text) assignRightToSlot(pair.id, text);
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-stretch bg-slate-50/70 border border-slate-200 rounded-xl p-3"
                >
                  <div className="flex items-center text-sm font-semibold text-slate-800 px-2">
                    {pair.left}
                  </div>

                  <button
                    type="button"
                    disabled={Boolean(submitted)}
                    onClick={() => {
                      if (activeRightChip) {
                        assignRightToSlot(pair.id, activeRightChip);
                      } else if (placed) {
                        clearSlot(pair.id);
                      }
                    }}
                    className={`min-h-[48px] px-3 py-2 rounded-xl border-2 border-dashed text-left text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:cursor-default ${
                      submitted
                        ? isSlotCorrect
                          ? 'bg-emerald-50 border-solid border-emerald-500 text-emerald-900'
                          : 'bg-red-50 border-solid border-red-400 text-red-900'
                        : placed
                        ? 'bg-emerald-50 border-solid border-emerald-500 text-emerald-900'
                        : activeRightChip
                        ? 'bg-sky-50 border-sky-400 text-sky-900'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  >
                    <span>
                      {placed || (activeRightChip ? 'Klik untuk taruh di sini' : 'Taruh pasangan di sini')}
                    </span>
                    {!submitted && placed && (
                      <RotateCcw className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    {submitted && isSlotCorrect && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    )}
                    {submitted && !isSlotCorrect && (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MECHANIC 4: DRAG & DROP / BUTTON REORDER */}
      {challenge.type === 'drag_order' && challenge.orderItems && (
        <div className="space-y-2.5">
          {!submitted && (
            <p className="text-xs font-semibold text-slate-600">
              Seret kartu atau gunakan tombol panah Atas/Bawah untuk mengurutkan dari nomor 1 sampai {orderedList.length}:
            </p>
          )}
          {orderedList.map((item, idx) => {
            const isPositionCorrect = item === challenge.orderItems![idx];

            return (
              <div
                key={item}
                draggable={!submitted}
                onDragStart={() => setDraggedOrderIdx(idx)}
                onDragOver={(e) => {
                  if (!submitted) e.preventDefault();
                }}
                onDrop={() => {
                  if (submitted || draggedOrderIdx === null || draggedOrderIdx === idx) return;
                  soundEngine.playClick();
                  setOrderedList((prev) => {
                    const next = [...prev];
                    const [moved] = next.splice(draggedOrderIdx, 1);
                    next.splice(idx, 0, moved);
                    return next;
                  });
                  setDraggedOrderIdx(null);
                }}
                className={`flex items-center justify-between gap-3 p-3 rounded-xl border-2 transition-colors ${
                  submitted
                    ? isPositionCorrect
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-red-50 border-red-400 text-red-950'
                    : 'bg-white border-slate-200 hover:border-emerald-400 cursor-grab active:cursor-grabbing'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-emerald-700 text-white text-xs font-bold flex items-center justify-center shrink-0 font-mono-tabular">
                    {idx + 1}
                  </span>
                  <span className="text-sm font-medium text-slate-800">{item}</span>
                </div>

                {!submitted ? (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveOrderItem(idx, -1)}
                      aria-label={`Pindahkan ${item} ke atas`}
                      className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-default"
                    >
                      <ArrowUp className="w-4 h-4 text-slate-700" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === orderedList.length - 1}
                      onClick={() => moveOrderItem(idx, 1)}
                      aria-label={`Pindahkan ${item} ke bawah`}
                      className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-default"
                    >
                      <ArrowDown className="w-4 h-4 text-slate-700" />
                    </button>
                  </div>
                ) : isPositionCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MECHANIC 5: SHORT ANSWER (NO <form> TAG!) */}
      {challenge.type === 'short_answer' && (
        <div className="space-y-2">
          <label htmlFor={`short-${challenge.id}`} className="block text-xs font-semibold text-slate-600">
            Jawaban Ilmiah Singkat (tanpa spasi berlebih):
          </label>
          <input
            id={`short-${challenge.id}`}
            type="text"
            disabled={Boolean(submitted)}
            value={shortInput}
            onChange={(e) => setShortInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && canSubmit) {
                handleCheckSubmit();
              }
            }}
            placeholder={challenge.placeholder || 'Ketik jawabanmu di sini...'}
            className="w-full min-h-[48px] px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-emerald-600 focus:outline-none text-base font-medium text-slate-900 bg-white disabled:bg-slate-100"
          />
        </div>
      )}

      {/* Slider nudge if student hasn't moved the slider yet */}
      {challenge.type === 'slider_predict' && !sliderTouched && !submitted && (
        <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          Geser terlebih dahulu slider lingkungan di atas untuk mengamati perubahan diorama 3D sebelum mengirim jawaban!
        </p>
      )}

      {/* Action Footer */}
      {!submitted ? (
        <div className="pt-2 flex justify-end">
          <button
            type="button"
            disabled={!canSubmit}
            onClick={handleCheckSubmit}
            className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 border-b-4 border-emerald-800 disabled:border-slate-400 transition-all cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>Kirim Jawaban</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4 pt-2">
          {/* Rich Explanatory Feedback Panel */}
          <div
            className={`rounded-xl border-2 p-4 ${
              submitted.isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-red-50 border-red-300 text-red-950'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm mb-1.5">
              {submitted.isCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>BENAR! Penjelasan Ilmiah:</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  <span>KURANG TEPAT! Mari Luruskan Konsepnya:</span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed">{challenge.explanation}</p>
            {!submitted.isCorrect && (
              <p className="text-xs font-semibold mt-2 pt-2 border-t border-red-200">
                Jawaban yang tepat: {submitted.correctAnswerLabel}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNext();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl font-bold text-sm text-white bg-sky-600 hover:bg-sky-700 border-b-4 border-sky-800 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>{isLastInLevel ? 'Lihat Hasil Level' : 'Tantangan Berikutnya'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { Lightbulb, UserCheck } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';

interface BiologistMascotProps {
  message: string;
  hints?: [string, string];
  hintsUsed?: number;
  onRequestHint?: () => void;
  canRequestHint?: boolean;
  tone?: 'neutral' | 'success' | 'error';
}

export const BiologistMascot: React.FC<BiologistMascotProps> = ({
  message,
  hints,
  hintsUsed = 0,
  onRequestHint,
  canRequestHint = false,
  tone = 'neutral',
}) => {
  const [imgError, setImgError] = useState(false);

  const toneStyle =
    tone === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
      : tone === 'error'
      ? 'bg-amber-50 border-amber-200 text-amber-950'
      : 'bg-white border-emerald-200/80 text-slate-800';

  return (
    <div className={`rounded-2xl border p-4 shadow-sm transition-colors ${toneStyle}`}>
      <div className="flex items-start gap-3.5">
        {/* Uploaded Biologist Icon Avatar */}
        <div className="relative shrink-0">
          {!imgError ? (
            <img
              src={GAME_CONFIG.biologistPhotoUrl}
              alt={`Foto ${GAME_CONFIG.biologistName}, ${GAME_CONFIG.biologistRole}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover object-top border-2 border-emerald-500 shadow-sm bg-emerald-100"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-emerald-500 bg-emerald-100 flex items-center justify-center text-emerald-800">
              <UserCheck className="w-8 h-8" />
            </div>
          )}
        </div>

        {/* Biologist Identity & Guidance Message */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 mb-1">
            <span className="font-bold text-sm text-emerald-900">{GAME_CONFIG.biologistName}</span>
            <span aria-hidden="true">·</span>
            <span>{GAME_CONFIG.biologistRole}</span>
          </div>

          <p className="text-sm leading-relaxed">{message}</p>

          {/* Tiered Hints Display */}
          {hints && hintsUsed > 0 && (
            <div className="mt-2.5 space-y-1.5">
              {hints.slice(0, hintsUsed).map((h, i) => (
                <div
                  key={i}
                  className="text-xs bg-amber-50/90 border border-amber-200 text-amber-950 rounded-lg px-3 py-2 flex items-start gap-2"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-semibold">Petunjuk {i + 1}:</strong> {h}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Hint Action Button */}
          {canRequestHint && hints && hintsUsed < hints.length && onRequestHint && (
            <div className="mt-2.5">
              <button
                type="button"
                onClick={onRequestHint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>
                  Buka Petunjuk {hintsUsed + 1} (-{GAME_CONFIG.hintPenalty} bonus kecepatan)
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

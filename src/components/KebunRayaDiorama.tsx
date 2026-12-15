import React from 'react';
import { Sun, Trees, Factory, Bug, Droplets, Thermometer, Wind, Activity, AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { VisualSceneType } from '../config/gameConfig';
import { soundEngine } from '../utils/sound';

export interface SimParams {
  sunlight: number; // 0 - 100 %
  canopy: number; // 0 - 100 %
  pollution: number; // 0 - 100 %
  herbivore: number; // 0 - 100 %
}

interface KebunRayaDioramaProps {
  scene: VisualSceneType;
  params: SimParams;
  onChangeParams?: (next: SimParams) => void;
  showSliders?: boolean;
  focusSlider?: keyof SimParams;
  instructionBanner?: string;
  compact?: boolean;
}

export function computeEcosystemMetrics(p: SimParams) {
  // Primary productivity driven by sunlight & canopy, reduced if herbivores overgraze or heavy pollution
  const plantHealth = Math.max(
    8,
    Math.min(
      100,
      Math.round(p.sunlight * 0.45 + p.canopy * 0.55 - Math.max(0, p.herbivore - 65) * 0.7 - p.pollution * 0.35)
    )
  );

  // Dissolved Oxygen (mg/L) in Ciliwung river: healthy ~8.5 mg/L, drops sharply with pollution
  const dissolvedOxygen = Math.max(
    1.2,
    Number((8.8 - p.pollution * 0.068 + p.canopy * 0.008).toFixed(1))
  );

  // Micro-temperature (°C) in Kebun Raya Bogor: shaded canopy cools, pollution/CO2 warms
  const temperature = Number(
    (25.2 + (p.sunlight / 100) * 3.1 - (p.canopy / 100) * 3.4 + (p.pollution / 100) * 4.8).toFixed(1)
  );

  // Atmospheric CO2 proxy (ppm)
  const co2ppm = Math.round(350 + p.pollution * 2.6 - p.canopy * 0.85);

  // Biodiversity / Ecosystem Stability Index (0-100)
  const overgrazePenalty = Math.max(0, p.herbivore - 72) * 0.8 + Math.max(0, 15 - p.herbivore) * 0.5;
  const lowLightPenalty = Math.max(0, 30 - p.sunlight) * 0.8;
  const stability = Math.max(
    5,
    Math.min(100, Math.round(85 + p.canopy * 0.25 - p.pollution * 0.65 - overgrazePenalty - lowLightPenalty))
  );

  let statusLabel = 'SEIMBANG OPTIMAL';
  let statusTone: 'good' | 'warn' | 'danger' = 'good';
  if (stability < 45 || dissolvedOxygen < 4.0) {
    statusLabel = 'KRITIS TERGANGGU';
    statusTone = 'danger';
  } else if (stability < 70 || dissolvedOxygen < 6.0) {
    statusLabel = 'WASPADA STRES';
    statusTone = 'warn';
  }

  return {
    plantHealth,
    dissolvedOxygen,
    temperature,
    co2ppm,
    stability,
    statusLabel,
    statusTone,
  };
}

export const KebunRayaDiorama: React.FC<KebunRayaDioramaProps> = ({
  scene,
  params,
  onChangeParams,
  showSliders = false,
  focusSlider,
  instructionBanner,
  compact = false,
}) => {
  const metrics = computeEcosystemMetrics(params);

  const skyOpacity = 0.25 + (params.sunlight / 100) * 0.75;
  const smogOpacity = Math.min(0.75, (params.pollution / 100) * 0.72);
  const waterColor =
    params.pollution > 65
      ? '#6B7247'
      : params.pollution > 35
      ? '#3F8F8B'
      : '#0EA5E9';
  const grassColor =
    metrics.plantHealth < 35
      ? '#A3A35C'
      : metrics.plantHealth < 65
      ? '#65A30D'
      : '#22C55E';

  const treeCount = Math.max(1, Math.round((params.canopy / 100) * 5));
  const deerCount = Math.max(0, Math.round((params.herbivore / 100) * 4));
  const fishCount = metrics.dissolvedOxygen >= 6 ? 4 : metrics.dissolvedOxygen >= 4 ? 2 : 0;

  const updateSlider = (key: keyof SimParams, value: number) => {
    if (!onChangeParams) return;
    soundEngine.playSliderTick();
    onChangeParams({ ...params, [key]: value });
  };

  return (
    <div className="bg-white border border-emerald-200/80 rounded-2xl p-4 shadow-sm">
      {/* Stage Header with Single-Line Location & Explicit Dual-Coded Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <Trees className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Diorama 3D Kebun Raya Bogor</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-xs font-medium text-slate-500">
            {scene === 'kolam_teratai' && 'Kolam Teratai Raksasa'}
            {scene === 'anggrek_kenari' && 'Kanopi Pohon Kenari & Anggrek'}
            {scene === 'bunga_lebah' && 'Taman Penyerbukan Lebah'}
            {scene === 'rantai_makanan' && 'Lembah Rantai Makanan'}
            {scene === 'sungai_ciliwung' && 'Aliran Sungai Ciliwung'}
            {scene === 'kubah_iklim' && 'Kubah Konservasi Iklim'}
            {scene === 'gerbang_kebun_raya' && 'Pelataran Istana & Rusa Tutul'}
          </span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md border ${
            metrics.statusTone === 'good'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : metrics.statusTone === 'warn'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          {metrics.statusTone === 'good' ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{metrics.statusLabel}</span>
        </div>
      </div>

      {/* 3D Isometric Interactive SVG Stage */}
      <div className="stage-3d-wrap overflow-hidden rounded-xl border border-emerald-100 bg-gradient-to-b from-sky-100 via-emerald-50 to-emerald-100/70">
        <div className="stage-3d-board relative w-full">
          <svg
            viewBox="0 0 720 300"
            className={`w-full block ${compact ? 'h-48 sm:h-56' : 'h-56 sm:h-64'}`}
            role="img"
            aria-label="Simulasi visual 3D ekosistem Kebun Raya Bogor yang merespons slider lingkungan"
          >
            <defs>
              <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity={skyOpacity} />
                <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.9" />
              </linearGradient>
              <linearGradient id="ground3d" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={grassColor} />
                <stop offset="100%" stopColor="#15803D" />
              </linearGradient>
              <linearGradient id="earthSide" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#78350F" />
                <stop offset="100%" stopColor="#451A03" />
              </linearGradient>
            </defs>

            {/* Sky Backdrop */}
            <rect x="0" y="0" width="720" height="300" fill="url(#skyGrad)" />

            {/* Sun with dynamic glow radius */}
            <g transform="translate(615, 58)">
              <circle
                r={18 + (params.sunlight / 100) * 16}
                fill="#FDE047"
                opacity={0.2 + (params.sunlight / 100) * 0.45}
              />
              <circle r={16 + (params.sunlight / 100) * 7} fill="#FACC15" />
            </g>

            {/* Distant Istana Bogor Silhouette */}
            <g transform="translate(215, 76)" opacity="0.88">
              <rect x="0" y="34" width="240" height="34" rx="2" fill="#FFFFFF" stroke="#CBD5E1" />
              <polygon points="85,34 120,8 155,34" fill="#F8FAFC" stroke="#CBD5E1" />
              <rect x="114" y="16" width="12" height="18" fill="#E2E8F0" />
              <rect x="98" y="38" width="44" height="30" fill="#F1F5F9" />
              <rect x="20" y="44" width="16" height="14" rx="2" fill="#94A3B8" />
              <rect x="52" y="44" width="16" height="14" rx="2" fill="#94A3B8" />
              <rect x="172" y="44" width="16" height="14" rx="2" fill="#94A3B8" />
              <rect x="204" y="44" width="16" height="14" rx="2" fill="#94A3B8" />
            </g>

            {/* 3D Isometric Earth Platform */}
            <polygon points="36,165 360,108 684,165 360,262" fill="url(#ground3d)" />
            {/* 3D Soil Cross-Section Front Faces */}
            <polygon points="36,165 360,262 360,290 36,193" fill="url(#earthSide)" />
            <polygon points="360,262 684,165 684,193 360,290" fill="#5C2D0C" />

            {/* Sungai Ciliwung / Kolam Teratai Water Ribbon */}
            <path
              d="M 110 176 Q 275 142 360 185 T 615 170 L 575 202 Q 420 220 340 206 T 145 198 Z"
              fill={waterColor}
              opacity="0.92"
              stroke="#BAE6FD"
              strokeWidth="1.5"
            />

            {/* Giant Water Lily Pads (Victoria amazonica) */}
            <g transform="translate(215, 184)">
              <ellipse cx="0" cy="0" rx="20" ry="8" fill="#16A34A" stroke="#BBF7D0" strokeWidth="1.5" />
              <ellipse cx="42" cy="-5" rx="15" ry="6" fill="#15803D" stroke="#BBF7D0" strokeWidth="1.2" />
              <circle cx="0" cy="-3" r="4" fill="#F472B6" />
            </g>

            {/* Fish in Sungai Ciliwung (responds to DO level) */}
            {Array.from({ length: fishCount }).map((_, idx) => (
              <g key={`fish-${idx}`} transform={`translate(${330 + idx * 45}, ${188 + (idx % 2) * 8})`}>
                <ellipse cx="0" cy="0" rx="7" ry="3.5" fill="#FB923C" />
                <polygon points="-7,0 -12,-3.5 -12,3.5" fill="#F97316" />
              </g>
            ))}

            {/* 3D Layered Canopy Trees (Pohon Kenari & Vegetasi) */}
            {[
              { x: 118, y: 152, scale: 1.05 },
              { x: 178, y: 126, scale: 0.85 },
              { x: 472, y: 130, scale: 0.9 },
              { x: 548, y: 148, scale: 1.1 },
              { x: 315, y: 122, scale: 0.8 },
            ]
              .slice(0, treeCount)
              .map((t, i) => (
                <g key={`tree-${i}`} transform={`translate(${t.x}, ${t.y}) scale(${t.scale})`}>
                  {/* Trunk */}
                  <rect x="-7" y="-8" width="14" height="44" rx="3" fill="#78350F" />
                  {/* Epiphyte Orchid on Tree 0 (Komensalisme!) */}
                  {i === 0 && (
                    <g transform="translate(6, 4)">
                      <path d="M0,0 Q8,-6 14,-2" stroke="#4ADE80" strokeWidth="2.5" fill="none" />
                      <circle cx="13" cy="-3" r="4" fill="#E879F9" />
                    </g>
                  )}
                  {/* 3D Foliage Layers */}
                  <ellipse cx="0" cy="-22" rx="34" ry="20" fill="#15803D" />
                  <ellipse cx="-14" cy="-30" rx="24" ry="16" fill="#16A34A" />
                  <ellipse cx="14" cy="-28" rx="22" ry="15" fill="#22C55E" />
                  <ellipse cx="0" cy="-40" rx="20" ry="13" fill="#4ADE80" opacity="0.8" />
                </g>
              ))}

            {/* Spotted Deer (Rusa Tutul) controlled by Herbivore slider */}
            {[
              { x: 285, y: 215 },
              { x: 345, y: 226 },
              { x: 415, y: 218 },
              { x: 240, y: 204 },
            ]
              .slice(0, deerCount)
              .map((d, i) => (
                <g key={`deer-${i}`} transform={`translate(${d.x}, ${d.y})`}>
                  <rect x="-8" y="2" width="3" height="11" fill="#92400E" />
                  <rect x="4" y="2" width="3" height="11" fill="#92400E" />
                  <ellipse cx="0" cy="0" rx="11" ry="6.5" fill="#D97706" />
                  <circle cx="-3" cy="-1" r="1.2" fill="#FEF3C7" />
                  <circle cx="2" cy="-2" r="1.2" fill="#FEF3C7" />
                  <circle cx="11" cy="-8" r="4.5" fill="#D97706" />
                  <path d="M11,-12 L13,-18 M10,-12 L7,-17" stroke="#78350F" strokeWidth="1.4" />
                </g>
              ))}

            {/* Javan Hawk-Eagle (Elang Jawa) flying in canopy */}
            <g className="anim-float" transform="translate(410, 62)">
              <path d="M-18,2 Q-8,-10 0,-2 Q8,-10 18,2 Q8,-2 0,3 Q-8,-2 -18,2 Z" fill="#78350F" />
              <circle cx="0" cy="-3" r="3.5" fill="#92400E" />
            </g>

            {/* Pollinating Bees & Butterflies */}
            {params.pollution < 75 && (
              <g className="anim-flutter" transform="translate(495, 198)">
                <ellipse cx="-5" cy="-3" rx="5" ry="3.5" fill="#F472B6" />
                <ellipse cx="5" cy="-3" rx="5" ry="3.5" fill="#EC4899" />
                <circle cx="0" cy="0" r="2.2" fill="#1E293B" />
              </g>
            )}

            {/* Dynamic Carbon Smog / Haze Overlay when Pollution is elevated */}
            {params.pollution > 25 && (
              <g opacity={smogOpacity}>
                <ellipse cx="180" cy="70" rx="130" ry="32" fill="#64748B" />
                <ellipse cx="440" cy="56" rx="160" ry="36" fill="#475569" />
                <ellipse cx="590" cy="110" rx="110" ry="26" fill="#64748B" />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Live Scientific Telemetry Strip (Tabular Numerals + Icons) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Activity className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">Produsen Hijau</span>
          </div>
          <div className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
            {metrics.plantHealth}%
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Droplets className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <span className="truncate">Oksigen Air (DO)</span>
          </div>
          <div className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
            {metrics.dissolvedOxygen} mg/L
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Thermometer className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="truncate">Suhu Mikro</span>
          </div>
          <div className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
            {metrics.temperature}°C
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Wind className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="truncate">Kadar CO₂</span>
          </div>
          <div className="font-mono-tabular text-base font-bold text-slate-900 mt-0.5">
            {metrics.co2ppm} ppm
          </div>
        </div>
      </div>

      {/* Optional Activity Sliders */}
      {showSliders && onChangeParams && (
        <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-3">
          {instructionBanner && (
            <p className="text-xs font-semibold text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2">
              {instructionBanner}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label
              className={`block p-2.5 rounded-xl border transition-colors ${
                focusSlider === 'sunlight'
                  ? 'bg-amber-50/70 border-amber-300'
                  : 'bg-slate-50/60 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Sun className="w-4 h-4 text-amber-500" />
                  Cahaya Matahari
                </span>
                <span className="font-mono-tabular text-slate-900">{params.sunlight}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={params.sunlight}
                onChange={(e) => updateSlider('sunlight', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </label>

            <label
              className={`block p-2.5 rounded-xl border transition-colors ${
                focusSlider === 'canopy'
                  ? 'bg-emerald-50/80 border-emerald-400'
                  : 'bg-slate-50/60 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Trees className="w-4 h-4 text-emerald-600" />
                  Tutupan Pohon Kanopi
                </span>
                <span className="font-mono-tabular text-slate-900">{params.canopy}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={params.canopy}
                onChange={(e) => updateSlider('canopy', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </label>

            <label
              className={`block p-2.5 rounded-xl border transition-colors ${
                focusSlider === 'herbivore'
                  ? 'bg-amber-50/80 border-amber-400'
                  : 'bg-slate-50/60 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Bug className="w-4 h-4 text-amber-700" />
                  Populasi Herbivora
                </span>
                <span className="font-mono-tabular text-slate-900">{params.herbivore}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={params.herbivore}
                onChange={(e) => updateSlider('herbivore', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </label>

            <label
              className={`block p-2.5 rounded-xl border transition-colors ${
                focusSlider === 'pollution'
                  ? 'bg-red-50/70 border-red-300'
                  : 'bg-slate-50/60 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Factory className="w-4 h-4 text-rose-600" />
                  Limbah & Emisi Manusia
                </span>
                <span className="font-mono-tabular text-slate-900">{params.pollution}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={params.pollution}
                onChange={(e) => updateSlider('pollution', Number(e.target.value))}
                className="eco-slider w-full"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

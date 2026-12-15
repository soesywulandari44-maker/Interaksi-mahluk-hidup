import { GAME_CONFIG } from '../config/gameConfig';

/**
 * Menghasilkan 1 file HTML mandiri (HTML + CSS + JS inline) berisi objek GAME_CONFIG
 * di bagian atas skrip agar mudah diedit guru dan dibagikan ke siswa tanpa backend.
 */
export function buildStandaloneHtmlString(): string {
  const configJson = JSON.stringify(GAME_CONFIG, null, 2);

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${GAME_CONFIG.appTitle} — ${GAME_CONFIG.schoolName}</title>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
  <style>
    :root {
      --bg: #F6FAF7;
      --card: #FFFFFF;
      --border: #DCE8DF;
      --text: #0F172A;
      --muted: #475569;
      --emerald: #059669;
      --emerald-dark: #047857;
      --sky: #0284C7;
      --amber: #D97706;
      --danger: #DC2626;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .container { max-width: 980px; margin: 0 auto; padding: 16px; }
    header {
      background: var(--card);
      border-bottom: 1px solid var(--border);
      padding: 12px 16px;
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .header-inner {
      max-width: 980px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: 0 1px 3px rgba(15,23,42,0.04);
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 44px;
      padding: 10px 18px;
      border-radius: 12px;
      border: none;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
    }
    .btn-primary { background: var(--emerald); color: #fff; border-bottom: 4px solid var(--emerald-dark); }
    .btn-primary:disabled { background: #CBD5E1; border-bottom-color: #94A3B8; color: #64748B; cursor: not-allowed; }
    .btn-secondary { background: #F1F5F9; color: var(--text); border: 1px solid #CBD5E1; }
    .option-btn {
      width: 100%;
      text-align: left;
      padding: 14px 16px;
      min-height: 50px;
      border-radius: 12px;
      border: 2px solid #E2E8F0;
      background: #F8FAFC;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      margin-bottom: 10px;
    }
    .option-btn.selected { border-color: var(--emerald); background: #ECFDF5; }
    .option-btn.correct { border-color: var(--emerald); background: #D1FAE5; color: #064E3B; }
    .option-btn.wrong { border-color: var(--danger); background: #FEE2E2; color: #7F1D1D; }
    .input-field {
      width: 100%;
      min-height: 46px;
      padding: 10px 14px;
      border-radius: 12px;
      border: 2px solid #CBD5E1;
      font-size: 15px;
    }
    .progress-bar { height: 10px; background: #E2E8F0; border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--emerald); transition: width 0.3s ease; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .stat-box { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; }
    .feedback { padding: 14px; border-radius: 12px; margin-top: 12px; border: 2px solid; }
    .feedback.ok { background: #ECFDF5; border-color: #6EE7B7; color: #064E3B; }
    .feedback.bad { background: #FEF2F2; border-color: #FCA5A5; color: #7F1D1D; }
    @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div>
        <strong style="font-size:16px;">${GAME_CONFIG.appTitle}</strong>
        <div style="font-size:12px;color:#475569;">${GAME_CONFIG.schoolName} · ${GAME_CONFIG.biologistName}</div>
      </div>
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        <span id="hud-stats" style="font-size:13px;font-weight:700;">Skor: 0 · Streak: 0x · Nyawa: 3</span>
        <button type="button" id="btn-mute" class="btn btn-secondary" style="min-height:38px;padding:6px 12px;">Suara: Aktif</button>
        <button type="button" id="btn-reset" class="btn btn-secondary" style="min-height:38px;padding:6px 12px;">Mulai Ulang</button>
      </div>
    </div>
  </header>

  <main class="container" id="app-root"></main>

  <script>
    // =========================================================================
    // OBJEK KONFIGURASI GURU (EDIT SOAL, KUNCI, PENJELASAN, & ATURAN DI SINI)
    // =========================================================================
    const GAME_CONFIG = ${configJson};

    const STORAGE_KEY = 'krb_standalone_state_v1';
    const LEADERBOARD_KEY = 'krb_standalone_top5_v1';

    let audioCtx = null;
    let bgmAudio = null;
    let isMuted = false;

    function playTone(freq, dur, type) {
      if (isMuted) return;
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx && Ctx) audioCtx = new Ctx();
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = type || 'triangle';
        osc.frequency.value = freq;
        g.gain.setValueAtTime(0.08, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(g); g.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + dur + 0.02);
      } catch (e) {}
    }

    function startBgm() {
      try {
        if (!bgmAudio) {
          bgmAudio = new Audio(GAME_CONFIG.backgroundMusicUrl);
          bgmAudio.loop = true;
          bgmAudio.volume = 0.3;
        }
        bgmAudio.muted = isMuted;
        bgmAudio.play().catch(function(){});
      } catch (e) {}
    }

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    }

    let state = {
      studentName: '',
      studentClass: '7A',
      started: false,
      levelIdx: 0,
      qIdx: 0,
      lives: GAME_CONFIG.livesPerLevel,
      score: 0,
      streak: 0,
      maxStreak: 0,
      badges: [],
      levelResults: {},
      history: [],
      finished: false,
      shuffledQuestions: [],
      levelCorrect: 0,
      hintsUsed: 0,
      submitted: null,
      qStartTime: Date.now(),
      sim: { sunlight: 80, canopy: 70, pollution: 15, herbivore: 45 },
      simTouched: false,
      selectedOpt: '',
      shortVal: '',
      matchSlots: {},
      activeChip: null,
      orderList: []
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.studentName) state = Object.assign(state, parsed);
      }
    } catch (e) {}

    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function loadLevelQuestions(lvlIdx) {
      const lvl = GAME_CONFIG.levels[lvlIdx];
      state.levelIdx = lvlIdx;
      state.qIdx = 0;
      state.lives = GAME_CONFIG.livesPerLevel;
      state.levelCorrect = 0;
      state.shuffledQuestions = shuffle(lvl.challenges);
      prepareQuestion();
    }

    function prepareQuestion() {
      const q = state.shuffledQuestions[state.qIdx];
      state.submitted = null;
      state.hintsUsed = 0;
      state.qStartTime = Date.now();
      state.selectedOpt = '';
      state.shortVal = '';
      state.matchSlots = {};
      state.activeChip = null;
      state.simTouched = false;
      if (q && q.sliderPreset) {
        state.sim = {
          sunlight: q.sliderPreset.sunlight,
          canopy: q.sliderPreset.canopy,
          pollution: q.sliderPreset.pollution,
          herbivore: q.sliderPreset.herbivore
        };
      }
      if (q && q.orderItems) {
        state.orderList = shuffle(q.orderItems);
      }
    }

    function updateHud() {
      const mult = state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 1;
      document.getElementById('hud-stats').textContent =
        'Skor: ' + state.score + ' · Streak: ' + state.streak + ' (x' + mult + ') · Nyawa: ' + state.lives;
    }

    function computeMetrics(s) {
      const plant = Math.max(8, Math.min(100, Math.round(s.sunlight * 0.45 + s.canopy * 0.55 - Math.max(0, s.herbivore - 65) * 0.7 - s.pollution * 0.35)));
      const doVal = Math.max(1.2, Number((8.8 - s.pollution * 0.068 + s.canopy * 0.008).toFixed(1)));
      const temp = Number((25.2 + (s.sunlight/100)*3.1 - (s.canopy/100)*3.4 + (s.pollution/100)*4.8).toFixed(1));
      const co2 = Math.round(350 + s.pollution * 2.6 - s.canopy * 0.85);
      return { plant, doVal, temp, co2 };
    }

    function render() {
      updateHud();
      const root = document.getElementById('app-root');
      if (!state.started) {
        root.innerHTML =
          '<div class="card">' +
          '<div style="font-size:13px;color:#047857;font-weight:700;">' + GAME_CONFIG.gradeInfo + ' · ' + GAME_CONFIG.schoolName + '</div>' +
          '<h1 style="margin:6px 0 8px;">' + GAME_CONFIG.appTitle + '</h1>' +
          '<p style="color:#475569;margin-top:0;">Dipandu oleh Ahli Biologi <strong>' + GAME_CONFIG.biologistName + '</strong>. Jelajahi 5 level Kebun Raya Bogor, atur slider simulasi ekosistem, dan unduh laporan PDF belajarmu.</p>' +
          '<div class="grid-2" style="margin:14px 0;">' +
          '<div><label style="font-size:13px;font-weight:600;">Nama Lengkap Siswa</label><input id="in-name" class="input-field" placeholder="Contoh: Raka Pratama" value="' + (state.studentName || '') + '" /></div>' +
          '<div><label style="font-size:13px;font-weight:600;">Kelas</label><input id="in-class" class="input-field" value="' + (state.studentClass || '7A') + '" /></div>' +
          '</div>' +
          '<div id="name-err" style="color:#DC2626;font-size:13px;font-weight:600;margin-bottom:8px;"></div>' +
          '<button type="button" id="btn-start" class="btn btn-primary">Mulai Petualangan</button>' +
          '</div>';
        document.getElementById('btn-start').onclick = function() {
          const n = document.getElementById('in-name').value.trim();
          const c = document.getElementById('in-class').value.trim() || '7';
          if (!n) { document.getElementById('name-err').textContent = 'Mohon isi nama lengkap terlebih dahulu.'; return; }
          state.studentName = n;
          state.studentClass = c;
          state.started = true;
          startBgm();
          loadLevelQuestions(0);
          saveState();
          render();
        };
        return;
      }

      if (state.finished) {
        const wrong = state.history.filter(function(h) { return !h.isCorrect; });
        root.innerHTML =
          '<div class="card">' +
          '<h2>Selamat, ' + state.studentName + '! Ekspedisi Selesai</h2>' +
          '<p>Total Skor: <strong>' + state.score + ' Poin</strong> · Streak Terbaik: <strong>' + state.maxStreak + 'x</strong> · Lencana: <strong>' + state.badges.length + '</strong></p>' +
          '<p>Jumlah salah tercatat: ' + wrong.length + ' soal.</p>' +
          '<button type="button" id="btn-pdf" class="btn btn-primary">Unduh Laporan PDF</button>' +
          '</div>';
        document.getElementById('btn-pdf').onclick = downloadPdf;
        return;
      }

      const lvl = GAME_CONFIG.levels[state.levelIdx];
      const q = state.shuffledQuestions[state.qIdx];
      const pct = Math.round(((state.qIdx + (state.submitted ? 1 : 0)) / state.shuffledQuestions.length) * 100);

      let html =
        '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:#475569;margin-bottom:6px;">' +
        '<span><strong>Level ' + lvl.id + ':</strong> ' + lvl.title + '</span>' +
        '<span>Tantangan ' + (state.qIdx + 1) + '/' + state.shuffledQuestions.length + '</span>' +
        '</div>' +
        '<div class="progress-bar"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '</div>' +
        '<div class="card">' +
        '<div style="font-size:12px;color:#047857;font-weight:700;margin-bottom:6px;">' + q.concept + ' · ' + q.cognitiveLevel + '</div>' +
        '<h2 style="font-size:19px;margin:0 0 14px;">' + q.prompt + '</h2>';

      if (q.type === 'slider_predict' && q.sliderPreset) {
        const m = computeMetrics(state.sim);
        html +=
          '<div class="stat-box" style="margin-bottom:14px;">' +
          '<div style="font-size:12px;font-weight:700;color:#0369A1;margin-bottom:8px;">' + q.sliderPreset.instruction + '</div>' +
          '<div class="grid-2" style="margin-bottom:10px;">' +
          '<div class="stat-box">Produsen Hijau: <strong>' + m.plant + '%</strong></div>' +
          '<div class="stat-box">Oksigen Air (DO): <strong>' + m.doVal + ' mg/L</strong></div>' +
          '<div class="stat-box">Suhu Mikro: <strong>' + m.temp + '°C</strong></div>' +
          '<div class="stat-box">Kadar CO2: <strong>' + m.co2 + ' ppm</strong></div>' +
          '</div>' +
          '<label style="display:block;font-size:13px;font-weight:600;">Cahaya Matahari: <span id="v-sun">' + state.sim.sunlight + '%</span></label>' +
          '<input type="range" id="s-sun" min="0" max="100" value="' + state.sim.sunlight + '" style="width:100%;margin-bottom:8px;" />' +
          '<label style="display:block;font-size:13px;font-weight:600;">Tutupan Pohon: <span id="v-can">' + state.sim.canopy + '%</span></label>' +
          '<input type="range" id="s-can" min="0" max="100" value="' + state.sim.canopy + '" style="width:100%;margin-bottom:8px;" />' +
          '<label style="display:block;font-size:13px;font-weight:600;">Populasi Herbivora: <span id="v-her">' + state.sim.herbivore + '%</span></label>' +
          '<input type="range" id="s-her" min="0" max="100" value="' + state.sim.herbivore + '" style="width:100%;margin-bottom:8px;" />' +
          '<label style="display:block;font-size:13px;font-weight:600;">Limbah & Emisi: <span id="v-pol">' + state.sim.pollution + '%</span></label>' +
          '<input type="range" id="s-pol" min="0" max="100" value="' + state.sim.pollution + '" style="width:100%;" />' +
          '</div>';
      }

      if (q.type === 'mcq' || q.type === 'true_false' || q.type === 'slider_predict') {
        (q.options || []).forEach(function(opt) {
          let cls = 'option-btn';
          if (!state.submitted && state.selectedOpt === opt) cls += ' selected';
          if (state.submitted && opt === q.correctAnswer) cls += ' correct';
          if (state.submitted && state.selectedOpt === opt && opt !== q.correctAnswer) cls += ' wrong';
          html += '<button type="button" class="' + cls + '" data-opt="' + opt.replace(/"/g, '&quot;') + '">' + opt + '</button>';
        });
      } else if (q.type === 'short_answer') {
        html += '<input id="in-short" class="input-field" placeholder="' + (q.placeholder || 'Ketik jawaban...') + '" value="' + state.shortVal + '" ' + (state.submitted ? 'disabled' : '') + ' />';
      } else if (q.type === 'drag_order') {
        state.orderList.forEach(function(item, idx) {
          html +=
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border:1px solid #CBD5E1;border-radius:10px;margin-bottom:8px;">' +
            '<span><strong>' + (idx+1) + '.</strong> ' + item + '</span>' +
            (!state.submitted ? '<div><button type="button" class="btn btn-secondary" data-up="' + idx + '" style="min-height:34px;padding:4px 10px;">▲</button> <button type="button" class="btn btn-secondary" data-down="' + idx + '" style="min-height:34px;padding:4px 10px;">▼</button></div>' : '') +
            '</div>';
        });
      } else if (q.type === 'drag_match') {
        const used = Object.values(state.matchSlots);
        const avail = q.pairs.map(function(p){return p.right;}).filter(function(r){return used.indexOf(r) === -1;});
        if (!state.submitted) {
          html += '<div style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:8px;">';
          avail.forEach(function(r) {
            const act = state.activeChip === r;
            html += '<button type="button" class="btn ' + (act ? 'btn-primary' : 'btn-secondary') + '" data-chip="' + r.replace(/"/g, '&quot;') + '">' + r + '</button>';
          });
          html += '</div>';
        }
        q.pairs.forEach(function(p) {
          html +=
            '<div class="stat-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
            '<span>' + p.left + '</span>' +
            '<button type="button" class="btn btn-secondary" data-slot="' + p.id + '">' + (state.matchSlots[p.id] || 'Klik untuk pasang') + '</button>' +
            '</div>';
        });
      }

      if (!state.submitted) {
        html +=
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:10px;flex-wrap:wrap;">' +
          '<button type="button" id="btn-hint" class="btn btn-secondary">Petunjuk (' + state.hintsUsed + '/2)</button>' +
          '<button type="button" id="btn-submit" class="btn btn-primary">Kirim Jawaban</button>' +
          '</div>';
        if (state.hintsUsed > 0) {
          html += '<div style="margin-top:10px;padding:10px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;font-size:13px;">';
          for (var hi = 0; hi < state.hintsUsed; hi++) html += '<div><strong>Petunjuk ' + (hi+1) + ':</strong> ' + q.hints[hi] + '</div>';
          html += '</div>';
        }
      } else {
        html +=
          '<div class="feedback ' + (state.submitted.isCorrect ? 'ok' : 'bad') + '">' +
          '<strong>' + (state.submitted.isCorrect ? 'BENAR!' : 'KURANG TEPAT!') + '</strong> ' + q.explanation +
          '</div>' +
          '<div style="margin-top:12px;text-align:right;"><button type="button" id="btn-next" class="btn btn-primary">Lanjutkan</button></div>';
      }

      html += '</div>';
      root.innerHTML = html;

      // Bind events
      document.querySelectorAll('[data-opt]').forEach(function(btn) {
        btn.onclick = function() {
          if (state.submitted) return;
          state.selectedOpt = btn.getAttribute('data-opt');
          render();
        };
      });

      const inShort = document.getElementById('in-short');
      if (inShort) inShort.oninput = function(e) { state.shortVal = e.target.value; };

      document.querySelectorAll('[data-up]').forEach(function(b) {
        b.onclick = function() {
          const i = Number(b.getAttribute('data-up'));
          if (i > 0) { const t = state.orderList[i-1]; state.orderList[i-1] = state.orderList[i]; state.orderList[i] = t; render(); }
        };
      });
      document.querySelectorAll('[data-down]').forEach(function(b) {
        b.onclick = function() {
          const i = Number(b.getAttribute('data-down'));
          if (i < state.orderList.length - 1) { const t = state.orderList[i+1]; state.orderList[i+1] = state.orderList[i]; state.orderList[i] = t; render(); }
        };
      });
      document.querySelectorAll('[data-chip]').forEach(function(b) {
        b.onclick = function() { state.activeChip = b.getAttribute('data-chip'); render(); };
      });
      document.querySelectorAll('[data-slot]').forEach(function(b) {
        b.onclick = function() {
          if (state.submitted) return;
          const id = b.getAttribute('data-slot');
          if (state.activeChip) { state.matchSlots[id] = state.activeChip; state.activeChip = null; }
          else { delete state.matchSlots[id]; }
          render();
        };
      });

      ['sun', 'can', 'her', 'pol'].forEach(function(k) {
        const el = document.getElementById('s-' + k);
        if (el) el.oninput = function(e) {
          const val = Number(e.target.value);
          if (k === 'sun') state.sim.sunlight = val;
          if (k === 'can') state.sim.canopy = val;
          if (k === 'her') state.sim.herbivore = val;
          if (k === 'pol') state.sim.pollution = val;
          state.simTouched = true;
          render();
        };
      });

      const btnHint = document.getElementById('btn-hint');
      if (btnHint) btnHint.onclick = function() {
        if (state.hintsUsed < 2) { state.hintsUsed++; render(); }
      };

      const btnSub = document.getElementById('btn-submit');
      if (btnSub) btnSub.onclick = function() {
        let isCorrect = false, stu = '', cor = '';
        if (q.type === 'mcq' || q.type === 'true_false' || q.type === 'slider_predict') {
          if (!state.selectedOpt) return;
          isCorrect = state.selectedOpt === q.correctAnswer;
          stu = state.selectedOpt; cor = q.correctAnswer;
        } else if (q.type === 'short_answer') {
          if (!state.shortVal.trim()) return;
          const norm = state.shortVal.trim().toLowerCase();
          isCorrect = q.acceptedAnswers.map(function(a){return a.toLowerCase();}).indexOf(norm) !== -1;
          stu = state.shortVal; cor = q.acceptedAnswers[0];
        } else if (q.type === 'drag_order') {
          isCorrect = q.orderItems.every(function(it, i){ return state.orderList[i] === it; });
          stu = state.orderList.join(' -> '); cor = q.orderItems.join(' -> ');
        } else if (q.type === 'drag_match') {
          if (!q.pairs.every(function(p){ return !!state.matchSlots[p.id]; })) return;
          isCorrect = q.pairs.every(function(p){ return state.matchSlots[p.id] === p.right; });
          stu = 'Pasangan siswa'; cor = 'Pasangan kunci';
        }
        state.submitted = { isCorrect: isCorrect };
        if (isCorrect) {
          playTone(660, 0.2, 'triangle');
          state.streak++;
          if (state.streak > state.maxStreak) state.maxStreak = state.streak;
          const mult = state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 1;
          state.score += GAME_CONFIG.basePoints * mult;
          state.levelCorrect++;
        } else {
          playTone(210, 0.22, 'sawtooth');
          state.streak = 0;
          state.lives = Math.max(0, state.lives - 1);
        }
        state.history.push({ levelId: lvl.id, concept: q.concept, prompt: q.prompt, studentAnswer: stu, correctAnswer: cor, explanation: q.explanation, isCorrect: isCorrect });
        saveState();
        render();
      };

      const btnNext = document.getElementById('btn-next');
      if (btnNext) btnNext.onclick = function() {
        if (state.lives === 0) {
          alert('Nyawa habis! Level diulang dengan soal acak agar kamu makin paham.');
          loadLevelQuestions(state.levelIdx);
          saveState(); render(); return;
        }
        if (state.qIdx + 1 < state.shuffledQuestions.length) {
          state.qIdx++;
          prepareQuestion();
        } else {
          const pctPass = (state.levelCorrect / state.shuffledQuestions.length) * 100;
          if (pctPass >= GAME_CONFIG.passThresholdPercent) {
            state.levelResults[lvl.id] = { correctCount: state.levelCorrect, totalCount: state.shuffledQuestions.length };
            if (state.levelIdx + 1 < GAME_CONFIG.levels.length) {
              loadLevelQuestions(state.levelIdx + 1);
            } else {
              state.finished = true;
            }
          } else {
            alert('Skor benar belum mencapai ' + GAME_CONFIG.passThresholdPercent + '%. Mari ulangi level ini!');
            loadLevelQuestions(state.levelIdx);
          }
        }
        saveState(); render();
      };
    }

    function downloadPdf() {
      if (!window.jspdf) { alert('Library PDF belum termuat.'); return; }
      const doc = new window.jspdf.jsPDF();
      doc.setFontSize(14);
      doc.text('Laporan Hasil Belajar IPA — ' + GAME_CONFIG.schoolName, 14, 18);
      doc.setFontSize(10);
      doc.text('Nama: ' + state.studentName + ' | Kelas: ' + state.studentClass, 14, 28);
      doc.text('Total Skor: ' + state.score + ' Poin | Tanggal: ' + new Date().toLocaleDateString('id-ID'), 14, 35);
      let y = 46;
      state.history.filter(function(h){ return !h.isCorrect; }).forEach(function(h, i) {
        if (y > 270) { doc.addPage(); y = 18; }
        const lines = doc.splitTextToSize((i+1) + '. ' + h.prompt + ' | Kunci: ' + h.correctAnswer + ' | Pembahasan: ' + h.explanation, 180);
        doc.text(lines, 14, y);
        y += lines.length * 5 + 4;
      });
      doc.save('Hasil_' + GAME_CONFIG.topicFileSlug + '_' + state.studentName.replace(/\\s+/g, '_') + '.pdf');
    }

    document.getElementById('btn-mute').onclick = function() {
      isMuted = !isMuted;
      if (bgmAudio) bgmAudio.muted = isMuted;
      this.textContent = isMuted ? 'Suara: Bisu' : 'Suara: Aktif';
    };
    document.getElementById('btn-reset').onclick = function() {
      if (confirm('Yakin ingin memulai ulang permainan dari awal?')) {
        try { localStorage.removeItem(STORAGE_KEY); } catch(e){}
        location.reload();
      }
    };

    render();
  <\/script>
</body>
</html>`;
}

export function downloadStandaloneHtmlFile() {
  const html = buildStandaloneHtmlString();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Simulasi_Kebun_Raya_Bogor_SMPN10_Jember.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

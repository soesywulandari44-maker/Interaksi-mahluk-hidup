import { jsPDF } from 'jspdf';
import { GAME_CONFIG } from '../config/gameConfig';
import type { GameState } from '../types/gameState';

export function downloadStudentPdfReport(state: GameState) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const maxTextWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > 276) {
      doc.addPage();
      y = 18;
    }
  };

  // Header Banner
  doc.setFillColor(5, 150, 105);
  doc.rect(0, 0, pageWidth, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('LAPORAN HASIL BELAJAR IPA — KEBUN RAYA BOGOR', margin, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(
    `${GAME_CONFIG.schoolName} · ${GAME_CONFIG.gradeInfo} · Pemandu: ${GAME_CONFIG.biologistName}`,
    margin,
    20
  );

  y = 38;
  doc.setTextColor(15, 23, 42);

  // Student Identity Box
  const nowStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Nama Siswa : ${state.studentName || 'Peserta Didik'}`, margin, y);
  doc.text(`Kelas : ${state.studentClass || '7'}`, margin + 105, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Topik : ${GAME_CONFIG.topicTitle}`, margin, y);
  y += 6;
  doc.text(`Tanggal Selesai : ${nowStr}`, margin, y);
  doc.text(`Total Skor : ${state.score} Poin (Streak Maks: ${state.maxStreak})`, margin + 105, y);

  y += 10;
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Badges Earned
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Lencana yang Diraih:', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const badgeNames =
    state.badges.length > 0
      ? state.badges
          .map((id) => GAME_CONFIG.badges.find((b) => b.id === id)?.name || id)
          .join(', ')
      : 'Belum ada lencana yang diraih.';
  const badgeLines = doc.splitTextToSize(badgeNames, maxTextWidth);
  doc.text(badgeLines, margin, y);
  y += badgeLines.length * 5 + 5;

  // Summary per Level
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Ringkasan Hasil Per Level:', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  GAME_CONFIG.levels.forEach((lvl) => {
    ensureSpace(8);
    const prog = state.levelResults[lvl.id];
    const starsStr = prog ? `${prog.stars}/3 Bintang` : 'Belum selesai';
    const accuracyStr = prog ? `${prog.correctCount}/${prog.totalCount} Benar` : '-';
    doc.text(
      `Level ${lvl.id}: ${lvl.title} — ${starsStr} (${accuracyStr})`,
      margin + 2,
      y
    );
    y += 5.5;
  });

  y += 5;
  ensureSpace(16);

  // Concept Mastery & Remedial Advice
  const conceptStats: Record<string, { correct: number; total: number }> = {};
  state.history.forEach((rec) => {
    if (!conceptStats[rec.concept]) {
      conceptStats[rec.concept] = { correct: 0, total: 0 };
    }
    conceptStats[rec.concept].total += 1;
    if (rec.isCorrect) conceptStats[rec.concept].correct += 1;
  });

  const weakConcepts = Object.entries(conceptStats)
    .filter(([, s]) => s.total > 0 && s.correct / s.total < 0.7)
    .map(([c]) => c);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Saran Konsep yang Perlu Diulang:', margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const advice =
    weakConcepts.length > 0
      ? `Disarankan mengulang materi: ${weakConcepts.join(', ')}.`
      : 'Sangat baik! Seluruh konsep utama telah dikuasai dengan akurasi >= 70%.';
  const adviceLines = doc.splitTextToSize(advice, maxTextWidth);
  doc.text(adviceLines, margin, y);
  y += adviceLines.length * 5 + 6;

  // Wrong Answers & Explanations
  const wrongAnswers = state.history.filter((h) => !h.isCorrect);
  ensureSpace(14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Daftar Soal yang Salah & Pembahasannya (${wrongAnswers.length} soal):`, margin, y);
  y += 6;

  if (wrongAnswers.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text('Luar biasa! Tidak ada jawaban yang salah pada percobaan tercatat.', margin, y);
  } else {
    wrongAnswers.forEach((item, idx) => {
      ensureSpace(26);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      const qLines = doc.splitTextToSize(`${idx + 1}. [Level ${item.levelId} · ${item.concept}] ${item.prompt}`, maxTextWidth);
      doc.text(qLines, margin, y);
      y += qLines.length * 4.5 + 1;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      const ansLines = doc.splitTextToSize(
        `Jawabanmu: ${item.studentAnswer} | Kunci: ${item.correctAnswer}`,
        maxTextWidth
      );
      doc.text(ansLines, margin + 2, y);
      y += ansLines.length * 4.2 + 1;

      const expLines = doc.splitTextToSize(`Pembahasan: ${item.explanation}`, maxTextWidth);
      doc.text(expLines, margin + 2, y);
      y += expLines.length * 4.2 + 4;
    });
  }

  const cleanStudentName = (state.studentName || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');
  const fileName = `Hasil_${GAME_CONFIG.topicFileSlug}_${cleanStudentName}.pdf`;
  doc.save(fileName);
}

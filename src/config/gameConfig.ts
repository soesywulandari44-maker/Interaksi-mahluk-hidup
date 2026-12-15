/**
 * ============================================================================
 * KONFIGURASI UTAMA MEDIA PEMBELAJARAN INTERAKTIF (MUDAH DIEDIT GURU)
 * ============================================================================
 * Guru dapat mengubah nama sekolah, ambang lulus, jumlah nyawa, poin,
 * dan seluruh bank soal/jawaban/penjelasan di objek GAME_CONFIG di bawah ini.
 */

export type ChallengeType =
  | 'mcq'
  | 'true_false'
  | 'drag_match'
  | 'drag_order'
  | 'short_answer'
  | 'slider_predict';

export type ConceptTag =
  | 'Satuan Ekosistem'
  | 'Komponen Biotik & Abiotik'
  | 'Pola Interaksi & Simbiosis'
  | 'Rantai Makanan & Aliran Energi'
  | 'Perubahan Lingkungan & Pencemaran'
  | 'Pemanasan Global & Konservasi';

export type VisualSceneType =
  | 'gerbang_kebun_raya'
  | 'kolam_teratai'
  | 'anggrek_kenari'
  | 'bunga_lebah'
  | 'rantai_makanan'
  | 'sungai_ciliwung'
  | 'kubah_iklim';

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface SliderPreset {
  sunlight: number; // 0 - 100 %
  canopy: number; // 0 - 100 %
  pollution: number; // 0 - 100 %
  herbivore: number; // 0 - 100 %
  focusSlider: 'sunlight' | 'canopy' | 'pollution' | 'herbivore';
  instruction: string;
  targetMin?: number;
  targetMax?: number;
}

export interface ChallengeItem {
  id: string;
  type: ChallengeType;
  concept: ConceptTag;
  cognitiveLevel: 'Mengingat' | 'Memahami' | 'Menerapkan' | 'Menganalisis' | 'Mengevaluasi';
  scene: VisualSceneType;
  prompt: string;
  // For 'mcq' and 'slider_predict' and 'true_false'
  options?: string[];
  correctAnswer?: string;
  // For 'drag_match'
  pairs?: MatchPair[];
  // For 'drag_order'
  orderItems?: string[]; // Correct order from index 0 -> end
  // For 'short_answer'
  acceptedAnswers?: string[];
  placeholder?: string;
  // For 'slider_predict'
  sliderPreset?: SliderPreset;
  // Pedagogical support
  hints: [string, string];
  explanation: string;
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  locationName: string;
  learningGoal: string;
  mascotGreeting: string;
  challenges: ChallengeItem[];
}

export interface BadgeConfig {
  id: string;
  name: string;
  description: string;
  icon: 'compass' | 'flame' | 'microscope' | 'shield' | 'crown';
}

export interface GameConfig {
  appTitle: string;
  topicTitle: string;
  topicFileSlug: string;
  gradeInfo: string;
  schoolName: string;
  durationLabel: string;
  biologistName: string;
  biologistRole: string;
  biologistPhotoUrl: string;
  backgroundMusicUrl: string;
  passThresholdPercent: number;
  livesPerLevel: number;
  basePoints: number;
  maxSpeedBonus: number;
  speedBonusWindowSec: number;
  hintPenalty: number;
  badges: BadgeConfig[];
  levels: LevelConfig[];
}

export const GAME_CONFIG: GameConfig = {
  appTitle: 'Petualangan Ekosistem Kebun Raya Bogor',
  topicTitle: 'Interaksi Makhluk Hidup & Pelestarian Lingkungan',
  topicFileSlug: 'Interaksi_Makhluk_Hidup',
  gradeInfo: 'IPA SMP Kelas 7 · Fase D (Kurikulum Merdeka)',
  schoolName: 'SMP Negeri 10 Jember',
  durationLabel: '3 JP (±120 Menit)',
  biologistName: 'Jenaira Rivani Habibah',
  biologistRole: 'Ahli Biologi & Pemandu Ekspedisi',
  biologistPhotoUrl: '/assets/aistudio/Pelajaran_Interaksi_pada_Makhluk_Hidup_234fe019.png',
  backgroundMusicUrl: '/assets/aistudio/Cinta_-_Vina_Panduwinata._Karaoke_60ec0f59.mp3',
  passThresholdPercent: 60, // Minimal 60% benar (4 dari 6 tantangan per level)
  livesPerLevel: 3,
  basePoints: 10,
  maxSpeedBonus: 5,
  speedBonusWindowSec: 18,
  hintPenalty: 2,
  badges: [
    {
      id: 'pemula',
      name: 'Penjelajah Gerbang Bogor',
      description: 'Menyelesaikan Level 1 dan memahami komponen ekosistem.',
      icon: 'compass',
    },
    {
      id: 'streak5',
      name: 'Rantai Emas (Streak 5)',
      description: 'Menjawab 5 tantangan benar berturut-turut tanpa putus.',
      icon: 'flame',
    },
    {
      id: 'tanpa_salah',
      name: 'Ahli Ekologi Teliti',
      description: 'Menuntaskan satu level dengan 3 bintang (tanpa kehilangan nyawa).',
      icon: 'microscope',
    },
    {
      id: 'penjaga_sungai',
      name: 'Penjaga Sungai Ciliwung',
      description: 'Menaklukkan analisis pencemaran lingkungan di Level 4.',
      icon: 'shield',
    },
    {
      id: 'master_bogor',
      name: 'Master Ekosistem Kebun Raya',
      description: 'Menuntaskan seluruh 5 level petualangan konservasi.',
      icon: 'crown',
    },
  ],
  levels: [
    // =========================================================================
    // LEVEL 1: SATUAN & KOMPONEN EKOSISTEM
    // =========================================================================
    {
      id: 1,
      title: 'Gerbang Satuan & Komponen Ekosistem',
      subtitle: 'Mengenal individu, populasi, komunitas, biotik, dan abiotik',
      locationName: 'Pelataran Rusa & Kolam Gunting Kebun Raya Bogor',
      learningGoal: 'Mengidentifikasi satuan-satuan ekosistem serta komponen biotik dan abiotik.',
      mascotGreeting:
        'Selamat datang di Kebun Raya Bogor! Saya Jenaira Rivani Habibah. Ayo amati makhluk hidup dan lingkungan tak hidup di sekitar gerbang utama!',
      challenges: [
        {
          id: 'L1-Q1',
          type: 'mcq',
          concept: 'Satuan Ekosistem',
          cognitiveLevel: 'Memahami',
          scene: 'gerbang_kebun_raya',
          prompt:
            'Di padang rumput Istana Bogor terlihat 12 ekor rusa tutul (Axis axis) yang sedang merumput bersama pada waktu yang sama. Kumpulan rusa sejenis tersebut disebut...',
          options: ['Individu', 'Populasi', 'Komunitas', 'Biosfer'],
          correctAnswer: 'Populasi',
          hints: [
            'Perhatikan bahwa semua organisme yang dihitung adalah satu jenis (rusa tutul saja).',
            'Kumpulan individu sejenis yang menempati area tertentu pada waktu yang sama adalah...',
          ],
          explanation:
            'Populasi adalah kumpulan individu sejenis (satu spesies) yang hidup bersama di suatu wilayah dan waktu tertentu, seperti 12 ekor rusa tutul di taman.',
        },
        {
          id: 'L1-Q2',
          type: 'drag_match',
          concept: 'Komponen Biotik & Abiotik',
          cognitiveLevel: 'Mengingat',
          scene: 'kolam_teratai',
          prompt:
            'Pasangkan objek pengamatan di Kolam Teratai Kebun Raya Bogor dengan jenis komponen ekosistem yang tepat!',
          pairs: [
            { id: 'p1', left: 'Teratai Raksasa (Victoria amazonica)', right: 'Komponen Biotik (Produsen)' },
            { id: 'p2', left: 'Cahaya Matahari & Suhu Udara', right: 'Komponen Abiotik' },
            { id: 'p3', left: 'Bakteri Pengurai Lumpur', right: 'Komponen Biotik (Dekomposer)' },
          ],
          hints: [
            'Komponen biotik adalah semua makhluk hidup, sedangkan abiotik adalah faktor fisik/kimia tak hidup.',
            'Tumbuhan teratai berfotosintesis (produsen), bakteri mengurai sisa organik (dekomposer).',
          ],
          explanation:
            'Teratai (produsen) dan bakteri pengurai (dekomposer) adalah komponen biotik karena merupakan makhluk hidup, sedangkan cahaya matahari dan suhu merupakan komponen abiotik.',
        },
        {
          id: 'L1-Q3',
          type: 'drag_order',
          concept: 'Satuan Ekosistem',
          cognitiveLevel: 'Memahami',
          scene: 'gerbang_kebun_raya',
          prompt:
            'Urutkan satuan organisasi kehidupan dalam ekosistem berikut dari tingkatan PALING SEDERHANA hingga PALING KOMPLEKS!',
          orderItems: [
            'Seekor kupu-kupu sayap burung (Individu)',
            'Sekelompok kupu-kupu di taman bunga (Populasi)',
            'Kupu-kupu, lebah, dan tumbuhan berbunga bersama (Komunitas)',
            'Seluruh makhluk hidup berinteraksi dengan air, tanah, & cahaya (Ekosistem)',
          ],
          hints: [
            'Mulailah dari satu makhluk hidup tunggal, lalu kumpulan yang sejenis.',
            'Ekosistem merupakan tingkat tertinggi di daftar ini karena menggabungkan komunitas (biotik) dan abiotik.',
          ],
          explanation:
            'Hierarki satuan ekosistem dari terkecil hingga terbesar adalah Individu → Populasi → Komunitas → Ekosistem.',
        },
        {
          id: 'L1-Q4',
          type: 'true_false',
          concept: 'Satuan Ekosistem',
          cognitiveLevel: 'Menerapkan',
          scene: 'kolam_teratai',
          prompt:
            'Pernyataan: "Gabungan 5 ekor ikan koi, 3 ekor katak sawah, dan 10 tumbuhan teratai di Kolam Gunting disebut satu POPULASI." Benar atau Salah?',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Salah',
          hints: [
            'Apakah ikan koi, katak sawah, dan tumbuhan teratai termasuk satu spesies yang sama?',
            'Jika terdiri atas beberapa populasi spesies berbeda yang hidup bersama, itu disebut komunitas.',
          ],
          explanation:
            'Salah! Ikan koi, katak, dan teratai adalah spesies yang berbeda-beda, sehingga kumpulan beberapa populasi berbeda jenis di satu tempat disebut KOMUNITAS, bukan populasi.',
        },
        {
          id: 'L1-Q5',
          type: 'mcq',
          concept: 'Komponen Biotik & Abiotik',
          cognitiveLevel: 'Menerapkan',
          scene: 'gerbang_kebun_raya',
          prompt:
            'Seorang siswa SMP Negeri 10 Jember mencatat hasil observasi: (1) pH tanah 6,5; (2) cacing tanah; (3) kelembapan udara 82%; (4) jamur kayu. Manakah yang seluruhnya merupakan komponen ABIOTIK?',
          options: ['(1) dan (3)', '(2) dan (4)', '(1) dan (2)', '(3) dan (4)'],
          correctAnswer: '(1) dan (3)',
          hints: [
            'Cari faktor fisik atau kimia lingkungan yang tidak bernyawa.',
            'Cacing tanah (hewan) dan jamur kayu (fungi) adalah makhluk hidup (biotik).',
          ],
          explanation:
            'Derajat keasaman (pH) tanah dan kelembapan udara adalah faktor abiotik, sedangkan cacing tanah dan jamur kayu termasuk komponen biotik.',
        },
        {
          id: 'L1-Q6',
          type: 'short_answer',
          concept: 'Komponen Biotik & Abiotik',
          cognitiveLevel: 'Mengingat',
          scene: 'kolam_teratai',
          prompt:
            'Tumbuhan hijau di Kebun Raya Bogor mampu membuat makanannya sendiri melalui fotosintesis dengan bantuan cahaya matahari. Berdasarkan perannya, tumbuhan hijau disebut...',
          acceptedAnswers: ['produsen', 'autotrof', 'komponen produsen'],
          placeholder: 'Ketik satu kata peran ekosistem (contoh: konsumen)...',
          hints: [
            'Organisme yang memproduksi senyawa organik/makanan bagi dirinya dan organisme lain.',
            'Dimulai dengan huruf P... (lawan kata dari konsumen).',
          ],
          explanation:
            'Tumbuhan hijau berperan sebagai PRODUSEN (organisme autotrof) karena menghasilkan energi kimia berupa glukosa melalui fotosintesis.',
        },
      ],
    },

    // =========================================================================
    // LEVEL 2: POLA INTERAKSI & SIMBIOSIS FLORA-FAUNA
    // =========================================================================
    {
      id: 2,
      title: 'Lab Terbuka — Interaksi & Simbiosis',
      subtitle: 'Membedakan kompetisi, predasi, dan 3 jenis simbiosis',
      locationName: 'Taman Anggrek & Pohon Kenari Raksasa',
      learningGoal: 'Mengidentifikasi berbagai pola interaksi antar makhluk hidup dalam ekosistem.',
      mascotGreeting:
        'Bagus sekali! Di bawah kanopi Pohon Kenari ini ada banyak makhluk hidup yang saling berinteraksi. Hati-hati, jangan tertukar antara anggrek dan benalu ya!',
      challenges: [
        {
          id: 'L2-Q1',
          type: 'mcq',
          concept: 'Pola Interaksi & Simbiosis',
          cognitiveLevel: 'Menerapkan',
          scene: 'anggrek_kenari',
          prompt:
            'Anggrek bulan (Phalaenopsis) menempel pada batang pohon kenari tinggi agar mendapat cahaya matahari yang cukup, sementara ia tetap berfotosintesis sendiri dan tidak mengambil air/hara dari batang kenari. Pola interaksi ini adalah...',
          options: [
            'Simbiosis Komensalisme',
            'Simbiosis Parasitisme',
            'Simbiosis Mutualisme',
            'Kompetisi',
          ],
          correctAnswer: 'Simbiosis Komensalisme',
          hints: [
            'Anggrek diuntungkan karena mendapat tempat & cahaya matahari. Bagaimana nasib pohon kenari?',
            'Karena anggrek hijau memiliki klorofil sendiri, pohon kenari tidak dirugikan maupun diuntungkan.',
          ],
          explanation:
            'Anggrek pada pohon inang merupakan simbiosis KOMENSALISME: anggrek mendapat tempat tumbuh dan akses cahaya, sedangkan pohon kenari tidak dirugikan (berbeda dengan benalu!).',
        },
        {
          id: 'L2-Q2',
          type: 'true_false',
          concept: 'Pola Interaksi & Simbiosis',
          cognitiveLevel: 'Memahami',
          scene: 'anggrek_kenari',
          prompt:
            'Pernyataan: "Benalu yang menempel pada dahan pohon mangga dan menyerap air serta mineral dari jaringan pembuluh inangnya termasuk simbiosis parasitisme." Benar atau Salah?',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
          hints: [
            'Benalu menggunakan akar isap (haustorium) untuk mengambil air & mineral dari pohon inang.',
            'Jika satu pihak untung dan inangnya dirugikan karena kehilangan nutrisi, itu disebut parasitisme.',
          ],
          explanation:
            'Benar! Benalu merugikan pohon inang dengan menyerap air dan garam mineral dari xilem inang, sehingga termasuk simbiosis parasitisme.',
        },
        {
          id: 'L2-Q3',
          type: 'drag_match',
          concept: 'Pola Interaksi & Simbiosis',
          cognitiveLevel: 'Memahami',
          scene: 'bunga_lebah',
          prompt:
            'Cocokkan pasangan makhluk hidup di Kebun Raya Bogor berikut dengan pola interaksinya yang tepat!',
          pairs: [
            { id: 'm1', left: 'Lebah madu mengisap nektar & membantu penyerbukan bunga', right: 'Simbiosis Mutualisme' },
            { id: 'm2', left: 'Elang Jawa memangsa tikus pohon di hutan taman', right: 'Predasi' },
            { id: 'm3', left: 'Dua pohon muda berebut cahaya matahari di lantai hutan', right: 'Kompetisi' },
          ],
          hints: [
            'Lebah dan bunga sama-sama untung; elang dan tikus adalah pemangsa dan mangsa.',
            'Perebutan sumber daya terbatas (cahaya, air, ruang) antar organisme disebut kompetisi.',
          ],
          explanation:
            'Lebah-bunga saling menguntungkan (mutualisme), elang memangsa tikus (predasi), dan perebutan cahaya antar tanaman adalah kompetisi.',
        },
        {
          id: 'L2-Q4',
          type: 'mcq',
          concept: 'Pola Interaksi & Simbiosis',
          cognitiveLevel: 'Menganalisis',
          scene: 'bunga_lebah',
          prompt:
            'Bakteri Rhizobium hidup di dalam bintil akar tanaman kacang-kacangan (polong-polongan) dengan cara mengikat nitrogen udara menjadi nutrisi tumbuhan, sedangkan bakteri mendapat tempat tinggal dan gula. Interaksi ini disebut...',
          options: [
            'Simbiosis Mutualisme',
            'Simbiosis Komensalisme',
            'Simbiosis Parasitisme',
            'Netralisme',
          ],
          correctAnswer: 'Simbiosis Mutualisme',
          hints: [
            'Cek keuntungan kedua belah pihak: apakah tanaman mendapat nitrogen dan bakteri mendapat makanan?',
            'Kedua organisme saling memberi manfaat untuk bertahan hidup.',
          ],
          explanation:
            'Ini adalah simbiosis MUTUALISME karena tanaman polong mendapat senyawa nitrogen yang dibutuhkan untuk tumbuh, dan bakteri Rhizobium mendapat energi (glukosa) serta habitat terlindung.',
        },
        {
          id: 'L2-Q5',
          type: 'mcq',
          concept: 'Pola Interaksi & Simbiosis',
          cognitiveLevel: 'Menerapkan',
          scene: 'gerbang_kebun_raya',
          prompt:
            'Di sebuah padang rumput Kebun Raya, populasi rusa dan kelinci sama-sama memakan jenis rumput muda yang jumlahnya terbatas saat musim kemarau. Hubungan antara rusa dan kelinci tersebut adalah...',
          options: ['Kompetisi', 'Predasi', 'Komensalisme', 'Parasitisme'],
          correctAnswer: 'Kompetisi',
          hints: [
            'Rusa dan kelinci tidak saling memangsa dan tidak hidup menempel satu sama lain.',
            'Mereka memperebutkan sumber makanan yang sama (rumput muda).',
          ],
          explanation:
            'Hubungan antara dua spesies yang bersaing memperebutkan sumber daya terbatas yang sama (makanan/ruang/cahaya) adalah KOMPETISI.',
        },
        {
          id: 'L2-Q6',
          type: 'short_answer',
          concept: 'Pola Interaksi & Simbiosis',
          cognitiveLevel: 'Mengingat',
          scene: 'anggrek_kenari',
          prompt:
            'Hubungan makan dan dimakan di mana satu hewan bertindak sebagai pemangsa (predator) dan hewan lain sebagai mangsa disebut...',
          acceptedAnswers: ['predasi', 'interaksi predasi'],
          placeholder: 'Ketik nama pola interaksinya...',
          hints: [
            'Kata ini berasal dari kata "predator".',
            'Terdiri dari 7 huruf, berakhiran "-si".',
          ],
          explanation:
            'Interaksi antara pemangsa (predator) dan hewan yang dimangsa (prey) disebut PREDASI.',
        },
      ],
    },

    // =========================================================================
    // LEVEL 3: RANTAI MAKANAN & SLIDER EKOSISTEM
    // =========================================================================
    {
      id: 3,
      title: 'Taman Rantai Makanan & Slider Ekosistem',
      subtitle: 'Menyelidiki aliran energi dan saling ketergantungan biotik',
      locationName: 'Lembah Taman Astrid Kebun Raya Bogor',
      learningGoal: 'Menganalisis rantai makanan dan dampak perubahan populasi dengan slider simulasi.',
      mascotGreeting:
        'Sekarang kita masuk ke zona simulasi! Coba geser slider ekosistem di layar, amati reaksi diorama 3D Kebun Raya, lalu prediksi dampaknya secara ilmiah!',
      challenges: [
        {
          id: 'L3-Q1',
          type: 'drag_order',
          concept: 'Rantai Makanan & Aliran Energi',
          cognitiveLevel: 'Menerapkan',
          scene: 'rantai_makanan',
          prompt:
            'Susunlah urutan RANTAI MAKANAN di Taman Kebun Raya Bogor berikut sesuai arah aliran energi (tanda panah "dimakan oleh") dari Produsen hingga Pengurai!',
          orderItems: [
            'Rumput & Daun Muda (Produsen)',
            'Belalang Hijau (Konsumen I / Herbivora)',
            'Burung Kutilang (Konsumen II / Karnivora)',
            'Elang Jawa (Konsumen Puncak)',
            'Jamur & Bakteri Tanah (Dekomposer)',
          ],
          hints: [
            'Aliran energi selalu dimulai dari organisme yang dapat berfotosintesis (produsen).',
            'Di akhir rantai makanan, sisa organisme mati diuraikan kembali ke tanah oleh dekomposer.',
          ],
          explanation:
            'Rantai makanan yang benar mengikuti aliran energi: Produsen (Rumput) → Konsumen I (Belalang) → Konsumen II (Burung Kutilang) → Konsumen Puncak (Elang Jawa) → Dekomposer (Jamur & Bakteri).',
        },
        {
          id: 'L3-Q2',
          type: 'slider_predict',
          concept: 'Rantai Makanan & Aliran Energi',
          cognitiveLevel: 'Menganalisis',
          scene: 'rantai_makanan',
          prompt:
            'Uji Simulasi! Geser Slider "Cahaya Matahari" ke arah RENDAH (≤ 25%) lalu amati kondisi tanaman dan hewan di diorama 3D Kebun Raya. Apa dampak paling tepat jika cahaya matahari berkurang drastis?',
          sliderPreset: {
            sunlight: 85,
            canopy: 70,
            pollution: 10,
            herbivore: 45,
            focusSlider: 'sunlight',
            instruction: 'Geser Slider Cahaya Matahari hingga ≤ 25% untuk mengamati dampak pada produsen & rantai makanan!',
            targetMin: 0,
            targetMax: 25,
          },
          options: [
            'Laju fotosintesis produsen turun, sehingga energi yang tersedia bagi herbivora dan karnivora ikut berkurang',
            'Populasi konsumen puncak langsung meningkat tajam karena tidak silau cahaya matahari',
            'Tumbuhan tetap tumbuh subur tanpa cahaya karena memperoleh energi dari tanah saja',
            'Semua bakteri dekomposer berubah menjadi tumbuhan produsen baru',
          ],
          correctAnswer:
            'Laju fotosintesis produsen turun, sehingga energi yang tersedia bagi herbivora dan karnivora ikut berkurang',
          hints: [
            'Perhatikan indikator Keanekaragaman & Keseimbangan Rantai Makanan saat cahaya diturunkan.',
            'Matahari adalah sumber energi utama produsen untuk fotosintesis; jika produsen terganggu, seluruh tingkat trofik terdampak.',
          ],
          explanation:
            'Cahaya matahari merupakan komponen abiotik utama bagi fotosintesis produsen. Jika cahaya menurun drastis, produksi makanan berkurang sehingga konsumen tingkat I hingga konsumen puncak kekurangan energi.',
        },
        {
          id: 'L3-Q3',
          type: 'slider_predict',
          concept: 'Rantai Makanan & Aliran Energi',
          cognitiveLevel: 'Menganalisis',
          scene: 'rantai_makanan',
          prompt:
            'Geser Slider "Populasi Herbivora (Rusa & Belalang)" hingga TINGGI (≥ 80%) di diorama 3D. Apa konsekuensi ekologis jika herbivora membludak sementara predator (Elang/Harimau) tidak ada?',
          sliderPreset: {
            sunlight: 80,
            canopy: 65,
            pollution: 10,
            herbivore: 35,
            focusSlider: 'herbivore',
            instruction: 'Geser Slider Populasi Herbivora ke ≥ 80% dan amati kondisi vegetasi produsen!',
            targetMin: 80,
            targetMax: 100,
          },
          options: [
            'Tumbuhan produsen terkuras habis (overgrazing), lalu populasi herbivora ikut merosot karena kelaparan',
            'Tumbuhan produsen semakin rimbun karena sering dimakan daunnya hingga habis',
            'Kualitas air Sungai Ciliwung menjadi jauh lebih jernih dan kaya ikan',
            'Tidak terjadi perubahan apa pun pada ekosistem karena rumput tidak terhubung dengan hewan',
          ],
          correctAnswer:
            'Tumbuhan produsen terkuras habis (overgrazing), lalu populasi herbivora ikut merosot karena kelaparan',
          hints: [
            'Amati apakah rumput dan semak di diorama tetap lebat saat herbivora mencapai 80–100%.',
            'Dalam jaring makanan, jika pemakan tumbuhan terlalu banyak tanpa pengendali predator, tanaman akan habis lebih cepat daripada tumbuhnya.',
          ],
          explanation:
            'Ledakan populasi herbivora tanpa pengendalian predator menyebabkan penggembalaan berlebih (overgrazing). Akibatnya produsen menurun tajam dan akhirnya herbivora juga kelaparan.',
        },
        {
          id: 'L3-Q4',
          type: 'true_false',
          concept: 'Rantai Makanan & Aliran Energi',
          cognitiveLevel: 'Memahami',
          scene: 'rantai_makanan',
          prompt:
            'Pernyataan: "Pada diagram rantai makanan: Padi → Tikus → Ular → Elang, arah panah berarti aliran energi berpindah dari Padi menuju Elang, dan energi yang tersisa di Elang lebih sedikit dibanding energi total di Padi." Benar atau Salah?',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
          hints: [
            'Ingat aturan piramida energi: setiap naik satu tingkat trofik, sebagian besar energi dilepas sebagai panas/respirasi.',
            'Hanya sekitar 10% energi yang diteruskan ke tingkat trofik berikutnya.',
          ],
          explanation:
            'Benar! Tanda panah menunjukkan aliran energi ("dimakan oleh"). Karena sebagian besar energi dipakai untuk aktivitas hidup dan panas, energi di tingkat konsumen puncak jauh lebih kecil dibanding produsen.',
        },
        {
          id: 'L3-Q5',
          type: 'mcq',
          concept: 'Rantai Makanan & Aliran Energi',
          cognitiveLevel: 'Memahami',
          scene: 'rantai_makanan',
          prompt:
            'Apa peran terpenting dekomposer (jamur dan bakteri pengurai) jika suatu hari seluruh dekomposer lenyap dari Kebun Raya Bogor?',
          options: [
            'Sampah organik/serasah menumpuk dan unsur hara tidak kembali ke tanah untuk diserap tumbuhan',
            'Hewan karnivora langsung berubah memakan batu dan pasir',
            'Tumbuhan tidak perlu lagi melakukan fotosintesis untuk tumbuh',
            'Cahaya matahari berhenti menyinari Kebun Raya Bogor',
          ],
          correctAnswer:
            'Sampah organik/serasah menumpuk dan unsur hara tidak kembali ke tanah untuk diserap tumbuhan',
          hints: [
            'Pikirkan fungsi pengurai terhadap daun gugur dan bangkai hewan di lantai hutan.',
            'Pengurai mendaur ulang materi organik menjadi mineral anorganik penyubur tanah.',
          ],
          explanation:
            'Dekomposer menguraikan sisa makhluk hidup mati menjadi zat hara anorganik (nitrat, fosfat) di tanah. Tanpa dekomposer, siklus materi berhenti dan tanah menjadi miskin hara.',
        },
        {
          id: 'L3-Q6',
          type: 'short_answer',
          concept: 'Rantai Makanan & Aliran Energi',
          cognitiveLevel: 'Mengingat',
          scene: 'rantai_makanan',
          prompt:
            'Gabungan dari beberapa rantai makanan yang saling berhubungan dan membentuk pola kompleks dalam satu ekosistem disebut ... makanan.',
          acceptedAnswers: ['jaring', 'jaring-jaring', 'jaring jaring'],
          placeholder: 'Ketik kata yang tepat (contoh: piramida)...',
          hints: [
            'Bentuknya bercabang-cabang seperti jala laba-laba.',
            'Sering disebut ...-jaring makanan.',
          ],
          explanation:
            'Sekumpulan rantai makanan yang saling tumpang tindih dan terhubung dalam ekosistem membentuk JARING-JARING makanan.',
        },
      ],
    },

    // =========================================================================
    // LEVEL 4: SUNGAI CILIWUNG — AKTIVITAS MANUSIA & PENCEMARAN
    // =========================================================================
    {
      id: 4,
      title: 'Sungai Ciliwung — Pencemaran Lingkungan',
      subtitle: 'Mengidentifikasi aktivitas manusia dan dampak polusi air, tanah, udara',
      locationName: 'Tepian Sungai Ciliwung di Tengah Kebun Raya Bogor',
      learningGoal: 'Mengidentifikasi aktivitas manusia yang mengubah lingkungan serta macam dan dampak pencemaran.',
      mascotGreeting:
        'Waspada! Sungai Ciliwung membelah Kebun Raya Bogor. Mari periksa bagaimana aktivitas manusia memengaruhi kejernihan air, oksigen terlarut, dan tanah di sekitarnya.',
      challenges: [
        {
          id: 'L4-Q1',
          type: 'slider_predict',
          concept: 'Perubahan Lingkungan & Pencemaran',
          cognitiveLevel: 'Menganalisis',
          scene: 'sungai_ciliwung',
          prompt:
            'Geser Slider "Limbah & Emisi Manusia" hingga TINGGI (≥ 75%) dan perhatikan nilai Oksigen Terlarut (DO) Sungai Ciliwung di panel pemantau. Mengapa populasi ikan menurun tajam saat limbah organik/deterjen meningkat?',
          sliderPreset: {
            sunlight: 75,
            canopy: 55,
            pollution: 15,
            herbivore: 40,
            focusSlider: 'pollution',
            instruction: 'Geser Slider Limbah & Emisi ke ≥ 75% untuk mengamati penurunan Oksigen Terlarut (DO) Sungai Ciliwung!',
            targetMin: 75,
            targetMax: 100,
          },
          options: [
            'Penguraian limbah oleh bakteri menghabiskan oksigen terlarut (DO) dan memicu eutrofikasi sehingga ikan mati lemas',
            'Limbah deterjen menambah kadar oksigen murni di dasar sungai secara berlebihan',
            'Ikan bermigrasi menjadi hewan darat yang hidup di pohon kenari',
            'Limbah plastik berubah menjadi makanan bergizi tinggi bagi telur ikan',
          ],
          correctAnswer:
            'Penguraian limbah oleh bakteri menghabiskan oksigen terlarut (DO) dan memicu eutrofikasi sehingga ikan mati lemas',
          hints: [
            'Lihat angka DO (mg/L) pada panel simulasi ketika tingkat pencemaran dinaikkan.',
            'Bakteri pengurai limbah organik menggunakan banyak oksigen terlarut di air (DO anjlok).',
          ],
          explanation:
            'Limbah organik dan fosfat deterjen memicu ledakan alga (eutrofikasi) dan aktivitas bakteri pengurai yang mengonsumsi oksigen terlarut (DO). Akibatnya ikan kekurangan oksigen dan mati.',
        },
        {
          id: 'L4-Q2',
          type: 'mcq',
          concept: 'Perubahan Lingkungan & Pencemaran',
          cognitiveLevel: 'Memahami',
          scene: 'sungai_ciliwung',
          prompt:
            'Permukaan danau tampak tertutup lapisan lumut dan eceng gondok hijau pekat akibat limpasan pupuk pertanian (nitrat & fosfat) dari hulu. Fenomena pencemaran air ini dinamakan...',
          options: ['Eutrofikasi', 'Reboisasi', 'Photosynthesis', 'Transpirasi'],
          correctAnswer: 'Eutrofikasi',
          hints: [
            'Terjadi pengayaan nutrien (pupuk nitrat/fosfat) di perairan yang membuat tanaman air tumbuh tak terkendali.',
            'Istilah ilmiahnya diawali huruf E... dan berakhir "-fikasi".',
          ],
          explanation:
            'Eutrofikasi adalah pencemaran air akibat kelebihan nutrien (nitrat dan fosfat dari pupuk/deterjen) sehingga alga/eceng gondok tumbuh meledak dan menutupi cahaya matahari ke dasar perairan.',
        },
        {
          id: 'L4-Q3',
          type: 'drag_match',
          concept: 'Perubahan Lingkungan & Pencemaran',
          cognitiveLevel: 'Menerapkan',
          scene: 'sungai_ciliwung',
          prompt:
            'Pasangkan aktivitas manusia berikut dengan jenis pencemaran serta dampak utamanya yang tepat!',
          pairs: [
            { id: 'c1', left: 'Membuang sampah plastik & baterai bekas di tanah taman', right: 'Pencemaran Tanah (logam berat & mikroplastik)' },
            { id: 'c2', left: 'Asap knalpot kendaraan padat & pembakaran sampah terbuka', right: 'Pencemaran Udara (CO, PM2.5, & hujan asam)' },
            { id: 'c3', left: 'Pembuangan limbah cair pabrik & deterjen ke aliran sungai', right: 'Pencemaran Air (penurunan oksigen terlarut)' },
          ],
          hints: [
            'Cocokkan media yang tercemar: tanah, udara, atau air.',
            'Baterai mengandung logam berat berbahaya bagi kesuburan tanah dan cacing tanah.',
          ],
          explanation:
            'Plastik dan baterai mencemari tanah dalam jangka panjang, asap kendaraan/pembakaran mencemari udara, sedangkan limbah cair/deterjen merusak ekosistem air.',
        },
        {
          id: 'L4-Q4',
          type: 'true_false',
          concept: 'Perubahan Lingkungan & Pencemaran',
          cognitiveLevel: 'Memahami',
          scene: 'sungai_ciliwung',
          prompt:
            'Pernyataan: "Penebangan hutan di daerah resapan air hulu Bogor secara liar dapat meningkatkan risiko banjir bandang serta hilangnya keanekaragaman hayati di hilir." Benar atau Salah?',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Benar',
          hints: [
            'Ingat fungsi akar pohon dalam menahan air hujan dan mencegah erosi tanah.',
            'Tanpa tutupan pohon, air hujan langsung mengalir cepat di permukaan membawa lumpur.',
          ],
          explanation:
            'Benar! Akar pepohonan berfungsi menyerap dan menahan air hujan di tanah. Hilangnya hutan hulu mengurangi daya serap tanah sehingga memicu erosi, banjir, dan hilangnya habitat.',
        },
        {
          id: 'L4-Q5',
          type: 'mcq',
          concept: 'Perubahan Lingkungan & Pencemaran',
          cognitiveLevel: 'Menganalisis',
          scene: 'sungai_ciliwung',
          prompt:
            'Seorang warga menemukan ikan besar di hilir sungai tercemar mengandung konsentrasi merkuri jauh lebih tinggi daripada plankton yang dimakannya. Peristiwa penumpukan zat pencemar pada rantai makanan ini disebut...',
          options: [
            'Biomagnifikasi (akumulasi berjenjang)',
            'Simbiosis mutualisme',
            'Evaporasi air sungai',
            'Metamorfosis sempurna',
          ],
          correctAnswer: 'Biomagnifikasi (akumulasi berjenjang)',
          hints: [
            'Racun yang tidak bisa terurai ikut berpindah dan makin pekat di tingkat konsumen lebih tinggi.',
            'Kata kuncinya berarti "pembesaran biologis" (bio + magnifikasi).',
          ],
          explanation:
            'Biomagnifikasi adalah peningkatan konsentrasi zat beracun (seperti merkuri atau pestisida DDT) secara berlipat ganda pada tingkat trofik yang semakin tinggi dalam rantai makanan.',
        },
        {
          id: 'L4-Q6',
          type: 'short_answer',
          concept: 'Perubahan Lingkungan & Pencemaran',
          cognitiveLevel: 'Menerapkan',
          scene: 'sungai_ciliwung',
          prompt:
            'Prinsip pengelolaan sampah ramah lingkungan yang terdiri atas Reduce (kurangi), Reuse (pakai ulang), dan satu lagi yang berarti mendaur ulang disebut...',
          acceptedAnswers: ['recycle', 'daur ulang'],
          placeholder: 'Ketik istilah R ketiga (bahasa Inggris/Indonesia)...',
          hints: [
            'Bagian dari gerakan 3R: Reduce, Reuse, ...',
            'Mengolah kembali sampah kertas/plastik menjadi produk baru.',
          ],
          explanation:
            'Prinsip 3R terdiri atas Reduce (mengurangi), Reuse (menggunakan kembali), dan RECYCLE (mendaur ulang) untuk menekan timbulan sampah di lingkungan.',
        },
      ],
    },

    // =========================================================================
    // LEVEL 5: KUBAH KACA IKLIM — PEMANASAN GLOBAL & KONSERVASI
    // =========================================================================
    {
      id: 5,
      title: 'Kubah Iklim — Pemanasan Global & Konservasi',
      subtitle: 'Menyelamatkan paru-paru kota dan kestabilan iklim Bumi',
      locationName: 'Pusat Konservasi Tumbuhan & Kubah Iklim Bogor',
      learningGoal: 'Menjelaskan penyebab dan dampak pemanasan global serta aksi mitigasi lingkungan.',
      mascotGreeting:
        'Misi Terakhir! Kebun Raya Bogor berperan penting sebagai penyerap karbon dan paru-paru kota. Mari buktikan kemampuanmu menjaga kestabilan iklim Bumi!',
      challenges: [
        {
          id: 'L5-Q1',
          type: 'slider_predict',
          concept: 'Pemanasan Global & Konservasi',
          cognitiveLevel: 'Mengevaluasi',
          scene: 'kubah_iklim',
          prompt:
            'Uji Simulasi Iklim! Turunkan Slider "Tutupan Pohon Kanopi" menjadi ≤ 20% dan naikkan "Limbah & Emisi" menjadi ≥ 80%. Amati suhu rata-rata & kadar CO2 diorama. Mengapa tutupan pohon di Kebun Raya penting untuk mengerem pemanasan global?',
          sliderPreset: {
            sunlight: 85,
            canopy: 75,
            pollution: 20,
            herbivore: 45,
            focusSlider: 'canopy',
            instruction: 'Turunkan Tutupan Pohon Kanopi ke ≤ 20% (dan amati suhu mikro + CO2 saat kanopi menipis)!',
            targetMin: 0,
            targetMax: 20,
          },
          options: [
            'Pohon menyerap gas rumah kaca CO2 untuk fotosintesis dan menurunkan suhu lingkungan melalui naungan serta transpirasi',
            'Pohon menghasilkan gas metana dan karbon dioksida dalam jumlah raksasa di siang hari',
            'Penebangan pohon mempertebal lapisan es di kutub secara langsung',
            'Tutupan pohon hanya berfungsi memperindah foto tanpa dampak iklim sama sekali',
          ],
          correctAnswer:
            'Pohon menyerap gas rumah kaca CO2 untuk fotosintesis dan menurunkan suhu lingkungan melalui naungan serta transpirasi',
          hints: [
            'Ingat bahan baku gas yang diserap daun hijau selama fotosintesis di siang hari.',
            'Berkurangnya hutan/pohon membuat konsentrasi CO2 di atmosfer meningkat sehingga panas matahari terperangkap.',
          ],
          explanation:
            'Pepohonan bertindak sebagai penyerap karbon (carbon sink) yang mengikat CO2 melalui fotosintesis serta menyejukkan suhu mikro kota. Tanpa tutupan hijau, gas rumah kaca meningkat dan memicu pemanasan global.',
        },
        {
          id: 'L5-Q2',
          type: 'mcq',
          concept: 'Pemanasan Global & Konservasi',
          cognitiveLevel: 'Memahami',
          scene: 'kubah_iklim',
          prompt:
            'Gas rumah kaca utama yang meningkat drastis akibat pembakaran batu bara, minyak bumi, dan BBM kendaraan bermotor sehingga memerangkap radiasi panas inframerah di atmosfer adalah...',
          options: [
            'Karbon dioksida (CO2)',
            'Gas Nitrogen (N2)',
            'Gas Argon (Ar)',
            'Uap Helium (He)',
          ],
          correctAnswer: 'Karbon dioksida (CO2)',
          hints: [
            'Gas ini dihasilkan dari pembakaran bahan bakar fosil dan pernapasan, serta diserap tumbuhan.',
            'Rumus kimianya terdiri dari 1 atom karbon dan 2 atom oksigen.',
          ],
          explanation:
            'Karbon dioksida (CO2) merupakan kontributor antropogenik terbesar peningkatan efek rumah kaca yang memicu pemanasan global. Nitrogen (78% atmosfer) bukan gas rumah kaca.',
        },
        {
          id: 'L5-Q3',
          type: 'true_false',
          concept: 'Pemanasan Global & Konservasi',
          cognitiveLevel: 'Menganalisis',
          scene: 'kubah_iklim',
          prompt:
            'Pernyataan: "Efek rumah kaca sebenarnya berbahaya secara mutlak; jika tidak ada efek rumah kaca sama sekali di atmosfer, suhu Bumi akan tetap nyaman seperti sekarang." Benar atau Salah?',
          options: ['Benar', 'Salah'],
          correctAnswer: 'Salah',
          hints: [
            'Bandingkan efek rumah kaca alami dengan peningkatan efek rumah kaca (pemanasan global).',
            'Tanpa efek rumah kaca alami sama sekali, suhu rata-rata Bumi akan turun menjadi sekitar -18°C (membeku!).',
          ],
          explanation:
            'Salah! Efek rumah kaca ALAMI sangat dibutuhkan agar Bumi cukup hangat (~15°C) untuk kehidupan. Masalah pemanasan global terjadi karena KELEBIHAN gas rumah kaca akibat ulah manusia.',
        },
        {
          id: 'L5-Q4',
          type: 'drag_match',
          concept: 'Pemanasan Global & Konservasi',
          cognitiveLevel: 'Menerapkan',
          scene: 'kubah_iklim',
          prompt:
            'Pasangkan sumber/dampak pemanasan global berikut dengan penjelasan ilmiah yang sesuai!',
          pairs: [
            { id: 'g1', left: 'Mencairnya es di kutub & pemuaian air laut', right: 'Kenaikan permukaan air laut dan banjir pesisir' },
            { id: 'g2', left: 'Pembusukan sampah organik di TPA & peternakan', right: 'Emisi gas metana (CH4) yang kuat menahan panas' },
            { id: 'g3', left: 'Naiknya suhu air laut secara berkepanjangan', right: 'Pemutihan terumbu karang (coral bleaching)' },
          ],
          hints: [
            'Gas metana (CH4) sering muncul dari pembusukan anaerob di timbunan sampah dan limbah ternak.',
            'Es kutub yang mencair menambah volume air samudra global.',
          ],
          explanation:
            'Pencairan es menaikkan permukaan laut, pembusukan anaerob menghasilkan gas metana (CH4), dan kenaikan suhu laut memicu pemutihan terumbu karang.',
        },
        {
          id: 'L5-Q5',
          type: 'mcq',
          concept: 'Pemanasan Global & Konservasi',
          cognitiveLevel: 'Mengevaluasi',
          scene: 'kubah_iklim',
          prompt:
            'Siswa SMP Negeri 10 Jember ingin merancang aksi nyata untuk mengurangi jejak karbon sekolah. Manakah kombinasi tindakan mitigasi pemanasan global yang PALING efektif?',
          options: [
            'Menghemat listrik, berjalan/bersepeda jarak dekat, menanam pohon peneduh, dan memilah sampah organik menjadi kompos',
            'Membakar semua daun gugur di halaman sekolah setiap sore agar halaman bersih',
            'Menyalakan pendingin ruangan (AC) dengan pintu terbuka lebar agar udara luar ikut dingin',
            'Memperbanyak penggunaan plastik sekali pakai di kantin sekolah',
          ],
          correctAnswer:
            'Menghemat listrik, berjalan/bersepeda jarak dekat, menanam pohon peneduh, dan memilah sampah organik menjadi kompos',
          hints: [
            'Hindari aktivitas yang membakar sampah atau memboroskan energi listrik fosil.',
            'Kompos mencegah metana dari timbunan sampah tertutup, sementara pohon menyerap CO2.',
          ],
          explanation:
            'Efisiensi energi listrik, transportasi rendah emisi, penghijauan, dan pengomposan sampah organik secara langsung menurunkan emisi CO2 dan CH4.',
        },
        {
          id: 'L5-Q6',
          type: 'short_answer',
          concept: 'Pemanasan Global & Konservasi',
          cognitiveLevel: 'Mengingat',
          scene: 'kubah_iklim',
          prompt:
            'Upaya penanaman kembali hutan atau lahan gundul dengan pepohonan untuk memulihkan ekosistem dan menyerap karbon disebut...',
          acceptedAnswers: ['reboisasi', 'penghijauan kembali'],
          placeholder: 'Ketik istilah pelestarian hutan...',
          hints: [
            'Kata ini berawalan "re-" yang berarti kembali.',
            'Sering disebut bersama "penghijauan", terdiri dari 9 huruf: re...si.',
          ],
          explanation:
            'REBOISASI adalah penanaman kembali kawasan hutan yang telah gundul agar fungsi ekologi, penyerapan CO2, dan resapan air pulih kembali.',
        },
      ],
    },
  ],
};

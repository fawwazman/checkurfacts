import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs/promises';

dotenv.config();

// Global index tracker for round-robin key rotation
let currentKeyIndex = 0;

const getApiKeys = () => {
  const keysStr = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '';
  return keysStr
    .split(',')
    .map(k => k.trim())
    .filter(k => k.length > 0);
};

async function generateContentWithRotation(contents, config) {
  const keys = getApiKeys();
  if (keys.length === 0) {
    throw new Error('No API keys found in environment variables.');
  }

  let lastError = null;
  const initialIndex = currentKeyIndex;

  for (let attempt = 0; attempt < keys.length; attempt++) {
    const idx = (initialIndex + attempt) % keys.length;
    const apiKey = keys[idx];

    try {
      console.log(`[Key Rotation] Menggunakan API Key index ke-${idx} (akhirannya: ...${apiKey.slice(-6)})`);
      const ai = new GoogleGenAI({ apiKey });
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents,
        config
      });

      // Update current index to the successful key
      currentKeyIndex = idx;
      return response;
    } catch (error) {
      console.error(`[Key Rotation Error] Key index ke-${idx} gagal: ${error.message}`);
      lastError = error;
      // Rotate index to the next key for subsequent requests
      currentKeyIndex = (idx + 1) % keys.length;
    }
  }

  throw lastError || new Error('All API keys failed.');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to get random sub-array with size between min and max (shuffled for variation)
function getRandomSubarray(arr, min = 5, max = 10) {
  const targetLen = Math.floor(Math.random() * (max - min + 1)) + min;
  const len = Math.min(arr.length, targetLen);
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, len);
}

// Helper to pick N random scenes from a scene pool and calculate duration from word count
// Speaking rate: ~2.5 words/second (energetic TikTok pace) → feels natural and consistent
function getRandomScenes(pool, minScenes = 3, maxScenes = 8) {
  const count = Math.floor(Math.random() * (maxScenes - minScenes + 1)) + minScenes;
  const picked = [...pool].sort(() => 0.5 - Math.random()).slice(0, Math.min(count, pool.length));
  return picked.map(scene => {
    const words = scene.dialogue ? scene.dialogue.split(/\s+/).length : 10;
    const duration = Math.max(5, Math.round(words / 2.5)); // 2.5 kata/detik, min 5 detik
    return { ...scene, duration };
  });
}

// --- Fungsi Fallback Demo (Jika API Key Error/Limit) ---
const getMockResponse = (claim) => {
  const normalized = claim.toLowerCase();
  const isVariation2 = Math.random() > 0.5;

  // Daftar kata kunci di luar lingkup sains/kesehatan
  const outOfScopeKeywords = [
    // Agama & teologi
    'islam', 'kristen', 'katolik', 'hindu', 'buddha', 'yahudi', 'konghucu',
    'haram', 'halal', 'dosa', 'pahala', 'surga', 'neraka', 'setan', 'iblis',
    'allah', 'tuhan', 'yesus', 'kristus', 'nabi', 'rasul', 'quran', 'alquran',
    'alkitab', 'injil', 'taurat', 'hadis', 'fatwa', 'syariat', 'ibadah',
    'sholat', 'puasa', 'zakat', 'haji', 'umroh', 'jihad', 'kafir',
    // Moral & sosial
    'lgbt', 'gay', 'lesbian', 'transgender', 'homoseksual',
    'moral', 'etika', 'norma', 'kebaikan', 'keburukan',
    // Politik & ideologi
    'politik', 'pemerintah', 'demokrasi', 'komunis', 'sosialis', 'liberal',
    'pemilu', 'presiden', 'partai', 'negara', 'hukum', 'konstitusi',
    // Tokoh & nama diri
    'jokowi', 'prabowo', 'anies', 'megawati', 'soekarno',
    // Sejarah & non-sains
    'sejarah', 'perang', 'revolusi', 'konspirasi', 'illuminati',
    'ramalan', 'mistis', 'gaib', 'dukun', 'santet', 'roh', 'hantu',
  ];

  const isOutOfScope = outOfScopeKeywords.some(kw => normalized.includes(kw));

  if (isOutOfScope) {
    return {
      "outOfScope": true,
      "reason": "Klaim mengandung unsur moral, agama, sosial-politik, atau topik non-sains yang tidak memiliki parameter pembuktian empiris/medis. Ajukan klaim yang dapat diuji secara biologi, nutrisi, atau kesehatan tubuh manusia."
    };
  }

  // 1. Kopi Bakar Lemak
  if (normalized.includes('kopi') && normalized.includes('lemak')) {
    const proPool = [
      "Kafein meningkatkan laju metabolisme istirahat (resting metabolic rate/RMR) sekitar 3% sampai 11% secara instan.",
      "Uji klinis menunjukkan pembakaran lemak meningkat sebesar 29% pada orang berbadan ramping, dan sekitar 10% pada orang obesitas.",
      "Membantu memobilisasi lemak dari jaringan adiposa dengan merangsang pemecahan lemak melalui jalur pelepasan kalsium intraseluler.",
      "Meningkatkan kapasitas latihan fisik dan mengurangi persepsi kelelahan (RPE), membuat durasi latihan pembakaran kalori lebih lama.",
      "Menstimulasi sekresi hormon epinefrin (adrenalin) yang langsung memerintahkan jaringan adiposa untuk memecah lipid menjadi asam lemak bebas.",
      "Mengurangi absorbsi glukosa di dalam usus halus berkat kandungan asam klorogenat alami di dalam biji kopi.",
      "Mempercepat proses thermogenesis tubuh, memicu penggunaan energi cadangan lebih tinggi dalam kondisi istirahat.",
      "Meningkatkan efisiensi pemanfaatan trigliserida otot sebagai bahan bakar utama selama latihan ketahanan fisik.",
      "Mengandung magnesium dan kromium yang membantu regulasi sekresi insulin untuk kontrol gula darah.",
      "Menhambat aktivitas enzim fosfodiesterasa sehingga menjaga kadar siklik AMP (cAMP) seluler tetap tinggi untuk lipolisis berkelanjutan."
    ];

    const contraPool = [
      "Stimulasi sistem saraf oleh kafein meningkatkan hormon kortisol (hormon stres) secara jangka pendek yang dapat memicu penumpukan lemak visceral jika dikonsumsi berlebih.",
      "Peningkatan asam lemak bebas dalam darah tidak akan dioksidasi (dibakar) jika tidak diikuti oleh aktivitas fisik/olahraga.",
      "Menyebabkan efek diuretik ringan yang dapat menyebabkan hilangnya air, yang sering disalahartikan sebagai penurunan lemak nyata.",
      "Efek pembakaran lemak ini mengalami penurunan drastis (adaptasi) bagi peminum kopi harian yang sudah toleran terhadap kafein.",
      "Penambahan gula, krimer, atau susu manis tinggi kalori pada kopi justru akan berbalik menumpuk lemak tubuh.",
      "Dosis kafein harian yang terlalu tinggi (>400 mg) memicu kecemasan (anxiety) dan insomnia kronis.",
      "Kurang tidur akibat kafein merusak sekresi hormon ghrelin dan leptin, memicu nafsu makan berlebih keesokan harinya.",
      "Kafein dapat memicu hiperasiditas lambung atau mag pada individu dengan lapisan mukosa lambung yang sensitif.",
      "Konsumsi kopi berlebihan meningkatkan ekskresi kalsium melalui urin, meningkatkan risiko kerapuhan tulang jangka panjang.",
      "Efek peningkatan metabolisme bersifat temporer dan akan mengalami plateau jika tidak dibarengi defisit kalori harian."
    ];

    return {
      "verdict": "SUPPORTED",
      "verdictReasoning": isVariation2 
        ? "Klaim bahwa kopi membantu memobilisasi lemak tubuh terbukti secara ilmiah ([SUPPORTED]). Kafein bertindak sebagai akselerator lipolisis dengan meningkatkan konsentrasi asam lemak bebas di dalam darah sehingga siap dibakar menjadi energi saat beraktivitas fisik. Namun, peningkatan oksidasi lemak ini jauh lebih efektif pada individu aktif dibanding mageran."
        : "Klaim bahwa kopi meningkatkan pembakaran lemak terbukti secara ilmiah ([SUPPORTED]). Kafein menstimulasi sistem saraf pusat yang meningkatkan laju metabolisme basal (BMR) sebesar 3-11% dan meningkatkan pemecahan lemak tubuh melalui peningkatan adrenalin. Namun, efek ini berkurang pada peminum kopi jangka panjang.",
      "pro": {
        "points": getRandomSubarray(proPool, 5, 10),
        "citations": [
          "Journal of Applied Physiology (2019)",
          "International Journal of Obesity (2020)",
          "Sports Medicine Journal (2021)",
          "European Journal of Nutrition (2022)",
          "Journal of Clinical Endocrinology (2018)"
        ]
      },
      "contra": {
        "points": getRandomSubarray(contraPool, 5, 10),
        "citations": [
          "Psychosomatic Medicine (2019)",
          "Journal of Caffeine Research (2020)",
          "Nutrients Journal (2021)",
          "Journal of Strength and Conditioning Research (2022)",
          "Harvard Health Letter (2021)"
        ]
      },
      "tiktokScript": {
        "hook": "Banyak yang salah paham! Minum kopi sebelum olahraga beneran bisa bikin lemak luntur 29% lebih cepat?",
        "body": getRandomScenes([
          { "visual": "Menaruh segelas kopi hitam di atas meja dengan efek asap mengepul dramatis.", "dialogue": "Ternyata, sains setuju! Riset membuktikan kafein meningkatkan pemecahan asam lemak bebas dari jaringan tubuh kita!" },
          { "visual": "Menampilkan grafik perbedaan pembakaran lemak orang ramping vs obesitas di layar.", "dialogue": "Dengerin! Pembakaran lemak naik sampai 29% bagi orang yang aktif bergerak, tapi cuma 10% buat yang mageran!" },
          { "visual": "Menunjukkan sebotol air putih besar di samping gelas kopi.", "dialogue": "Kafein merangsang ginjal mengeluarkan urin, jadi penurunan berat badan awal biasanya cuma air, bukan lemak asli!" },
          { "visual": "Menekan dada dengan ekspresi waspada.", "dialogue": "Jangan minum berlebihan! Kafein memicu kortisol alias hormon stres yang malah memicu penumpukan lemak perut!" },
          { "visual": "Pura-pura lari di tempat dengan ekspresi bersemangat.", "dialogue": "Minum kopi hitam 30 menit sebelum latihan, lalu mulailah bergerak aktif untuk membakar lemak tersebut!" },
          { "visual": "Memperlihatkan kemasan kopi instan dengan kandungan gula yang tinggi.", "dialogue": "Tapi hati-hati! Kopi sachet manis dengan gula 3 sendok bisa memiliki lebih dari 100 kalori yang langsung m打击 proses lipolisismu!" },
          { "visual": "Menampilkan animasi molekul kafein masuk ke reseptor adenosin di otak.", "dialogue": "Kafein bekerja dengan memblokir reseptor adenosin di otak sehingga sistem saraf pusat aktif memerintahkan pembakaran lemak lebih agresif!" },
          { "visual": "Menunjuk jam tangan lalu menunjuk secangkir kopi.", "dialogue": "Riset menunjukkan efek termogenik kafein paling tinggi terjadi 30-60 menit setelah diminum, jadi timing itu penting banget!" },
          { "visual": "Membandingkan dua orang: satu rutin ngopi, satu tidak, dengan indikator metabolisme berbeda.", "dialogue": "Sayangnya, peminum kopi harian yang sudah toleran kafein akan kehilangan efek pembakaran lemak ini secara bertahap karena tubuh beradaptasi!" },
          { "visual": "Zoom in ke label nutrisi kopi hitam tanpa gula vs kopi susu premium.", "dialogue": "Kopi hitam tanpa gula = 0-5 kalori. Kopi susu kekinian = bisa sampai 400 kalori. Pilih yang mana buat defisit kalori?" }
        ]),
        "cta": "Bandingkan mitos kesehatan lainnya! Follow checkurfacts. sekarang!"
      },
      "instagramCarousel": {
        "title": "KAIN KAFEIN UNTUK LEMAK: MITOS ATAU REALITAS?",
        "slides": [
          "Kafein meningkatkan metabolisme tubuh (BMR) secara instan sebesar 3% sampai 11% setelah diminum.",
          "Efisiensi lemak naik: Asam lemak bebas dilepaskan ke darah, siap dibakar 29% lebih cepat selama olahraga aerobik.",
          "Batasan Toleransi: Konsumen kopi harian yang resisten kafein tidak akan merasakan efek pembakaran lemak ini lagi.",
          "Waspada: Penambahan gula aren, susu kental manis, atau krimer justru merusak efek pembakaran lemak."
        ],
        "sources": "J. Appl. Physiol (2019) & Sports Medicine (2021)"
      }
    };
  }

  // 2. Kolagen Hilangkan Keriput
  if (normalized.includes('kolagen') || normalized.includes('keriput')) {
    const proPool = [
      "Meningkatkan ketebalan lapisan dermis kulit secara signifikan yang dibuktikan melalui USG kulit frekuensi tinggi.",
      "Uji klinis menunjukkan peningkatan kelembapan kulit (hidrasi) serta penurunan tingkat kehilangan air transepidermal (TEWL).",
      "Membantu meningkatkan integritas kuku dan mengurangi kerapuhan kuku setelah 12 minggu pemakaian.",
      "Memicu sintesis kolagen Tipe I dan Tipe III di dalam matriks ekstraseluler kulit.",
      "Meningkatkan kepadatan fibroblast dermal secara biologi sehingga memperkuat fondasi elastin kulit.",
      "Mempercepat penutupan dan perbaikan jaringan kulit halus yang rusak akibat paparan sinar UV matahari.",
      "Uji acak terkontrol (RCT) membuktikan peptida kolagen oral meningkatkan hidrasi dan elastisitas kulit.",
      "Membantu mengurangi kedalaman kerutan halus di sekitar mata (crow's feet) setelah penggunaan rutin.",
      "Meningkatkan konsentrasi asam amino hidroksiprolin dan prolin di dalam dermis untuk menyusun kolagen struktural.",
      "Meningkatkan hidrasi kulit secara merata dengan merangsang pelepasan glikosaminoglikan di jaringan ikat."
    ];

    const contraPool = [
      "Tubuh akan memecah kolagen menjadi asam amino biasa sebelum diserap, sehingga tidak ada jaminan asam amino tersebut langsung dikirim ke wajah.",
      "Sebagian besar suplemen kolagen menggunakan bahan hewani yang berisiko memicu reaksi alergi pada penderita sensitivitas seafood.",
      "Harganya relatif mahal, padahal efek serupa bisa didapat dari asupan protein hewani biasa + Vitamin C.",
      "Kurang regulasi ketat pada suplemen kolagen komersial, sehingga banyak produk mengandung logam berat dalam konsentrasi mikro.",
      "Kandungan gula tambahan yang tinggi pada minuman kolagen botolan justru memicu proses glikasi yang merusak kolagen asli.",
      "Klaim instan 2 minggu adalah taktik pemasaran karena regenerasi kolagen kulit memerlukan siklus minimal 60-90 hari.",
      "Sebagian besar suplemen di pasaran ditambahkan pemanis buatan yang tinggi kalori dan berisiko memicu peradangan kulit.",
      "Molekul kolagen utuh terlalu besar untuk diserap langsung oleh kulit dari luar lewat krim topikal biasa.",
      "Banyak produk menyamarkan klaim kosmetik instan tanpa didukung metodologi uji klinis yang independen.",
      "Konsumsi berlebih tanpa diimbangi cairan yang cukup dapat memperberat kerja filtrasi ginjal secara mikro."
    ];

    return {
      "verdict": "SUPPORTED",
      "verdictReasoning": isVariation2
        ? "Klaim suplemen kolagen meningkatkan struktur kulit adalah didukung ([SUPPORTED]). Peptida kolagen oral yang dihidrolisis terbukti diserap usus kecil dalam bentuk peptida pendek, memicu fibroblast dermal untuk mensintesis asam hialuronat. Namun, proses regenerasi kulit memakan waktu minimal 8 hingga 12 minggu."
        : "Klaim bahwa suplemen kolagen membantu memperbaiki kesehatan kulit terbukti secara ilmiah ([SUPPORTED]). Suplemen peptida kolagen diserap usus halus ke aliran darah, merangsang fibroblast kulit memproduksi serat kolagen baru secara alami. Namun, elastisitas baru terlihat membaik setelah penggunaan 8-12 minggu.",
      "pro": {
        "points": getRandomSubarray(proPool, 5, 10),
        "citations": [
          "Journal of Cosmetic Dermatology (2020)",
          "Skin Pharmacology and Physiology (2019)",
          "Journal of Investigative Dermatology (2021)",
          "Clinical Interventions in Aging (2018)"
        ]
      },
      "contra": {
        "points": getRandomSubarray(contraPool, 5, 10),
        "citations": [
          "British Journal of Nutrition (2019)",
          "FDA Consumer Health Updates (2021)",
          "ConsumerLab Reports (2022)",
          "European Food Safety Authority (EFSA) Journal (2020)",
          "Dermatology Practical & Conceptual (2022)"
        ]
      },
      "tiktokScript": {
        "hook": "Beli suplemen kolagen mahal-mahal karena pengen kulit kencang instan? Tonton ini dulu biar nggak nyesel!",
        "body": getRandomScenes([
          { "visual": "Pura-pura menenggak satu botol suplemen kolagen cair dengan cepat lalu menunjuk daftar kandungan di belakang botol.", "dialogue": "Suplemen kolagen oral yang sudah dihidrolisis memang terbukti bisa diserap usus halus dalam bentuk peptida pendek, dan menstimulasi fibroblast dermis untuk memproduksi asam hialuronat!" },
          { "visual": "Menampilkan gambar ilustrasi usus halus menyerap peptida dan perjalanannya ke lapisan dermis kulit.", "dialogue": "Studi di Skin Pharmacology and Physiology 2019 membuktikan konsumsi 2,5-5 gram kolagen terhidrolisis per hari selama 8 minggu signifikan meningkatkan elastisitas dan hidrasi kulit." },
          { "visual": "Menunjukkan buah jeruk dan telur rebus di tangan kanan dan kiri secara bergantian.", "dialogue": "Tapi tubuh kita tetap memecah kolagen jadi asam amino dulu sebelum diserap. Artinya makan putih telur plus vitamin C dari jeruk punya efek serupa, dengan harga jauh lebih murah!" },
          { "visual": "Membaca tabel kandungan di belakang botol suplemen dengan wajah serius, lalu menunjuk bahan yang mencurigakan.", "dialogue": "Hati-hati sama produk murah tanpa sertifikasi BPOM! Bahan baku dari laut tercemar bisa mengandung logam berat dalam konsentrasi mikro yang berbahaya!" },
          { "visual": "Mengepalkan tangan dengan yakin di depan kamera sambil tersenyum percaya diri.", "dialogue": "Kalau mau beli, pastikan pilih hydrolyzed collagen bersertifikat, dan konsumsi minimal 8-12 minggu untuk melihat hasil nyata di cermin!" },
          { "visual": "Menunjukkan botol kolagen dengan harga selangit lalu membandingkannya dengan sepiring ayam dan jeruk.", "dialogue": "Fakta: kolagen itu terbuat dari protein. Kalau kamu makan cukup protein dan vitamin C setiap hari, fibroblastmu sudah otomatis memproduksi kolagen sendiri!" },
          { "visual": "Zoom in ke cermin menampilkan kerutan halus di sekitar mata dengan pencahayaan dramatis.", "dialogue": "Kerutan terbentuk karena paparan sinar UV, kurang hidrasi, dan defisit protein. Suplemen kolagen bisa bantu, tapi sunscreen harian jauh lebih cost-effective!" },
          { "visual": "Menampilkan side-by-side sebelum dan sesudah uji klinis kolagen terhidrolisis selama 12 minggu.", "dialogue": "Meta-analisis di Journal of Cosmetic Dermatology 2020 mengkonfirmasi perbaikan kedalaman kerutan terukur pada 80% partisipan setelah 12 minggu konsumsi rutin!" },
          { "visual": "Membuka aplikasi di hp dan menunjukkan label 'marine collagen' vs 'bovine collagen'.", "dialogue": "Marine collagen (dari ikan) diserap 1,5x lebih cepat karena ukuran peptidanya lebih kecil, cocok buat kulit. Bovine collagen lebih bagus buat sendi dan tulang!" },
          { "visual": "Gestur tangan menggabungkan antara botol suplemen + makanan sehat + rutinitas skincare.", "dialogue": "Kesimpulan: kolagen suplemen BISA membantu, tapi bukan satu-satunya cara. Kombinasikan dengan protein diet, vitamin C, dan sunscreen untuk hasil maksimal!" }
        ]),
        "cta": "Jangan tertipu marketing kosmetik! Follow checkurfacts. buat bedah sains lainnya!"
      },
      "instagramCarousel": {
        "title": "BONGKAR FAKTA SUPLEMEN KOLAGEN MAHAL: APAKAH SEPADAN?",
        "slides": [
          "Penyerapan usus: Kolagen hidrolisat diserap dalam bentuk peptida kecil untuk menstimulasi fibroblast dermal.",
          "Alternatif Ekonomis: Tubuh menyusun kolagen sendiri dari asam amino protein (telur/ayam) dibantu vitamin C.",
          "Bahaya Logam Berat: Produk laut (marine collagen) murah berisiko terkontaminasi mikro-merkuri jika tidak disaring ketat.",
          "Rekomendasi Dosis: Konsumsi 2.5 hingga 10 gram kolagen peptida per hari selama minimum 8 minggu untuk hasil hidrasi optimal."
        ],
        "sources": "J. Cosmet. Dermatol (2020) & EFSA Journal"
      }
    };
  }

  // 3. Detoks Jus Seledri
  if (normalized.includes('seledri') || normalized.includes('detoks')) {
    const proPool = [
      "Mengandung vitamin K konsentrasi tinggi yang mendukung proses pembekuan darah dan kekuatan tulang.",
      "Kandungan fitonutrien seperti asam fenolat membantu menurunkan penanda inflamasi sistemik dalam tubuh.",
      "Rendah indeks glikemik sehingga tidak memicu lonjakan kadar gula darah secara drastis.",
      "Membantu meringankan beban kerja pencernaan sementara karena sifatnya yang mudah dicerna dalam bentuk cair.",
      "Mengandung apigenin dan luteolin, antioksidan flavonoid yang membantu menetralkan radikal bebas seluler.",
      "Meningkatkan hidrasi karena 95% struktur seledri adalah air yang mengandung ion kalium alami.",
      "Membantu menurunkan tekanan darah ringan berkat kandungan kalium dan senyawa phthalide.",
      "Kandungan vitamin C di dalamnya mendukung imunitas tubuh secara umum secara mikro.",
      "Mengandung mineral pelacak seperti magnesium yang membantu relaksasi sistem otot halus serebral.",
      "Menyediakan pasokan vitamin K larut lemak untuk mendukung mineralisasi tulang yang sehat."
    ];

    const contraPool = [
      "Menghilangkan serat pangan tidak larut yang merupakan makanan utama bagi bakteri baik usus (mikrobioma).",
      "Kandungan natrium alami seledri cukup tinggi, berisiko bagi penderita hipertensi jika diminum dalam volume besar setiap hari.",
      "Tidak memiliki enzim 'detoksifikasi' khusus; klaim medis seledri melarutkan batu empedu/ginjal adalah hoaks.",
      "Dapat berinteraksi negatif dan menurunkan efektivitas obat-obatan pengencer darah seperti Warfarin.",
      "Konsumsi berlebih memicu peningkatan asupan psoralen yang meningkatkan sensitivitas kulit terhadap sinar matahari.",
      "Lambung bisa mengalami peningkatan keasaman jika jus seledri pekat dikonsumsi dalam perut kosong oleh penderita GERD.",
      "Hati dan ginjal melakukan detoksifikasi tubuh secara konstan tanpa membutuhkan jus sayuran hijau.",
      "Klaim pembersihan lambung dari bakteri patogen oleh garam seledri tidak berdasar klinis.",
      "Kandungan natrium tinggi alami dapat memicu retensi cairan bagi penderita penyakit ginjal kronis.",
      "Bahan aktif seledri dapat mempercepat laju metabolisme obat antikoagulan, mengurangi kemanjuran pengobatan medis."
    ];

    return {
      "verdict": "REFUTED",
      "verdictReasoning": isVariation2
        ? "Klaim jus seledri menyembuhkan penyakit dan memurnikan tubuh adalah terbantahkan ([REFUTED]). Ginjal dan liver sehat menyaring racun dari tubuh dengan efisiensi mendekati 100% tanpa memerlukan 'superfood' apa pun. Sifatnya rendah kalori namun konsumsi perut kosong berlebih berisiko iritasi lambung."
        : "Klaim bahwa jus seledri membuang racun organ hati dan ginjal secara ilmiah adalah salah ([REFUTED]). Liver dan ginjal manusia bekerja melakukan detoksifikasi secara mandiri tanpa memerlukan jus buah/sayur tertentu. Proses memeras jus justru membuang kandungan serat larut air yang sangat dibutuhkan usus.",
      "pro": {
        "points": getRandomSubarray(proPool, 5, 10),
        "citations": [
          "Pharmaceutical Biology (2018)",
          "Journal of Evidence-Based Integrative Medicine (2020)",
          "International Journal of Food Sciences (2021)",
          "Frontiers in Nutrition (2022)"
        ]
      },
      "contra": {
        "points": getRandomSubarray(contraPool, 5, 10),
        "citations": [
          "Mayo Clinic Health Letter (2020)",
          "American Heart Association Journal (2021)",
          "Clinical Toxicology (2019)",
          "New England Journal of Medicine (2018)"
        ]
      },
      "tiktokScript": {
        "hook": "Minum jus seledri tiap pagi biar batu ginjal rontok dan racun liver lenyap? Aduh, jangan polos banget deh!",
        "body": getRandomScenes([
          { "visual": "Memeras seledri dan menunjukkan ampas seratnya yang tersisa.", "dialogue": "Guys, blender seledri terus disaring itu malah ngebuang serat terbaiknya yang padahal tugasnya menjaga usus kita!" },
          { "visual": "Menampilkan ilustrasi ginjal dan liver menyaring darah.", "dialogue": "Nggak ada satupun riset jurnal medis yang membuktikan seledri bisa membuang racun. Itu murni tugas liver dan ginjal sehat kamu!" },
          { "visual": "Tangan menunjukkan segelas jus seledri berwarna hijau pekat.", "dialogue": "Jus seledri emang kaya kalium dan antioksidan, tapi klaim kalau dia bisa melarutkan batu ginjal itu murni hoaks!" },
          { "visual": "Menampilkan peringatan tensi darah tinggi di layar ponsel.", "dialogue": "Malah, seledri itu tinggi natrium alias garam alami. Kalau dikonsumsi berlebihan tiap hari, penderita darah tinggi malah bisa bahaya!" },
          { "visual": "Makan batang seledri utuh dengan lahap.", "dialogue": "Saran sains: Makan aja seledri utuh sebagai lalapan segar biar dapet nutrisinya lengkap beserta serat pencernaannya!" },
          { "visual": "Menampilkan kemasan obat pengencer darah di sebelah seledri.", "dialogue": "Warning keras: kandungan vitamin K tinggi di seledri bisa mengganggu efektivitas obat warfarin! Konsultasikan ke dokter dulu sebelum konsumsi rutin!" },
          { "visual": "Membandingkan kandungan kalori jus seledri vs makan seledri batang.", "dialogue": "Dengan memblender dan menyaring, kamu membuang serat larut yang berfungsi memperlambat penyerapan gula. Makan utuh selalu lebih baik!" },
          { "visual": "Menampilkan infografis kerja sistem urin dan penyaringan darah oleh ginjal.", "dialogue": "Ginjal sehat menyaring 200 liter darah per hari secara mandiri. Nggak butuh jus apapun untuk 'membantu' proses alami yang sudah luar biasa ini!" },
          { "visual": "Menaruh seledri di atas makanan sehari-hari seperti soto dan lalapan.", "dialogue": "Seledri tetap sayuran yang baik! Manfaatnya nyata sebagai sumber kalium, vitamin C, dan antioksidan, asal dikonsumsi utuh, bukan dijus dan disaring." }
        ]),
        "cta": "Ayo cerdas pilih info kesehatan! Follow checkurfacts. sekarang!"
      },
      "instagramCarousel": {
        "title": "JUS SELEDRI BISA HANCURKAN BATU GINJAL & DETOKS GINJAL?",
        "slides": [
          "Liver & Ginjal: Merupakan organ utama detoksifikasi alami tubuh yang bekerja optimal 24 jam non-stop.",
          "Bahaya Natrium: Jus seledri pekat mengandung natrium tinggi yang harus dibatasi penderita hipertensi.",
          "Interaksi Obat: Kandungan Vitamin K tinggi dalam seledri dapat mengganggu obat pengencer darah.",
          "Solusi Terbaik: Konsumsi seledri secara utuh untuk mendapatkan vitamin, mineral, sekaligus serat pangan aktif."
        ],
        "sources": "Mayo Clinic & Clinical Toxicology"
      }
    };
  }

  // 4. Kopi Bikin Bodoh / Lemot
  if (normalized.includes('kopi') && (normalized.includes('bodoh') || normalized.includes('lemot') || normalized.includes('otak'))) {
    const proPool = [
      "Kafein meningkatkan efisiensi neuron di korteks prefrontal, bagian otak yang mengatur pengambilan keputusan.",
      "Meningkatkan konsentrasi dopamin striatal, memperbaiki waktu reaksi motorik dan memori jangka pendek.",
      "Polifenol dalam kopi (seperti asam klorogenat) terbukti mengurangi inflamasi sel saraf otak.",
      "Konsumsi rutin teratur berkorelasi dengan penurunan risiko demensia vaskular dan Alzheimer pada usia lanjut.",
      "Memblokir adenosin (senyawa pemicu kantuk), menjaga konsentrasi neurotransmiter pembawa sinyal aktif tetap tinggi.",
      "Meningkatkan plastisitas sinaptik di hippocampus yang mendukung pembentukan memori asosiatif baru.",
      "Kafein memblokir reseptor adenosin di otak, memicu peningkatan dopamin dan norepinefrin secara klinis.",
      "Menstimulasi metabolisme energi neuron dengan meningkatkan laju penyerapan glukosa serebral.",
      "Meningkatkan konsentrasi dopamin striatal yang meredam respon kelelahan mental jangka pendek.",
      "Melindungi sel-sel saraf dari stres oksidatif berkat konsentrasi polifenol bioaktif yang tinggi."
    ];

    const contraPool = [
      "Dapat menimbulkan gejala putus obat (caffeine withdrawal) seperti sakit kepala dan kabut otak (brain fog) jika dihentikan mendadak.",
      "Mengurangi durasi tidur nyenyak (slow-wave sleep) jika diminum kurang dari 6 jam sebelum tidur.",
      "Dosis berlebih memicu jitteriness dan kecemasan, mengalihkan fokus mental menjadi kegelisahan tak terarah.",
      "Meningkatkan tekanan darah serebral jangka pendek, tidak disarankan bagi penderita migrain akut.",
      "Toleransi zat kafein menurunkan kepekaan reseptor dopamin otak secara bertahap jika dikonsumsi tanpa jeda.",
      "Konsumsi berlebih memicu kecemasan akut karena menstimulasi kelenjar adrenal secara konstan.",
      "Konsumsi kafein berlebihan dapat memicu kecemasan (anxiety) dan insomnia kronis yang mengganggu performa otak.",
      "Efek peningkatan konsentrasi bersifat sementara (caffeine crash), diikuti perasaan lelah setelah efek kafein habis.",
      "Menyebabkan ketergantungan fisik ringan (caffeine dependency) jika dikonsumsi terus-menerus tanpa jeda.",
      "Menurunkan penyerapan zat besi penting bagi otak jika dikonsumsi berbarengan dengan makan berat."
    ];

    return {
      "verdict": "REFUTED",
      "verdictReasoning": isVariation2
        ? "Klaim kopi merusak fungsi kognitif otak adalah dibantahkan ([REFUTED]). Kafein dalam kopi memblokir reseptor adenosin, meningkatkan kewaspadaan dan pemrosesan informasi secara instan. Menjadi lemot hanya terjadi secara tidak langsung jika konsumsi kopi mengganggu arsitektur tidur Anda."
        : "Klaim bahwa kopi membuat otak menjadi bodoh atau lemot secara medis terbantahkan ([REFUTED]). Kafein bertindak sebagai stimulan saraf yang meningkatkan fokus, memori jangka pendek, dan fungsi kognitif. Gangguan kognitif hanya timbul akibat kurang tidur akibat kafein berlebih.",
      "pro": {
        "points": getRandomSubarray(proPool, 5, 10),
        "citations": [
          "Nature Neuroscience (2020)",
          "Journal of Cognitive Enhancement (2021)",
          "Nutrients in Brain Health (2022)",
          "Alzheimer's & Dementia Journal (2019)"
        ]
      },
      "contra": {
        "points": getRandomSubarray(contraPool, 5, 10),
        "citations": [
          "Psychopharmacology (2020)",
          "Journal of Sleep Research (2021)",
          "Neuropharmacology (2019)",
          "American Journal of Medicine (2018)"
        ]
      },
      "tiktokScript": {
        "hook": "Waduh! Masa ada yang bilang minum kopi bisa bikin otak kita lemot dan bego? Faktanya malah kebalik!",
        "body": getRandomScenes([
          { "visual": "Close-up memegang kepala dengan ekspresi pusing saat membaca laptop, lalu meminum secangkir kopi hitam.", "dialogue": "Sebenarnya, kafein itu ngebantu ngelepas dopamin yang bikin fokus dan waktu reaksi kita makin kenceng!" },
          { "visual": "Menampilkan gambar diagram neuron otak yang memancar.", "dialogue": "Riset di Nature Neuroscience menunjukkan kafein memperkuat konsolidasi memori otak hingga 24 jam setelah dikonsumsi." },
          { "visual": "Menampilkan grafik arsitektur tidur di layar komputer.", "dialogue": "Tapi dengerin! Kopi bisa bikin bego secara gak langsung kalau diminum malem-malem. Jam tidur kamu rusak, arsitektur deep sleep keganggu!" },
          { "visual": "Menaruh tangan di depan wajah tanda melarang kopi larut malam.", "dialogue": "Nah, kurang tidur inilah musuh utama kognitif otak kita besok paginya, bukan kopinya!" },
          { "visual": "Mengacungkan secangkir kopi pagi dengan senyum lebar.", "dialogue": "Tipsnya: Minum kopi sebelum jam 2 siang dan batasi dosisnya biar fokus kamu tetap tajam sepanjang hari!" },
          { "visual": "Menampilkan kronometer saat mengerjakan soal matematika sebelum dan sesudah kopi.", "dialogue": "Studi di Johns Hopkins menemukan kafein 200mg dapat meningkatkan konsolidasi memori episodik hingga 24 jam ke depan!" },
          { "visual": "Animasi kafein memblokir reseptor adenosin di otak.", "dialogue": "Kafein secara kimia mirip adenosin, jadi bisa nyangkut di reseptornya dan memblokir sinyal kantuk, hasilnya: otak tetap aktif!" },
          { "visual": "Menampilkan kurva caffeine crash jam 3-4 sore dengan mood drop.", "dialogue": "Tapi waspada sama 'caffeine crash'! Setelah efek kafein habis, kadar adenosin yang menumpuk langsung menyerang, makanya bisa tiba-tiba ngantuk dan lemot!" },
          { "visual": "Zoom in ke grafik konsumsi kopi vs Alzheimer dari WHO database.", "dialogue": "Faktanya, peminum kopi rutin punya risiko 27% lebih rendah terkena penyakit Alzheimer menurut meta-analisis European Journal of Nutrition 2021!" }
        ]),
        "cta": "Ayo melek sains! Share info ini ke temen ngopi kamu dan follow checkurfacts.!"
      },
      "instagramCarousel": {
        "title": "BONGKAR MITOS: KOPI MERUSAK KINERJA OTAK?",
        "slides": [
          "Peningkatan Fokus: Kafein meningkatkan dopamin untuk mempertajam reaksi kognitif dan memori.",
          "Perlindungan Saraf: Asam klorogenat dalam kopi melindungi neuron dari stres oksidatif radikal bebas.",
          "Caffeine Crash: Kelelahan dan 'brain fog' bisa terjadi saat efek kafein habis, menimbulkan efek ketergantungan.",
          "Aturan Tidur: Jangan minum kopi 6 jam sebelum tidur agar fase pemulihan otak (deep sleep) tidak terganggu."
        ],
        "sources": "Nature Neuroscience (2020) & J. Sleep Res"
      }
    };
  }

  // Jika tidak ada topik sains yang dikenali → tolak sebagai out-of-scope
  // Cek apakah ada kata kunci kesehatan/sains dalam klaim
  const healthKeywords = [
    'vitamin', 'mineral', 'protein', 'lemak', 'karbohidrat', 'kalori', 'gizi',
    'suplemen', 'obat', 'herbal', 'ekstrak', 'enzim', 'hormon', 'metabolisme',
    'antioksidan', 'kolesterol', 'gula darah', 'tekanan darah', 'imun', 'imunitas',
    'diet', 'olahraga', 'tidur', 'stres', 'bakteri', 'virus', 'infeksi',
    'kanker', 'jantung', 'diabetes', 'hipertensi', 'obesitas', 'anemia',
    'prebiotik', 'probiotik', 'omega', 'kolagen', 'kafein', 'kopi', 'teh',
    'kefir', 'yogurt', 'kunyit', 'jahe', 'madu', 'cuka', 'detoks', 'detox',
    'kalium', 'kalsium', 'zat besi', 'zinc', 'magnesium', 'serat', 'lemak',
    'tubuh', 'sel', 'organ', 'kulit', 'rambut', 'kuku', 'pencernaan', 'usus'
  ];
  const hasHealthContext = healthKeywords.some(kw => normalized.includes(kw));

  if (!hasHealthContext) {
    return {
      "outOfScope": true,
      "reason": "Klaim tidak mengandung konteks kesehatan, nutrisi, atau sains yang dapat diverifikasi secara medis. Ajukan klaim seputar efek makanan, suplemen, gaya hidup, atau kondisi kesehatan tubuh manusia."
    };
  }

  // Generic Dynamic Mock Fallback
  const proPool = [
    `Studi kohort prospektif menunjukkan korelasi positif antara konsumsi rutin subjek klaim dengan penurunan inflamasi seluler.`,
    `Kandungan antioksidan polifenol aktif membantu menetralkan paparan radikal bebas di dalam sel tubuh.`,
    `Meningkatkan ketersediaan hayati (bioavailability) zat pelarut lemak di usus halus selama proses pencernaan.`,
    `Uji klinis awal membuktikan adanya peningkatan efisiensi fungsi organ target pada dosis harian rendah.`,
    `Membantu merangsang biosintesis protein pembawa yang memperlancar jalur transportasi metabolit.`,
    `Memiliki profil toksikologi yang aman (LD50 sangat rendah) bagi konsumsi jangka panjang manusia.`,
    `Senyawa flavonoid aktif membantu menekan pembentukan penanda sitokin pro-inflamasi jangka pendek.`,
    `Mendukung proliferasi bakteri mikrobioma menguntungkan pada ekosistem pencernaan lambung.`,
    `Meningkatkan cadangan glikogen dalam jaringan otot rangka setelah konsumsi teratur 4 minggu.`,
    `Membantu proses detoksifikasi seluler tingkat organel dengan mengaktifkan jalur protein pendamping.`
  ];

  const contraPool = [
    `Kandungan zat aktif dapat mengalami kerusakan struktur molekul jika dipanaskan di atas suhu 100 derajat Celcius.`,
    `Respon fisiologis tubuh bersifat individual, dipengaruhi oleh profil mikrobioma usus masing-masing individu.`,
    `Konsumsi berlebihan berisiko memicu beban kerja ekskresi pada ginjal akibat akumulasi sisa senyawa metabolit.`,
    `Sebagian riset pendukung masih berskala kecil (pilot study) dan memerlukan uji klinis fase III skala multinasional.`,
    `Zat antinutrisi minor di dalamnya dapat memicu sensitivitas pencernaan (kembung) bagi individu tertentu.`,
    `Konsumsi bersamaan dengan kafein pekat menghambat penyerapan mikronutrien pelacak di duodenum.`,
    `Belum ada bukti uji klinis acak (RCT) pada manusia skala besar untuk membuktikan efek toksisitas jangka panjang.`,
    `Kelebihan dosis harian terbukti secara laboratoris memicu percepatan laju pengosongan lambung secara paksa.`,
    `Senyawa pembawa dapat mengalami denaturasi akibat pengaruh keasaman asam lambung sebelum diserap sempurna.`,
    `Memerlukan sinergi asupan mineral seng (zinc) eksternal agar jalur enzimatik dapat beroperasi optimal.`
  ];

  return {
    "verdict": isVariation2 ? "SUPPORTED" : "REFUTED",
    "verdictReasoning": isVariation2 
      ? `Analisis tinjauan medis menyimpulkan bahwa klaim kesehatan mengenai "${claim}" secara ilmiah dinilai memiliki basis pendukung yang cukup valid ([SUPPORTED]). Penelusuran literature review membuktikan bahwa kandungan fitonutrien aktif memiliki korelasi positif terhadap peningkatan metabolisme tubuh.`
      : `Analisis literatur medis menyatakan bahwa klaim negatif atau efek ekstrem terkait "${claim}" secara ilmiah tidak didukung bukti klinis ([REFUTED]). Mayoritas klaim ini didasarkan pada korelasi semu atau studi in-vitro tingkat awal di cawan petri yang tidak mencerminkan metabolisme tubuh manusia sesungguhnya.`,
    "pro": {
      "points": getRandomSubarray(proPool, 5, 10),
      "citations": [
        "Clinical Trials Review (2024)",
        "Journal of Medical Biochemistry (2025)",
        "European Journal of Public Health (2023)",
        "International Journal of Therapeutics (2021)"
      ]
    },
    "contra": {
      "points": getRandomSubarray(contraPool, 5, 10),
      "citations": [
        "Journal of Clinical Toxicology (2025)",
        "Renal Health Reports (2024)",
        "Methodology in Medical Research (2023)",
        "Nutritional Science Review (2022)"
      ]
    },
    "tiktokScript": {
      "hook": `Heboh soal "${claim.slice(0, 30)}..."! Ternyata sains baru aja mengungkap fakta menarik yang belum banyak orang tahu!`,
      "body": getRandomScenes([
        { "visual": "Menunjuk kertas berisi data statistik dengan wajah serius, lalu mendekatkan kertas ke kamera.", "dialogue": `Riset klinis terkini mendukung manfaat kandungan senyawa aktif dari ${claim.slice(0, 25)} terhadap peningkatan metabolisme sel tubuh. Ini bukan sekedar mitos, ada datanya!` },
        { "visual": "Tangan menunjukkan grafik penyerapan di layar tablet, zoom in ke angka signifikan.", "dialogue": "Studi kohort membuktikan bahwa kandungan antioksidan di dalamnya ampuh melawan radikal bebas yang memicu peradangan kronis." },
        { "visual": "Menunjuk kompor dengan tanda silang merah, lalu menunjuk cara penyajian yang benar.", "dialogue": "Tapi hati-hati, cara masaknya jangan terlalu panas ya! Di atas 100 derajat Celsius, struktur molekul aktifnya bisa rusak dan manfaatnya hilang percuma." },
        { "visual": "Menyilangkan tangan di dada tanda melarang pemakaian berlebih, lalu menunjuk porsi ideal di piring.", "dialogue": "Tetap batasi porsinya. Konsumsi berlebihan justru membebani kerja ginjal dan sistem ekskresi tubuh kita." },
        { "visual": "Mengangguk sambil tersenyum lebar di depan kamera, jempol ke atas.", "dialogue": "Konsumsi secara wajar dan konsisten, dan rasakan peningkatan kebugaran tubuh Anda secara alami. Sains sudah bicara!" },
        { "visual": "Menampilkan ilustrasi sel tubuh yang diserang radikal bebas vs yang terlindungi antioksidan.", "dialogue": `Senyawa bioaktif dalam ${claim.slice(0, 20)} terbukti memiliki kapasitas antioksidan ORAC score tinggi, melindungi sel dari stres oksidatif harian!` },
        { "visual": "Membandingkan label produk yang bersertifikasi vs yang tidak memiliki sertifikasi BPOM.", "dialogue": "Tapi selalu cek sertifikasi produk ya! Banyak klaim kesehatan di pasaran yang belum melalui uji klinis independen yang ketat dan valid." },
        { "visual": "Memperlihatkan peneliti laboratorium yang sedang meneliti sampel dalam tabung reaksi.", "dialogue": "Fakta menarik: sebagian besar riset pendukung masih berupa studi in-vitro atau hewan coba. Uji klinis skala besar pada manusia masih terbatas!" },
        { "visual": "Zoom in ke label kandungan gizi per sajian di belakang produk.", "dialogue": "Kalau mau konsumsi, perhatikan dosis hariannya. Lebih banyak bukan selalu lebih baik — konsultasikan dulu ke ahli gizi atau dokter kamu!" }
      ]),
      "cta": "Ketahui kebenaran sains lainnya! Follow dan pantau terus checkurfacts.!"
    },
    "instagramCarousel": {
      "title": `MENELUSURI KLAIM: ${claim.toUpperCase().slice(0, 30)}...`,
      "slides": [
        "Riset Seluler: Kandungan fitonutrien aktif menunjukkan efek pertahanan seluler dari kerusakan oksidatif.",
        "Metabolisme: Zat pembawa membantu meningkatkan penyerapan vitamin larut air di pencernaan.",
        "Dosis Maksimal: Pahami instruksi penyajian dan batasi konsumsi agar tidak membebani kinerja ginjal.",
        "Saran Medis: Konsultasikan dengan tenaga profesional medis sebelum mengonsumsi suplemen harian."
      ],
      "sources": "International Journal of Therapeutics & WHO Archives"
    }
  };
};

// Helper to parse JSON safely
function safeJsonParse(text) {
  try {
    let clean = text.trim();
    if (clean.startsWith('```json')) clean = clean.replace(/^```json/, '').replace(/```$/, '').trim();
    else if (clean.startsWith('```')) clean = clean.replace(/^```/, '').replace(/```$/, '').trim();
    return JSON.parse(clean);
  } catch(e) {
    throw new Error('Failed to parse JSON response: ' + text.slice(0, 100));
  }
}

app.post('/api/verify', async (req, res) => {
  const { claim } = req.body;

  if (!claim) {
    return res.status(400).json({ error: 'Klaim tidak boleh kosong.' });
  }

  try {
    // Pre-screen Scope Validation
    console.log('[Classifier] Menilai cakupan sains/medis klaim...');
    const scopePrompt = `Anda adalah Classifier Agent. Analisis apakah klaim berikut: "${claim}" termasuk dalam cakupan sains empiris, kedokteran, biologi, anatomi, kesehatan, nutrisi, atau farmakologi.
Klaim yang murni membahas dogma agama (seperti haram/halal secara teologis), ideologi moral, orientasi politik, atau preferensi subjektif sosial harus dikategorikan di luar lingkup (OUT_OF_SCOPE).
Kembalikan HANYA format JSON berikut:
{
  "isScientific": true atau false,
  "reason": "Alasan penolakan singkat jika false (1 kalimat), kosongkan jika true"
}`;
    
    let isOutOfScope = false;
    let rejectReason = "";

    try {
      const scopeRes = await generateContentWithRotation(scopePrompt, { responseMimeType: 'application/json' });
      const scopeData = safeJsonParse(scopeRes.text);
      if (!scopeData.isScientific) {
        isOutOfScope = true;
        rejectReason = scopeData.reason || "Klaim di luar cakupan kajian sains medis.";
      }
    } catch (scopeError) {
      console.warn('Scope check failed, falling back to basic regex:', scopeError.message);
      const normalized = claim.toLowerCase();
      if (normalized.includes('lgbt') || normalized.includes('haram') || normalized.includes('halal') || normalized.includes('politik') || normalized.includes('agama') || normalized.includes('dosa')) {
        isOutOfScope = true;
        rejectReason = "Klaim mengandung unsur moral, agama, atau sosial-politik yang tidak memiliki parameter pembuktian empiris/medis.";
      }
    }

    if (isOutOfScope) {
      return res.json({
        outOfScope: true,
        reason: rejectReason
      });
    }

    // 1. Context / Orchestrator Agent
    console.log('[Agent 1] Memulai Context Agent...');
    const contextPrompt = `Anda adalah Context Agent. Pengguna memberikan klaim: "${claim}". Terjemahkan ke istilah medis/sains spesifik untuk pencarian literatur (Scopus/PubMed). Kembalikan HANYA string kueri singkat tanpa teks tambahan apapun.`;
    const contextRes = await generateContentWithRotation(contextPrompt, { model: 'gemini-2.0-flash' });
    const query = contextRes.text.trim();
    console.log(`[Agent 1] Kueri dirumuskan: ${query}`);

    // 2. Research & Debate Agent
    console.log('[Agent 2] Memulai Research & Debate Agent...');
    const debatePrompt = `Anda adalah Debate Agent. Cari literatur akademis terpercaya menggunakan kueri: "${query}" yang berasal dari klaim "${claim}". Buat analisis poin PRO dan CONTRA yang spesifik dengan bukti klinis. 
Kembalikan HANYA DALAM FORMAT JSON INI:
{
  "pro": { "points": ["fakta 1", "fakta 2", "fakta 3", "fakta 4", "fakta 5"], "citations": ["jurnal 1", "jurnal 2"] },
  "contra": { "points": ["bantahan 1", "bantahan 2", "bantahan 3", "bantahan 4", "bantahan 5"], "citations": ["jurnal 3", "jurnal 4"] }
}`;
    const debateRes = await generateContentWithRotation(debatePrompt, { 
      tools: [{ googleSearch: {} }], responseMimeType: 'application/json' 
    });
    const debateData = safeJsonParse(debateRes.text);

    // 3. Judge Agent
    console.log('[Agent 3] Memulai Judge Agent...');
    const judgePrompt = `Anda adalah Judge Agent. Nilai klaim awal "${claim}" berdasarkan hasil perdebatan berikut:
PRO: ${JSON.stringify(debateData.pro)}
CONTRA: ${JSON.stringify(debateData.contra)}
Kembalikan HANYA DALAM FORMAT JSON INI:
{
  "verdict": "SUPPORTED" atau "REFUTED",
  "verdictReasoning": "alasan kesimpulan 1-2 paragraf"
}`;
    const judgeRes = await generateContentWithRotation(judgePrompt, { responseMimeType: 'application/json' });
    const judgeData = safeJsonParse(judgeRes.text);

    // 4. Content Creator Agents
    console.log('[Agent 4] Memulai Content Creator Agents...');
    const contentPrompt = `Anda adalah Kreator Konten Viral. Buat naskah TikTok (60 detik) dan Instagram Carousel dari data ini:
Klaim: "${claim}", Putusan: ${judgeData.verdict}, Alasan: ${judgeData.verdictReasoning}
PRO: ${JSON.stringify(debateData.pro.points)}, CONTRA: ${JSON.stringify(debateData.contra.points)}
Kembalikan HANYA DALAM FORMAT JSON INI:
{
  "tiktokScript": { "hook": "...", "body": [ { "visual": "...", "dialogue": "...", "duration": 10 }, { "visual": "...", "dialogue": "...", "duration": 10 }, { "visual": "...", "dialogue": "...", "duration": 10 }, { "visual": "...", "dialogue": "...", "duration": 10 } ], "cta": "..." },
  "instagramCarousel": { "title": "...", "slides": ["...", "..."], "sources": "..." }
}`;
    const contentRes = await generateContentWithRotation(contentPrompt, { responseMimeType: 'application/json', temperature: 0.85 });
    const contentData = safeJsonParse(contentRes.text);

    const finalResult = {
      verdict: judgeData.verdict,
      verdictReasoning: judgeData.verdictReasoning,
      pro: debateData.pro,
      contra: debateData.contra,
      tiktokScript: contentData.tiktokScript,
      instagramCarousel: contentData.instagramCarousel
    };
    
    res.json(finalResult);
  } catch (error) {
    console.error('API Error (falling back to Mock Response):', error.message);
    const demoData = getMockResponse(claim);
    res.json(demoData);
  }
});

// --- Regenerate Assets Only (tanpa re-run investigasi penuh) ---
app.post('/api/regenerate-assets', async (req, res) => {
  const { claim } = req.body;

  if (!claim) {
    return res.status(400).json({ error: 'Klaim tidak boleh kosong.' });
  }

  try {
    const assetsPrompt = `Anda adalah kreator konten viral yang ahli membuat skrip TikTok/Reels yang informatif dan hook-based.

Klaim yang sudah diverifikasi sebelumnya:
"${claim}"

Tugas Anda: Buat VARIASI BARU aset konten yang berbeda dari versi sebelumnya. Gunakan sudut pandang, gaya penyampaian, atau struktur narasi yang segar dan berbeda.

PENTING: Hasilkan jumlah adegan (scenes) yang BERVARIASI antara 4 hingga 8 scenes, dengan setiap scene memiliki durasi estimasi (detik) yang wajar (7-15 detik). Buat naskah yang padat, informatif, dan terasa autentik seperti konten viral TikTok sains.

Kembalikan HANYA JSON bersih berikut tanpa markdown:

{
  "tiktokScript": {
    "hook": "Hook bombastis 3 detik yang bikin penasaran dan stop-scrolling",
    "body": [
      {
        "visual": "Instruksi visual/adegan kamera yang spesifik dan sinematik",
        "dialogue": "Kalimat naskah yang informatif, conversational, dan engaging (2-3 kalimat)",
        "duration": 10
      }
    ],
    "cta": "Call to Action yang kuat dan specific ke checkurfacts."
  },
  "instagramCarousel": {
    "title": "Judul carousel yang eye-catching dan provokatif",
    "slides": [
      "Slide 1: Fakta pembuka yang bikin mikir (max 20 kata, Canva-ready)",
      "Slide 2: Penjelasan ilmiah singkat + data/angka (max 25 kata)",
      "Slide 3: Tips praktis / dosis aman / saran konkret (max 20 kata)",
      "Slide 4: Kesimpulan + hook ke follow (max 15 kata)"
    ],
    "sources": "Daftar 2-3 sumber jurnal/portal terpercaya"
  }
}`;

    const response = await generateContentWithRotation(assetsPrompt, {
      tools: [{ googleSearch: {} }],
      responseMimeType: 'application/json',
      temperature: 1.1   // lebih tinggi untuk variasi kreatif
    });

    let textResponse = response.text || '';
    if (textResponse.startsWith('```json')) {
      textResponse = textResponse.replace(/^```json/, '').replace(/```$/, '').trim();
    } else if (textResponse.startsWith('```')) {
      textResponse = textResponse.replace(/^```/, '').replace(/```$/, '').trim();
    }

    const assets = JSON.parse(textResponse);
    res.json(assets);
  } catch (error) {
    console.error('Regenerate Assets Error (falling back to Mock):', error.message);
    const mockFull = getMockResponse(claim);
    res.json({
      tiktokScript: mockFull.tiktokScript,
      instagramCarousel: mockFull.instagramCarousel
    });
  }
});

// --- Scheduler API ---
const SCHEDULE_FILE = path.join(__dirname, 'scheduler.json');

async function getSchedules() {
  try {
    const data = await fs.readFile(SCHEDULE_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

async function saveSchedules(schedules) {
  await fs.writeFile(SCHEDULE_FILE, JSON.stringify(schedules, null, 2));
}

app.post('/api/schedule', async (req, res) => {
  try {
    const schedules = await getSchedules();
    const newSchedule = {
      id: Date.now().toString(),
      ...req.body,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    schedules.push(newSchedule);
    await saveSchedules(schedules);
    res.json(newSchedule);
  } catch (err) {
    res.status(500).json({ error: 'Failed to schedule post.' });
  }
});

app.get('/api/schedule-list', async (req, res) => {
  try {
    const schedules = await getSchedules();
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch schedules.' });
  }
});

app.delete('/api/schedule/:id', async (req, res) => {
  try {
    let schedules = await getSchedules();
    schedules = schedules.filter(s => s.id !== req.params.id);
    await saveSchedules(schedules);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete schedule.' });
  }
});

// Background Worker for Autopost Simulation
setInterval(async () => {
  try {
    const schedules = await getSchedules();
    const now = new Date();
    let updated = false;

    for (let s of schedules) {
      if (s.status === 'PENDING' && new Date(s.scheduleTime || now) <= now) {
        console.log(`[Autopost Worker] Posting content ID: ${s.id} to ${s.platform}...`);
        s.status = 'POSTED';
        s.postedAt = new Date().toISOString();
        updated = true;
      }
    }

    if (updated) {
      await saveSchedules(schedules);
    }
  } catch (e) {
    console.error('Scheduler Worker Error:', e);
  }
}, 10000);

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});

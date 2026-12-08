const kemenkes = ["Kemenkes RI · SSGI 2024", "https://kemkes.go.id/id/ssgi-2024-prevalensi-stunting-nasional-turun-menjadi-198"];
const omega = ["NIH Office of Dietary Supplements · Omega-3", "https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/"];
const fish = ["FDA · Advice about eating fish", "https://www.fda.gov/food/consumers/advice-about-eating-fish"];
const complementary = ["WHO · Complementary feeding guideline", "https://www.who.int/publications/i/item/9789240081864"];
const diarrhea = ["WHO · Diarrhoeal disease", "https://www.who.int/news-room/fact-sheets/detail/diarrhoeal-disease"];
const probiotics = ["ESPGHAN · Probiotics in pediatric gastrointestinal disorders", "https://doi.org/10.1097/MPG.0000000000003633"];
const cochrane = ["Cochrane · Probiotics and antibiotic-associated diarrhea in children", "https://doi.org/10.1002/14651858.CD004827.pub5"];
const ski = ["Kemenkes RI · SKI 2023", "https://p2.kemkes.go.id/orientasi-program-penanggulangan-pisp/"];
const vitamin = ["NIH Office of Dietary Supplements · Vitamin D", "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/"];
const ari = ["Jolliffe dkk. · Meta-analisis uji acak, 2025", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12056739/"];
const guideline = ["Endocrine Society · Vitamin D for the Prevention of Disease", "https://www.endocrine.org/clinical-practice-guidelines/vitamin-d-for-prevention-of-disease"];

function story(title, art, text, source, facts) {
  return { title, art, text, source, facts };
}

export const educationSlides = {
  nutrition: [
    story("DHA, EPA, dan AA untuk Anak", "cover"),
    story("Gizi anak di Indonesia", "table", "Prevalensi stunting nasional menurun pada 2024, tetapi hampir satu dari lima balita masih terdampak.", kemenkes, [["21,5%", "2023"], ["19,8%", "2024"]]),
    story("Kebiasaan makan dimulai di rumah", "lunch", "Makanan yang beragam dan sesuai usia membantu memenuhi kebutuhan anak. Upaya memperbaiki gizi bukan soal menambah satu bahan saja.", complementary),
    story("Gizi bukan cuma soal tinggi badan", "school", "Stunting, berat badan kurang, dan berat badan berlebih menggambarkan masalah yang berbeda. Pertumbuhan perlu dilihat dari waktu ke waktu, bukan dari satu angka.", kemenkes),
    story("Ikan sudah akrab di meja makan kita", "market", "Ikan adalah sumber protein, dan beberapa jenis juga menyediakan DHA dan EPA. Pilih jenis yang rendah merkuri dan sajikan sesuai usia anak.", fish),
    story("Satu kebiasaan yang bisa diulang", "prep", "Sajikan makanan keluarga dengan tekstur yang sesuai kemampuan anak. Beri kesempatan mencoba lagi tanpa memaksa ketika anak menolak.", complementary),
    story("Kenyang belum tentu cukup", "rice", "Nasi menyediakan energi, tetapi anak juga membutuhkan lauk, sayur, buah, dan sumber lemak. Variasikan pilihan agar kebutuhan gizi tidak bergantung pada satu makanan.", complementary),
    story("Lemak baik tidak harus mahal", "groceries", "Telur, ikan, dan pangan rumahan lain bisa menjadi bagian dari menu yang beragam. Kandungan DHA, EPA, dan AA berbeda antara satu bahan dan bahan lain.", omega),
    story("Lemak dalam otak dan mata", "oil", "DHA adalah salah satu komponen membran sel dan banyak ditemukan di otak serta retina. Perannya tidak berarti satu makanan dapat menentukan kecerdasan anak.", omega),
    story("DHA, EPA, dan AA tidak sama", "eggs", "DHA dan EPA termasuk omega-3. AA, atau asam arakidonat, termasuk omega-6. Ketiganya ditemukan dalam tubuh, tetapi tidak memiliki fungsi yang identik.", omega),
    story("DHA: dari ikan ke membran sel", "fish", "DHA banyak ditemukan di otak dan retina. Ikan berlemak dapat menyediakan DHA bersama zat gizi lain.", omega),
    story("EPA: omega-3 dengan peran berbeda", "mackerel", "EPA terdapat pada ikan dan merupakan bahan pembentuk sejumlah molekul pensinyalan dalam tubuh. EPA bukan pengganti DHA.", omega),
    story("AA: bagian dari keluarga omega-6", "egg", "AA merupakan salah satu asam lemak dalam membran sel dan terlibat dalam pensinyalan. Telur dan sumber protein hewani lain dapat menyumbang AA.", omega),
    story("Cari di pasar, bukan hanya di rak suplemen", "ice", "Ikan rendah merkuri, seperti sarden, bisa menjadi pilihan keluarga. Telur dan lauk lain membantu melengkapi pola makan, meski profil asam lemaknya berbeda.", fish),
    story("Kalau anak belum suka ikan", "flakes", "Coba porsi kecil, tekstur yang mudah dimakan, dan cara masak yang berbeda. Buang duri, lalu kenalkan lagi pada kesempatan berikutnya tanpa memaksa.", complementary),
    story("Jangan cuma mengejar DHA", "tray", "Pertumbuhan memerlukan lebih dari satu nutrien. Protein, energi, zat besi, dan zat gizi lain tetap dibutuhkan dalam pola makan sehari-hari.", complementary),
    story("Kapan pola makan perlu diperiksa?", "growth", "Bila pertumbuhan melambat, variasi makanan sangat terbatas, atau makan sering sulit, diskusikan riwayat makan dan kurva pertumbuhan dengan tenaga kesehatan.", complementary),
    story("Buat pilihan yang sanggup dijalani", "basket", "Gunakan bahan yang biasa ditemukan keluarga. Menu sederhana yang bervariasi dan bisa dijalani rutin lebih berguna daripada terpaku pada satu bahan.", complementary),
    story("Apakah DHA membuat anak cepat pintar?", "lime", "Tidak ada jaminan seperti itu. DHA penting bagi tubuh, tetapi perkembangan anak juga dipengaruhi banyak hal, termasuk kesehatan, pola makan, dan stimulasi.", omega),
    story("Haruskah anak makan ikan setiap hari?", "sardines", "Tidak harus setiap hari. Variasikan sumber protein, pilih ikan rendah merkuri, dan sesuaikan porsi serta tekstur dengan usia anak.", fish),
    story("Mulai dari isi piring", "spread", "Utamakan variasi makanan dengan sumber energi, protein, dan lemak. Jika kebutuhan anak sulit dipenuhi, bicarakan pilihan yang tepat dengan tenaga kesehatan.", complementary),
    story("Bacaan lebih lanjut", "book", "", [kemenkes, omega, fish, complementary]),
  ],
  gut: [
    story("Perut Anak Sehat, Moms Lebih Tenang", "cover"),
    story("Diare masih terjadi pada anak", "cup", "Survei Kesehatan Indonesia 2023 mencatat prevalensi diare 7,4% pada anak usia 1–4 tahun.", ski, [["7,4%", "Anak usia 1–4 tahun"]]),
    story("Pertumbuhan tidak ditentukan satu produk", "meal", "Pada 2024, 19,8% balita di Indonesia mengalami stunting. Angka itu bukan bukti bahwa probiotik mencegah atau mengatasi stunting.", kemenkes),
    story("Yang hilang bukan hanya air", "water", "Saat diare, tubuh kehilangan cairan dan elektrolit. Pada anak, mengenali dehidrasi dan mengganti cairan yang hilang lebih penting daripada mencari probiotik.", diarrhea),
    story("Antibiotik tidak selalu diperlukan", "medicine", "Tidak semua diare disebabkan bakteri yang perlu antibiotik. Jangan membeli atau menggunakan antibiotik tanpa arahan tenaga kesehatan.", diarrhea),
    story("Apa yang harus didahulukan?", "path", "Perhatikan kemampuan anak minum, tanda dehidrasi, dan perubahan kondisinya. Oralit membantu mengganti cairan dan elektrolit yang hilang saat diare.", diarrhea),
    story("Usus lebih dari saluran makanan", "intestine", "Usus mencerna makanan, menyerap zat gizi, dan menjadi rumah bagi banyak mikroorganisme. Keluhan perut tidak otomatis menunjukkan gangguan pada mikrobiota.", probiotics),
    story("Apa itu probiotik?", "garden", "Probiotik adalah mikroorganisme hidup yang memberikan manfaat kesehatan bila diberikan dalam jumlah memadai. Tidak semua makanan fermentasi terbukti memiliki manfaat seperti itu.", probiotics),
    story("Tidak semua mikroba berbahaya", "textile", "Mikrobiota usus terdiri dari berbagai mikroorganisme. Tidak tepat membagi semuanya hanya menjadi bakteri baik dan jahat; konteksnya penting.", probiotics),
    story("Probiotik bukan obat yang langsung menyembuhkan", "shadow", "Untuk beberapa kondisi, strain tertentu dapat dipertimbangkan sebagai tambahan. Probiotik tidak menggantikan rehidrasi atau pemeriksaan bila anak memburuk.", probiotics),
    story("Kapan probiotik dipertimbangkan?", "towel", "Keputusannya bergantung pada jenis keluhan, usia, kondisi kesehatan, dan strain yang dipakai. Tidak semua anak dengan diare memerlukannya.", probiotics),
    story("Saat diare, cairan dulu", "glasses", "Gunakan oralit sesuai petunjuk. Lanjutkan ASI dan makanan yang dapat ditoleransi anak. Periksakan anak bila terlihat ada tanda dehidrasi atau minum makin sulit.", diarrhea),
    story("Nama strain itu penting", "seeds", "Bukti untuk satu strain tidak otomatis berlaku untuk strain lain, bahkan bila nama spesiesnya sama. Pilih berdasarkan kondisi yang diteliti dan arahan tenaga kesehatan.", probiotics),
    story("Lebih banyak belum tentu lebih baik", "cups", "Tidak ada aturan dosis yang berlaku untuk semua probiotik. Ikuti petunjuk produk dan nasihat tenaga kesehatan, terutama untuk anak dengan kondisi khusus.", probiotics),
    story("Probiotik bukan pengganti makanan", "table", "Anak tetap membutuhkan makanan yang bervariasi dan sesuai usia. Probiotik, jika diperlukan, hanya berperan sebagai tambahan.", complementary),
    story("Serat datang dari makanan sehari-hari", "fiber", "Buah, sayur, kacang-kacangan, dan serealia dapat membantu menambah variasi dan serat dalam menu. Sesuaikan tekstur dan porsinya dengan usia anak.", complementary),
    story("Yogurt tidak selalu sama dengan probiotik", "yogurt", "Yogurt bisa menjadi bagian dari menu sesuai usia. Adanya kultur pada produk tidak berarti manfaat klinisnya sama dengan strain tertentu yang diteliti.", probiotics),
    story("Kalau anak sedang minum antibiotik", "pharmacy", "Beberapa probiotik telah diteliti untuk mencegah diare terkait antibiotik pada anak. Jangan menghentikan antibiotik sendiri atau menggantinya dengan probiotik.", cochrane),
    story("Kapan anak perlu segera diperiksa?", "bottle", "Cari pertolongan bila anak sangat lemas, sulit minum, buang air kecil jauh berkurang, atau ada darah pada tinja. Jangan menunda untuk menunggu efek probiotik.", diarrhea),
    story("Beberapa anak perlu lebih hati-hati", "leaf", "Untuk bayi prematur, anak yang sakit berat, atau anak dengan daya tahan tubuh lemah, konsultasikan lebih dulu sebelum memberi probiotik.", probiotics),
    story("Baca cara menyimpan", "jar", "Periksa petunjuk suhu penyimpanan dan tanggal kedaluwarsa pada kemasan. Cara penyimpanannya bisa berbeda antarproduk.", probiotics),
    story("Bisakah probiotik menggantikan oralit?", "ceramic", "Tidak. Oralit mengganti cairan dan elektrolit. Bila probiotik dipertimbangkan, perannya berbeda dan tergantung pada produk serta kondisi anak.", diarrhea),
    story("Perlu diminum setiap hari?", "sprouts", "Tidak semua anak membutuhkan probiotik rutin. Pertimbangkan alasan pemakaian, bukti untuk produk yang digunakan, serta kondisi anak.", probiotics),
    story("Urutannya sederhana", "hydration-meal", "Utamakan cairan, teruskan pemberian makan, dan kenali tanda anak perlu diperiksa. Baru setelah itu pertimbangkan apakah probiotik punya peran.", diarrhea),
    story("Bacaan lebih lanjut", "notebook", "", [diarrhea, ski, kemenkes, probiotics, cochrane]),
  ],
  sun: [
    story("Rahasia Orang yang Jarang Sakit", "cover"),
    story("Infeksi saluran napas punya banyak penyebab", "city", "Paparan virus dan kondisi lingkungan ikut memengaruhi risiko. Tidak tepat memakai satu zat gizi untuk menjelaskan mengapa seseorang sering sakit.", ari),
    story("Di mana posisi vitamin D?", "desk", "Vitamin D terlibat dalam fungsi imun. Namun peran biologis itu berbeda dari bukti bahwa suplemen bisa mencegah infeksi pada semua orang.", ari),
    story("Matahari melimpah, paparan tiap orang berbeda", "park", "Waktu yang dihabiskan di luar ruangan, pakaian, warna kulit, dan faktor lain memengaruhi pembentukan vitamin D oleh kulit.", vitamin),
    story("Sumber vitamin D", "food", "Ikan berlemak, kuning telur, dan beberapa makanan fortifikasi menyumbang vitamin D. Sinar UV juga memicu pembentukannya di kulit, tetapi bukan alasan mengabaikan perlindungan kulit.", vitamin),
    story("Peran paling jelas: kesehatan tulang", "mineral", "Vitamin D membantu tubuh menyerap kalsium, yang diperlukan untuk mineralisasi tulang. Kekurangan berat dapat menyebabkan rakitis pada anak atau osteomalasia pada orang dewasa.", vitamin),
    story("Mendukung fungsi imun bukan berarti mencegah infeksi", "ripple", "Sel imun dapat merespons vitamin D. Untuk mengetahui apakah suplemen mencegah infeksi dalam kehidupan sehari-hari, diperlukan uji klinis, bukan hanya penjelasan mekanisme.", ari),
    story("Keluhan saja tidak memastikan defisiensi", "linen", "Lelah atau nyeri otot dapat memiliki banyak penyebab. Tenaga kesehatan menilai gejala, faktor risiko, dan apakah pemeriksaan diperlukan.", guideline),
    story("Suplemen bukan target untuk semua orang", "bottle", "Kebutuhan berbeda menurut usia dan kondisi kesehatan. Diskusikan kebutuhan suplemen dengan tenaga kesehatan jika ragu, terutama bila sedang menjalani perawatan.", guideline),
    story("Dosis tinggi bisa merugikan", "salts", "Vitamin D berlebihan dari suplemen dapat meningkatkan kadar kalsium darah dan merusak ginjal. Jangan menaikkan dosis sendiri.", vitamin),
    story("Apa yang ditunjukkan uji klinis?", "journal", "Meta-analisis 2025 tidak menemukan perlindungan yang signifikan secara statistik dari suplementasi vitamin D terhadap infeksi saluran napas akut secara keseluruhan.", ari),
    story("Mitos: makin tinggi dosis, makin baik", "shutters", "Tidak. Vitamin D dibutuhkan tubuh, tetapi dosis berlebihan juga membawa risiko. Jangan menyamakan batas atas asupan dengan dosis yang perlu dicapai.", vitamin),
    story("Apa yang bisa dibawa pulang?", "curtain", "Penuhi kebutuhan gizi, kenali faktor risiko, dan bedakan manfaat vitamin D untuk tulang dari klaim soal pencegahan infeksi.", vitamin),
    story("Apakah semua orang perlu cek vitamin D?", "glass", "Pemeriksaan rutin tidak selalu diperlukan pada orang sehat. Tanyakan kepada tenaga kesehatan bila ada gejala, faktor risiko, atau kondisi yang mengubah kebutuhan Anda.", guideline),
    story("Bacaan lebih lanjut", "notes", "", [vitamin, guideline, ari]),
  ],
};

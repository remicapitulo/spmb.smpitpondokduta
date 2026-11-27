// Bank Soal Tes Potensi Murid SMPIT Pondok Duta
// Terbagi menjadi 2 Kelompok Utama:
// 1. AKADEMIK (60 Soal):
//    - Matematika: 15 Soal
//    - Bahasa Indonesia: 15 Soal
//    - IPA: 15 Soal
//    - Bahasa Inggris: 15 Soal (Standar Ujian Sekolah Kelas 6 SD)
// 2. PSIKOTES (25 Soal):
//    - Psikotes: Logika, Verbal, Numerik, dan Spasial/Figural

export type KelompokTesPotensi = 'AKADEMIK' | 'PSIKOTES';
export type MapelTesPotensi = 'Matematika' | 'Bahasa Indonesia' | 'IPA' | 'Bahasa Inggris' | 'Psikotes';

export interface SoalTesPotensiItem {
  id: string;
  nomorUrut: number;
  kodeMapel: string;
  kelompok: KelompokTesPotensi;
  mapel: MapelTesPotensi;
  bobot: number;
  pertanyaanHtml: string;
  pilihan: string[];
  kunciIndex: number;
}

export const BANK_SOAL_TES_POTENSI: SoalTesPotensiItem[] = [
  {
    "id": "SOAL-1",
    "nomorUrut": 1,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Diketahui titik A(-2, 1), B(3, 1), C(5, 3), dan D(0, 3) merupakan koordinat titik sudut suatu bangun. Bangun datar ABCD tersebut berbentuk . . . .<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">jajargenjang<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">persegi panjang<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">trapesium<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">layang-layang<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-2",
    "nomorUrut": 2,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Diketahui jarak antara kota A dan kota B adalah 80 km. Pada pukul 10.00 Bu Rahma berangkat dari kota A menuju kota B dengan kecepatan rata-rata 28 km/jam. Pada waktu bersamaan, Bu Lia berangkat dari kota B menuju kota A dengan kecepatan rata-rata 32 km/jam. Mereka berangkat mengendarai mobil melalui jalan yang sama. Pada pukul berapakah mereka akan berpapasan?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Pukul 11.20<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Pukul 11.30<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Pukul 11.45<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Pukul 11.40<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-3",
    "nomorUrut": 3,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Sebuah taman kota memiliki taman berbentuk persegi. Panjang sisi taman tersebut 50 m. Di sekeliling taman akan dipasang lampu. Jarak antarlampu 5 meter. Banyaknya lampu di taman kota sebanyak . .<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">40<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">30</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">35</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">45</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-4",
    "nomorUrut": 4,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Perhatikan gambar berikut<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh3.googleusercontent.com/KAakvU8jwQFYYOstKIXsBp7mjrlAeC-XNddxPGXYBuAvysvC0Vk2yFGyO4Go5bOrBWFRCdnNV9NlhZ9FBPENw7kQ_HCPY8DmCCRNWU-VqMQeMH-r75lGB9HILEh9q_rYjcJ9Co1UEYk4UIgvAWnkVUHuPKtLVOE2S7ZTIEev8zPTz_wIHj5aGkEePo7XoP1hz2fV\" alt=\"bintang\" width=\"448\" height=\"201\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">4</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">2</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">6</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">5</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-5",
    "nomorUrut": 5,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Bu Ratna mempunyai beberapa meter kain. Sepanjang 38% bagian digunakan untuk menghias tutup kulkas. <sup>2</sup>&frasl;<sub>5</sub> bagian digunakan untuk menghias tudung saji. <sup>1</sup>&frasl;<sub>4</sub> bagian digunakan untuk menghias gaun, sedangkan 0,02 bagian kain disimpan. Pernyataan berikut yang benar adalah ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">kain terpendek adalah kain yang disimpan.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">kain terpanjang adalah kain yang digunakan untuk menghias tutup kulkas.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">kain yang digunakan untuk menghias tudung saji lebih pendek daripada kain yang digunakan untuk menghias gaun.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">kain yang digunakan untuk menghias gaun lebih panjang daripada kain yang digunakan untuk menghias tutup kulkas.<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-6",
    "nomorUrut": 6,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Diketahui pecahan 1,78; <sup>7</sup>&frasl;<sub>3</sub>; 126%; 1&#8239;<sup>3</sup>&frasl;<sub>5</sub> . Urutan pecahan dari yang terkecil adalah ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">126% ; 1&#8239;<sup>3</sup>&frasl;<sub>5</sub> ; 1,78 ; <sup>7</sup>&frasl;<sub>3</sub><br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">126% ; 1&#8239;<sup>3</sup>&frasl;<sub>5</sub> ; <sup>7</sup>&frasl;<sub>3</sub> ; 1,78<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">1&#8239;<sup>3</sup>&frasl;<sub>5</sub> ; 126% ; 1,78 ; <sup>7</sup>&frasl;<sub>3</sub><br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">1&#8239;<sup>3</sup>&frasl;<sub>5</sub> ; 1,78 ; <sup>7</sup>&frasl;<sub>3</sub> ; 126%<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-7",
    "nomorUrut": 7,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Perhatikan gambar berikut!<img src=\"https://lh3.googleusercontent.com/EfSfM3Cb1gM-uOxq1O4LkRTorcwZI4GGm13HQ9WGD-M-fm30zivDsiCT_1gyBjhQATmoa41yRwFzivDWMjnBf2hwcFZCa1HxD4184ejv92KQuJiQ-5C64igatTgGYxpNMF4sSNvqUC1J7R2cpRTadajrCqoySjTCLiwmO03OmPiEpVwxmd5UwMP0rZbDYoz7oL_s\" alt=\"kubus\" width=\"616\" height=\"267\" class=\"img-fluid atto_image_button_text-bottom\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">34 kubus satuan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">36 kubus satuan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">24 kubus satuan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">66 kubus satuan<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-8",
    "nomorUrut": 8,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Sebuah kardus berbentuk kubus dengan panjang rusuk 72 cm. Kardus tersebut mampu memuat 648 balok satuan yang berukuran sama. Panjang balok satuan 12 cm dan lebar 6 cm. Banyak tumpukan balok satuan dalam kardus ada ....</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">4</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">12</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">9</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">6</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-9",
    "nomorUrut": 9,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Luas bagian bangun yang diarsir adalah .... cm<sup>2</sup><br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh4.googleusercontent.com/YxPLPNBu5AjNJ6M4JPgPvD60Go49R1O_4hLjh7STD5U6LLKbwlB6Oayym6axcbPHL-iLpvyQTJ4tRvnYYki5kqufVcR0xphauTfR9bL6Dkwb9--9-7ri0gJsD888h3BMKLgd-DDjW_x_3XsMdCvUmja3_PgG3OyFyOutUFhkKbOetmME57z7T2mXHnY4GCFvwy4F\" alt=\"grafik\" width=\"230\" height=\"232\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">231<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">369,6<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">462<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">924<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-10",
    "nomorUrut": 10,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Ibu memiliki 2 lembar kain berbentuk persegi yang berukuran sama. Panjang sisi kain tersebut 95 cm. Pada bagian tengah kedua kain tersebut dipasang kain batik berbentuk belah ketupat. Diagonal belah ketupat 24 cm dan 30 cm. Luas kain yang tidak tertutup kain batik adalah .... cm<sup>2</sup>.<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">17.330<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">8.305<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">2.305<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">1.730<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-11",
    "nomorUrut": 11,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Diagram lingkaran di samping menunjukkan data penyakit yang diderita pasien di sebuah rumah sakit. Jika banyak pasien hipertensi ada 68 orang, banyak pasien diare adalah . . . orang<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh3.googleusercontent.com/Z-yI5s6U8s7Y3aQ5PssSIeqT_qkWV6J67IqyJCTqQHRG4-l7LG1U6hBahpJgjIk6-fOUWF7FFiwJpkATGPvxGtxHb3sMmdda2-zo_ndWytfFjIy4H7eAhxnjLJaIIeYpfjy7kJFoJn9b_aTg8iBDPUBX-Z8gru4zQ_cX7Gzs_1I64Qt-FZ0uPQNKvRfv3O-agqMq\" alt=\"grafik\" width=\"273\" height=\"256\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">90<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">60</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">80</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">120</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-12",
    "nomorUrut": 12,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Perhatikan gambar berikut!<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh5.googleusercontent.com/VDMkRWxj7PWhCfZarlOvpUXdqfz_-3jzQyOWoN1KTsFFWUXxlijwi3G_BXubR3TAZlPwzIH2_kA259cyHuus2YwaXjcWHl1q82HeRJZygw9EouOSuegmYN6241_HEZORXQ3XsZ4Jsco1XRS71J5HmGT70xDHjRtDKxJln_GErFGo2asQiOjaF2y24aEoJ62jFo6l\" alt=\"jarak\" width=\"597\" height=\"156\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">31,2 km<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">28,8 km<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">34,56 km<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">37,44 km<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-13",
    "nomorUrut": 13,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Sebuah bak penampungan air berbentuk gabungan tabung dan setengah bola di bagian atasnya. Diameter tabung sama dengan diameter setengah bola yaitu 14 dm, dan tinggi bagian tabung adalah 15 dm. Saat ini bak bagian tabung sudah terisi air sebanyak <sup>1</sup>&frasl;<sub>3</sub> bagian. Jika bagian tabung yang masih kosong akan diisi penuh menggunakan keran dengan debit 11 liter/menit, maka waktu yang diperlukan untuk mengisi penuh bagian tabung tersebut adalah …. (&pi; = <sup>22</sup>&frasl;<sub>7</sub>)</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">140 menit (2 jam 20 menit)</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">120 menit (2 jam)</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">180 menit (3 jam)</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">210 menit (3 jam 30 menit)</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-14",
    "nomorUrut": 14,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Rata-rata nilai ujian Matematika dari 28 murid kelas VI adalah 81,5. Ketika nilai dari dua orang murid susulan yaitu Rafi dan Dinda digabungkan, rata-rata nilai seluruh murid menjadi 82,2. Jika nilai Rafi 5 poin lebih tinggi daripada nilai Dinda, maka nilai ujian Matematika Rafi adalah ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">94,5</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">89,5</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">92,0</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">96,0</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-15",
    "nomorUrut": 15,
    "kodeMapel": "mtk",
    "kelompok": "AKADEMIK",
    "mapel": "Matematika",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Jarak antara Kota A dan Kota B adalah 275 km. Pak Ahmad berangkat dari Kota A menuju Kota B pukul 06.30 menggunakan mobil dengan kecepatan rata-rata 60 km/jam. Pada pukul 07.00, Pak Budi berangkat dari Kota B menuju Kota A melalui jalur yang sama dengan kecepatan rata-rata 62,5 km/jam. Jika di tengah perjalanan Pak Ahmad sempat berhenti mengisi bahan bakar selama 12 menit, pada pukul berapakah mereka berdua akan berpapasan?</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">09.12</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">08.48</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">09.00</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">09.24</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-16",
    "nomorUrut": 16,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kalimat ajakan tepat untuk melengkapi pidato tersebut adalah ...<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/b3HZYhZiFU76uShLBU4FUCnent2YxMcK699BrCtSpFvndeXYjVlVh2RtZ0kadHfGRh18AC2CWk1Ld71KW7U_uf747R-LtprBiQC-BYJ2rPhmitBl-OhXUJvYjqY_ue5KG9HDB3t1egOvWFfGvaexxZh1nbkSs5sOSP63SeX1TgjVW6i-PhH4WDbdMXrVhptLnReu\" alt=\"pidato bindo\" width=\"545\" height=\"257\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Oleh karena itu, marilah kita menerapkan pola hidup sehat dalam keluarga<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Marilah kita rajin periksa ke puskesmas untuk mengecek kesehatan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Hendaknya kita menerapkan pola hidup sehat dalam keluarga<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Dengan menerapkan pola hidup sehat, kita akan ikut menjaga kesehatan keluarga<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-17",
    "nomorUrut": 17,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kalimat tanya sesuai dengan isi paragraf kedua adalah ....<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh4.googleusercontent.com/IK3QIPT4Abi7gLklYS-B_HA3gFs1uJNk86q8rbAG9TWjIydU_lD-m4rxdMcRxrbnw0uung5Qgd8ZqzsVP7CKTsI39VeEx5SK1XeEUfxKEv_OrmB70N2Ix02wlbvUzowy5EZoAJ5j4APG_IjLEgdaOGlyZcdWN4TqJmKnKnptFuOsAR1AnidVOzX7-uk7Gyl9eUsM\" alt=\"bindo\" width=\"480\" height=\"610\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Apa yang ditemukan peneliti di dasar laut lepas pantai California?<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Bagaimana cara cumi-cumi ungu menyerang mangsanya?<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Mengapa cumi-cumi berwarna ungu hidup di dasar laut?<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Di mana cumi-cumi ungu bermata besar bersembunyi dari musuh?<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-18",
    "nomorUrut": 18,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Jenis paragraf tersebut adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/ItQLnTxJn61PLR2sM4f3lebwinLK6TuZDttKPC55Kw8PQtgm3n0dOV_yiYd6Tu3wO0jHrS0cp8VyaVsjZXFUjQHnyAIttulOy3uKjGWbVf1C0T7Bi_QM0IfghMDES-eYZrGtFL4yAtJkfTTwxTF3VDXzNZpqRT0dJuvyZ7eKi57DXnIq9_AMFurWW894WuA0lUz_\" alt=\"bindo\" width=\"640\" height=\"290\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Narasi<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Deskripsi<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Eksposisi<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Persuasi<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-19",
    "nomorUrut": 19,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Deskripsi tepat gambar tersebut adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/Yoxs7bA2XIeFUV-LeBipOvevR7TEjIIzH_loMgTfZ8a3teLgNEVRP9v3qBCy_Oo0s7tAN-FnwmFJzW049ixxntSS-BtzKpvDeCHVnORZU9FpoRAjqwGLyw9n0M28-6lbzFYjvhxDiDomUvf06sliyf0h1n-wI8C_Lu1V-p72e0Y3rMhN6Gt7Qwdz30hAkkV6ywb8\" alt=\"burung cendrawasih\" width=\"429\" height=\"425\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Aku termasuk jenis burung. Aku memiliki kepala dengan jambul tegak. Aku juga memiliki bulu ekor yang sangat indah. Bulu ekorku dapat merekah seperti kipas<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Aku termasuk jenis hewan yang bisa terbang. Aku memiliki sayap. Aku juga memiliki bulu berwarna putih. Bentuk tubuhku kecil<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Aku termasuk jenis unggas. Aku memiliki bulu berwarna cokelat. Aku menghasilkan telur. Aku senang berada di dalam genangan lumpur<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Aku jenis hewan piaraan. Aku memiliki bulu-bulu halus. Warna buluku ada yang cokelat, hitam, dan putih. Aku juga memiliki misai<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-20",
    "nomorUrut": 20,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Bagaimana peneliti menemukan cumi-cumi ungu bermata besar?<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh3.googleusercontent.com/3gIsoRcw6eVoMotGO7hwLxRIZToDDVc29VsTPj6Nmw_mOoHErRYQcG2sJ0feXWmAdw3vF26S8m7kw9FjUsuP-CrEAJtoGHYboQviecSs0X2jo_Rd4RjVVyTj6dU9kPxQa949RNKZSKFIbELicesFfsqf9csAkRD1cZg8NMcqgipcl-oG_E1cOOl68b8yj0z4-n3r\" alt=\"cumi cumi\" width=\"480\" height=\"610\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Ketika peneliti menyapukan kamera di bawah permukaan laut lepas pantai California<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Ketika cumi-cumi sedang berburu makanan di dasar laut Samudra Pasifik<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Saat kapal Nautilus menyisir dasar laut Samudra Pasifik pada bulan Agustus 2016<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Saat cumi-cumi itu sedang menyerang mangsanya di lepas pantai California<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-21",
    "nomorUrut": 21,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kalimat tepat untuk melengkapi isi pantun tersebut adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh4.googleusercontent.com/iHjtqCNof03DTys-U6xp9pJail8UvN5buBixL6R4Zzl_dktw0ylNNAElFhVzrKyR41JGM7IqFMoSeoRRgRQ_2g3koojH6URviBZQZrlbufjw2WnJ9a0D8JfFEwRkM1a_3NfLp5zZPSkKC6sl07hs2t89mrBb3hoApujztl-2pspRdhx5jBo92hGOPMkuR4mJn2eq\" alt=\"pantun\" width=\"448\" height=\"216\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Kalau ada ulangan umum, marilah kita belajar bersama<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Belajar dengan giat dan tekun, jangan malas belajar bersama<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Jika mendapat nilai enam, lekaslah baca bukumu<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Belajar janganlah lupakan jam, untuk menyongsong cita-cita<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-22",
    "nomorUrut": 22,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Makna kata inovasi dalam teks tersebut adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh3.googleusercontent.com/65HANYlM_qUnZsJPSAky3wKWh3KJBH0QHgMYhgtSryb54XJlL88_EZdw2vb3StNXCqXyaJHFMJO3aHsSmcTXrp0bXsb7XM_9wqMm-ndMNEyB_lfegMpe3xY8wCIGB0g9OXmktKF4_M9MkKVb5GqgXOWm1-RsyFv3ri49_n6Qtp36G0-rdvojRokgvuyYUnEsE53j\" alt=\"inovasi\" width=\"941\" height=\"571\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">pembaharuan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">perencanaan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">penciptaan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">pemikiran<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-23",
    "nomorUrut": 23,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kalimat tepat untuk melengkapi laporan tersebut adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/TdVmkhwzchKiXVEWh9m9QTQvE-837TSVypnruW-CpjA8Mu5toZtHqr05T1TrWoDSdBwIrbBkIFjPQp2yrWTPYougmwM45tbMeR3-4ds4exE1dLtZz8C5OfbThjizmHT9bs2y3zqQNvGPN_GT2hvYk3YzPsvyWBBqVbAyTYCNhEZEnXfg_lBQwlqyo9bzcA8pVnmE\" alt=\"laporan\" width=\"776\" height=\"376\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Kebersihan kantin sekolah masih kurang karena masih terdapat sampah berserakan di sekitar kantin<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Akan ada pengumuman dari pihak sekolah tentang tata tertib yang harus dipatuhi setiap siswa jika jajan di kantin<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Akan ada kebijakan dari pihak sekolah juga sudah bersepakat mengatasi masalah kebersihan kantin karena membuat lingkungan sekolah tidak bersih<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Pihak kantin dan pihak sekolah juga sudah bersepakat mengatasi masalah kebersihan kantin sekolah<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-24",
    "nomorUrut": 24,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kebutuhan pemakaian kertas akhir-akhir ini semakin tinggi. Perusahaan pembuat kertas semakin banyak membutuhkan kayu sebagai bahan baku, sehingga penebangan pohon semakin tidak terkendali. Dampak jangka panjang sesuai ilustrasi tersebut adalah ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">banjir bandang, habitat hewan terganggu, dan punahnya jenis tumbuhan tertentu<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">abrasi, hewan kehilangan tempat hidupnya dan kerusakan pantai<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">banjir bandang, gempa bumi, dan tanah menjadi subur<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">erosi tanah, abrasi, dan kerusakan hutan<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-25",
    "nomorUrut": 25,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Keistimewaan tokoh biografi tersebut adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh4.googleusercontent.com/VnvOEKsTgT-J5gvpuPL6rWuM4P6Wa9uaYXoFUQXUUkeXx9V3ixwxdjadmP6jvaN1sTHzjeRdddpNdFABNvQRiYyN82Dc64yPA9HkVfKmhJp789136H7SvwrMj2nqVxHb1ib6hRFRGpdbQaa4ylFNPyWw-qYKJNbw5AQlJ3UEJzIIWlJtbo2WZdLHT0jjz1tjhtf9\" alt=\"biografi\" width=\"941\" height=\"1061\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">menciptakan sendiri lakon-lakon wayang yang akan dipentaskan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">membuat himne jurusan Teknik Sipil ITB<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">mendirikan ludruk ITB bersama budayawan Nirwan Dewanto<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">seseorang yang memiliki hasrat besar dalam bidang seni<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-26",
    "nomorUrut": 26,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Sifat yang dapat diteladani dari tokoh tersebut adalah..<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/vp5Wlw7QDE3DCoRFijtmwkfrcEs-s19DZiMvh9Q5z4n9aYLBSKSOa_W9agrZGBF8b1tkJZD0JYAtcuhpadzSo0eZG6iotrd3f1QlvKezsiuVs2_JCc96bcdkpqL8TTKEGGIiCwBaA6C29BGlKmZ7wfk3UrZ0nXssBno2BHqY_FeJr-BqvL6I2XVwhX0AWGS8RsjB\" alt=\"biografi\" width=\"941\" height=\"973\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Sejak duduk di bangku kelas tiga SD, N.H. Dini sudah mulai tertarik dengan dunia tulis-menulis.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">N.H. Dini merupakan salah seorang sastrawan yang dapat diperhitungkan keberadaannya di tanah air.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Hasil karya N.H. Dini sudah dikenal oleh masyarakat karena ia merupakan salah satu sastrawan terkenal di tanah air<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">N.H. Dini menghasilkan karya-karya novel terkenal, seperti Tirai Menurun, Namaku Hiroko, Pada Sebuah Kapai, La Barka, atau serial Kenangan.<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-27",
    "nomorUrut": 27,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Gagasan utama paragraf tersebut adalah...<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/r5QpWQKGDsDXCuvg7URwtccKjBZN-ralygI2EO9PCwyqsZcCL8VkfgZghQdZ_I00PBIKrnaQ7qxuT8N_QObntnqPo69vfzmTcQTeGCpICF7qhzQs41yMA3MgelbwusYcPN4j5NpoOcHPvlb0hEJhNffCQ_yQmXYL8LQpV6IO_O2Ub_44Ux_Vhh0Qaag_ozcVo2Cu\" alt=\"gagasan\" width=\"915\" height=\"769\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">peranan pendidikan karakter dalam membentuk kepribadian anak<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">perlunya penerapan pendidikan karakter di sekolah dan lingkungan sosial<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">perlunya penguatan karakter generasi muda untuk Generasi Emas 2045<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">keunggulan yang dimiliki generasi muda dalam persaingan global pada abad ke-21<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-28",
    "nomorUrut": 28,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Pernyataan yang merupakan kelemahan buku pada teks tersebut terdapat pada<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh3.googleusercontent.com/xxfVbDsaYIAVAJ46BgiS0qurSHtQcryEt6E499vS6frM_xTvzzmz61BUv4N59LTc1mzbU5dSd_HNemId6jPKqZ_i2YXMgYoVZRhYMX1BYdkj-x2aRIDbMOAvcWBVWj2EbxkwbJ4PRIglMWbBn2FCPNA_iZDJ28dYV72lmxEoZPPcioqadGTLNpp1w3JblYDghWCj\" alt=\"teks\" width=\"897\" height=\"983\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">paragraf kedua kalimat keempat<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">paragraf kedua kalimat ketiga<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">paragraf pertama kalimat keempat<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">paragraf pertama kalimat ketiga<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-29",
    "nomorUrut": 29,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kalimat utama paragraf tersebut ditandai kalimat berangka<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh3.googleusercontent.com/u5HxBwiIIFYnSF1DOatY4Ir1v5Eh5zcGpU03dARejeM7mg-b-5JgseLnruPAuYPMhPDMLb1h1tP0-idhNbiezO5U1veaTXDLapbJZNA7gzctyRYOX-qHUu54QoJk9FD69zdazKm5yBRFcNJX1Gwy2xLDVHZIY4ObiZvT-6C_m7OvAs_IOuapIqNnSgz1a9RhjSIN\" alt=\"teks\" width=\"916\" height=\"676\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">1)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">2)</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">3)</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">4)</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-30",
    "nomorUrut": 30,
    "kodeMapel": "bindo",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Indonesia",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Simpulan paragraf tersebut adalah</p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/_3yBuGEnPgVIEOYduTvlfsvR6frQ3jHPchcAICTYiQpYhtMpRFDavAlY5JJLZziJXVV8MQ0hRxuMpcrUy3k-7QOHHv_px7_gemHxCThvg81AYBDbtJ3eEhW0-Gmoi7dFmWgNBwdycMC4nBGrWczedQHUkqK0gZM0fsKadVj4UtjHj0eWromc2-b4gUaMChOC9X5b\" alt=\"teks\" width=\"906\" height=\"742\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Penggunaan bahasa ibu sangat penting dalam proses pembelajaran agar mudah dipahami siswa.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Kebanyakan siswa kesulitan menangkap pelajaran karena menggunakan bahasa pengantar yang tidak dipahami<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Global Education Monitoring sangat berjasa dalam membantu proses pembelajaran tingkat permulaan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Penggunaan bahasa ibu perlu ditingkatkan agar generasi mendatang tidak kehilangan bahasa ibu.<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-31",
    "nomorUrut": 31,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Pasangan kegiatan dan perubahan wujud benda yang benar ditunjukkan nomor .<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh4.googleusercontent.com/XxvcN5wOf_Yb2uTFJIqTUcvGz9md63xzXm37cKzK3ttZwg373MJ4EUTpzh74MYLqlM0kR5pXgRYTThHDorxmc6NOX9Scc72LXu9VHXERYGQCxgPyCg1IjEcooxlvuN5RczmHVtp8m-YfGfTe9OPoBVBuUYd_hdBfdDbNaE3O1XnA8rS8tw4QIoY2XVnzZz7mymn6\" alt=\"perubahan wujud benda\" width=\"579\" height=\"195\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">(1), (3), dan (5)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(1), (2), dan (3)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(2), (3), dan (4)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(3), (4), dan (5)<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-32",
    "nomorUrut": 32,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Alat-alat yang mempunyai perubahan energi yang sama saat digunakan, ditunjukkan oleh nomor<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh4.googleusercontent.com/yEjB3fo8uv0pb1UxMpulBvylu7vRacVDhoxqj0YUio_fagXzn9VgKx_pfK-k6_NI-DIGzt_AM1CsOG4Qgq9zUkKUXpF-88Xwu1We-VHUzjhvbMpflX9wmZh-uL0WTR0OU-ZCT2Wdha_V-LtEORstCGvCGYfXx1qhkm8-2nvnjSU0b28iGGmZdPtHmUVXWiuw8Zch\" alt=\"perubahan energi\" width=\"579\" height=\"185\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">II dan IV<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">I dan II<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">I dan III<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">III dan IV<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-33",
    "nomorUrut": 33,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kegiatan seperti pada gambar, secara berurutan menunjukkan sifat gaya<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/8SdMyuUZ7hrdXdYtSnaw3hfJZvFzeEXoCsEysxjVpxrwz9hlokPQ45-HpHyxHqahxKegtP7pTgrXg1elwZxp0IlH7Qzzd6ZmiXcu5EsgMmdRBcUhPz_PxSDBnoqbGkd8UZlmTY1BKT6AO6QiCJ71hLZ-Mz-nJNcxFRHBHbWNnAtfM4YPir4t6YFlqYIK8XNM_nMl\" alt=\"gaya\" width=\"552\" height=\"182\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">mengubah bentuk benda, menjadikan benda diam menjadi bergerak, mengubah arah gerak benda.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">menjadikan benda diam menjadi bergerak, mengubah bentuk benda, mengubah arah gerak benda.</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">mengubah bentuk benda, mengubah arah benda, menjadikan benda diam menjadi bergerak.<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">mengubah arah benda, mengubah bentuk benda , menjadikan benda diam menjadi bergerak<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-34",
    "nomorUrut": 34,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Balon pada percobaan tersebut menunjukkan kerja paru-paru. Peristiwa yang terjadi pada balon jika simpul karet ditarik ke bawah adalah ....</p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh6.googleusercontent.com/Ns62vo0Dn8S47B4BGOiKL9XFl61R-EFHKki81BVqvGHLDELhExzEzy1rJbXSWCKh5lybGyOvkAYOVyzUDKLRodIygAt_iW22J42v2QYBq7PjLoClix6SlHjt8qHZzhljqHVYVKll1AQ-5BcJTUgkuKSwPEZ9im3CPdZc2Mzb4uzoJxroVZQIA3592lrSXIsqxA-e\" alt=\"paru-paru buatan\" width=\"285\" height=\"224\" class=\"img-fluid atto_image_button_text-bottom\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">balon mengembang menunjukkan paru-paru membesar ketika kita menarik napas<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">balon mengembang menunjukkan paru-paru mengecil ketika kita menghembuskan napas<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">balon menyusut menunjukkan paru-paru mengecil ketika kita menghembuskan napas<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">balon menyusut menunjukkan paru-paru membesar ketika kita menarik napas<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-35",
    "nomorUrut": 35,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Perubahan energi yang terjadi seperti pada gambar adalah<br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh5.googleusercontent.com/coN9d8yd_hALaRrYGeoh73yWgGje1iAl025SSqCTOYrbVNoptd3HQcgvnN8KRfXmo2j-eB056VrbcTSh5HLtVsUQWUBD71PwAtqa8l2IJ-KvKB-lMiSdtpIqD2JhKesUZBzFelCRVMqW4_K4XmClvmUJsuTC41Lbc7mnAHd9pDZ6S19dIxaYE-7RyZKf_uMu_WYT\" alt=\"energi\" width=\"316\" height=\"184\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">gerak &rarr; listrik &rarr; cahaya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">kimia &rarr; listrik &rarr; cahaya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">listrik &rarr; kimia &rarr; cahaya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">kimia &rarr; kinetik &rarr; cahaya<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-36",
    "nomorUrut": 36,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\"></p><p dir=\"ltr\">Cara pembuatan magnet seperti pada gambar secara berurutan adalah<br></p><p dir=\"ltr\"><img src=\"https://lh4.googleusercontent.com/JSALvl2hD8pSf8oXmW_t-X-RoCQYjaStapaCqwO0nx_NK963MSAX3kUDIgzkbIJcyfXIvRGkFR9pRhgAvePPzXogQICWDl8JzOseKE2s9kWtYa3mPkU9ru8irc65R7vKNX6tQsLh7iJvF7rmMcjHDERBUxn2bZCyLuCnNliKLBII--PNCQbSvsVGRbp1TGQUr5gk\" alt=\"magnet\" width=\"406\" height=\"168\"></p><br><p></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">elektromagnet dan gosokan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">gosokan dan elektromagnet<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">elektromagnet dan induksi<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">induksi dan elektromagnet<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-37",
    "nomorUrut": 37,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Seorang anak bersepeda ke sekolah melewati jalanan yang berdebu. Apabila debu tersebut terhirup masuk ke dalam tubuh dapat mengakibatkan penyakit pada pernapasan. Tindakan yang tepat untuk melindungi organ pernapasan berdasarkan ilustrasi tersebut adalah ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">memakai masker pada saat berkendara di jalan raya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">sebisa mungkin menahan napas saat berada di jalan raya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">menghindari berpapasan dengan kendaraan di jalan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">memilih jalan lain walaupun jarak tempuh lebih jauh<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-38",
    "nomorUrut": 38,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "Perhatikan tabel berikut!<br><img src=\"https://lh6.googleusercontent.com/YfDIrnFuZaK3b_EyBszSsL7t2tXo8Px5Ytb3mXczUXQ5LVoB680Mqmed6SXywm9kGDbDSlSHF-faCezZCNtHLk4jnqs60dy4OZTV1Sn8fHbfXzcKBeF40nimcnyE_vWlTwX4ZwJoMRjT6a7GoBi47rP6WVmVQ6UmJOWQljFGimmknY1FfKMIqxKJ30_0jUnHU_wl\" alt=\"perkembangbiakan\" width=\"512\" height=\"187\" class=\"img-fluid atto_image_button_text-bottom\"><p dir=\"ltr\" style=\"text-align: left;\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">(1) – (S), (2) – (P), dan (3) – (T)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(1) – (R), (4) – (U), dan (5) – (S)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(2) – (P), (3) – (Q), dan (4) – (S)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(3) – (T), (5) – (R), dan (6) – (P)<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-39",
    "nomorUrut": 39,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "Perhatikan gambar berikut<br><img src=\"https://lh6.googleusercontent.com/ZkJynLqoB51x-woo4PIk6rm-wVvtH3VN_haZLIE8YjCkXSesjXh0GkwTCtjSOC-ndb3vtN7hZV1896aNIDHx9UEWRbyDWX6fYo3gPDTtYLKPB4dvLZel2jyhuz01om8LYOQdcILJ84cKQ8IfZsfy6VEvFcLVtD2dcm4tkAuYCwhf5SV8feJZk6tpmYStwRpYL2Yx\" alt=\"gerak pasif\" width=\"368\" height=\"282\" class=\"img-fluid atto_image_button_text-bottom\"><p dir=\"ltr\" style=\"text-align: left;\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">(3) dan (4)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(2) dan (3)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(1) dan (4)<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">(1) dan (2)<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-40",
    "nomorUrut": 40,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Petani padi mengalami kerugian karena hasil panen yang kurang bagus. Tanaman padi rusak karena salah satu tahapan daur hidup walang sangit. Tahapan yang merugikan petani padi tersebut adalah...<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">imago<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">telur<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">larva<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">pupa<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-41",
    "nomorUrut": 41,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Perhatikan gambar berikut!<br></p><p dir=\"ltr\" style=\"text-align: left;\"><br></p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"https://lh5.googleusercontent.com/hrnxcDI8QwAe1gGYWyolhjWXucGBlgM-dE77WXkvwL1uaeYkEF9GLTwvRyTIGNCYXdRQh8faKIceQZuAdJkuGzpa6bbNEPig9IqPkjPRXE_ByJ3QYmvqDxQMjfctOZ7i1M5hvqNjg5496Ipcjuv09FDybdN0xGPLaiEy1e1rmHw7KavnkqhAZzqH_QUo7NsJnPtw\" alt=\"siklus\" width=\"496\" height=\"197\" class=\"img-fluid atto_image_button_text-bottom\"><br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">lalat dan semut<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">jangkrik dan Laron<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">kepik dan tomcat<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">lipas dan lebah<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-42",
    "nomorUrut": 42,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Cara memelihara organ pencernaan yang tepat adalah ....</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">menjaga kebersihan alat makan dan makanan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">makan yang banyak dan minum vitamin<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">istirahat yang cukup dan olahraga setiap saat<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">perbanyak konsumsi buah masam dan sayuran<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-43",
    "nomorUrut": 43,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Penggunaan kaleng dan kantong plastik dari hari ke hari semakin meningkat. Salah satu akibat yang ditimbulkan dari kegiatan tersebut yaitu pencemaran tanah. Upaya yang paling tepat dilakukan untuk mengatasinya adalah<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">memanfaatkan limbah untuk bahan baku kerajinan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">membakar sampah kaleng dan plastik<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">mengubur sampah kaleng dan plastik<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">menyimpan sampah kaleng dan plastik di gudang<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-44",
    "nomorUrut": 44,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Burung merpati merupakan salah satu burung pemakan biji-bijian. Burung yang memiliki jenis makanan seperti hewan tersebut adalah ….<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">burung gelatik dan burung kenari<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">burung pipit dan burung pelatuk<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">burung kolibri dan burung kenari<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">burung elang dan burung hantu</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-45",
    "nomorUrut": 45,
    "kodeMapel": "ipa",
    "kelompok": "AKADEMIK",
    "mapel": "IPA",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Badak adalah salah satu hewan yang rentan akan kepunahan, selain banyak diburu manusia penyebab kelangkaan badak lainnya adalah ….<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">tingkat perkembangbiakannya rendah sehingga sulit terjaga kelestariannya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">tingkat perkembangbiakannya rendah sehingga mudah terjaga kelestariannya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">tingkat perkembangbiakannya tinggi sehingga mudah terjaga kelestariannya<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">tingkat perkembangbiakannya tinggi sehingga sulit terjaga kelestariannya<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-46",
    "nomorUrut": 46,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\"><strong>Read the dialogue below!</strong></p>\n<p dir=\"ltr\" style=\"text-align: left;\"><strong>Andi:</strong> \"Good morning, Mrs. Dewi. How are you today?\"<br>\n<strong>Mrs. Dewi:</strong> \"Good morning, Andi. _______________, thank you.\"</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">I am fine</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Good night</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">See you tomorrow</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Nice to meet you</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-47",
    "nomorUrut": 47,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Rani always wakes up early every morning. She has breakfast and goes to school at <strong>06.30</strong>.<br>How do we say <strong>06.30</strong> in English?</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">It is half past six</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">It is six o'clock</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">It is a quarter past six</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">It is a quarter to seven</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-48",
    "nomorUrut": 48,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">My mother wants to buy fresh vegetables, fruits, and fish for cooking. She goes to the ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">market</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">post office</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">library</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">hospital</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-49",
    "nomorUrut": 49,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Mr. Budi works in a hospital. He examines sick people and helps them get well. Mr. Budi is a ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">doctor</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">teacher</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">pilot</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">policeman</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-50",
    "nomorUrut": 50,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Mr. Hasan is my father's brother. He is my ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">uncle</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">grandfather</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">cousin</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">nephew</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-51",
    "nomorUrut": 51,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Today is <strong>Wednesday</strong>. Tomorrow will be Thursday, and yesterday was ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Tuesday</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Monday</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Friday</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Sunday</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-52",
    "nomorUrut": 52,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\"><strong>Read the short text below!</strong></p>\n<blockquote style=\"border-left: 3px solid #10b981; padding-left: 12px; margin: 8px 0;\">\n<p>My name is Zahra. I have a pet cat named Mochi. Mochi has soft white fur and blue eyes. Every morning, I give Mochi fish and milk. Mochi likes playing with a small ball in the living room.</p>\n</blockquote>\n<p dir=\"ltr\" style=\"text-align: left;\">What does Mochi eat every morning?</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Fish and milk</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Carrots and grass</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Bread and cheese</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Bananas and water</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-53",
    "nomorUrut": 53,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">The books are neatly arranged … the table, and the wall clock is hanging on the wall.</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">on</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">under</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">behind</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">between</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-54",
    "nomorUrut": 54,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">An elephant is big, while a rabbit is small. So, an elephant is … than a rabbit.</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">bigger</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">smaller</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">shorter</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">lighter</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-55",
    "nomorUrut": 55,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Edo and his friends like sports. They … football in the schoolyard every Friday afternoon.</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">play</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">plays</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">playing</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">played</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-56",
    "nomorUrut": 56,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Last Sunday, my family and I … to Ragunan Zoo to see many kinds of animals.</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">went</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">go</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">goes</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">going</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-57",
    "nomorUrut": 57,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Dinda ate too many candies and chocolates yesterday. Now her tooth hurts. She has a ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">toothache</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">headache</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">stomachache</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">backache</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-58",
    "nomorUrut": 58,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">A plane flies in the sky, while a ship sails on the ….</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">sea</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">road</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">railway</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">mountain</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-59",
    "nomorUrut": 59,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\"><strong>Read the dialogue in the classroom!</strong></p>\n<p dir=\"ltr\" style=\"text-align: left;\"><strong>Siti:</strong> \"Excuse me, Ma'am. ______________________________?\"<br>\n<strong>Teacher:</strong> \"Yes, sure. Don't take too long.\"</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">May I wash my hands in the restroom, please</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">What is your name</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Where do you live</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">How old are you</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-60",
    "nomorUrut": 60,
    "kodeMapel": "bing",
    "kelompok": "AKADEMIK",
    "mapel": "Bahasa Inggris",
    "bobot": 2,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\"><strong>Arrange these jumbled words into a good sentence!</strong></p>\n<p dir=\"ltr\" style=\"text-align: left;\"><em>library – reads – Rina – a – book – in – the</em></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Rina reads a book in the library.</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">In the library a book Rina reads.</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">A book reads Rina in the library.</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Rina in the library a book reads.</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-61",
    "nomorUrut": 61,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Manakah yang tidak sesuai?</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/pesawat.svg\" alt=\"Pesawat terbang\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/globe-1.svg\" alt=\"Bola dunia\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/globe-2.svg\" alt=\"Globe garis lintang\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/globe-3.svg\" alt=\"Globe meridian\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-62",
    "nomorUrut": 62,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Persamaan kata dari PAILIT adalah ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">BANGKRUT</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">RUGI<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">JUAL<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">HILANG</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-63",
    "nomorUrut": 63,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Jika MAKAN menggunakan SENDOK maka ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">BURUNG - SAYAP<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">MAKAN - GARPU<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">BERJALAN - BERLARI<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">MANDI - HANDUK<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-64",
    "nomorUrut": 64,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Semua makhluk hidup bernapas. Semua hewan adalah makhluk hidup<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Semua hewan bernapas<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Semua yang bernapas pasti hidup<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Ada hewan yang makhluk hidup<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Semua makhluk hidup ada yang hewan<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-65",
    "nomorUrut": 65,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Suatu drum berbentuk tabung minyak tanah memiliki ukuran diameter 1,4 meter dan tinggi 1 meter. Jika drum tersebut setengahnya berisi minyak tanah, berapa literkah minyak tanah tersebut?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">770 liter<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">600 liter<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">670 liter<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">700 liter<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-66",
    "nomorUrut": 66,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Di antara bangun-bangun di bawah, apabila diletakkan di atas lumpur, manakah yang mempunyai tekanan paling besar?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/tekanan-segitiga-bawah.svg\" alt=\"Segitiga menghadap ke bawah\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/tekanan-segitiga-atas.svg\" alt=\"Segitiga menghadap ke atas\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/tekanan-balok.svg\" alt=\"Balok\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/tekanan-persegi.svg\" alt=\"Persegi\" width=\"160\" height=\"108\" class=\"img-fluid\"></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-67",
    "nomorUrut": 67,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Manakah yang tidak sesuai?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/panah-kiri.svg\" alt=\"Panah berbelok ke kiri\" width=\"160\" height=\"104\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/panah-kanan-blok.svg\" alt=\"Panah blok ke kanan\" width=\"160\" height=\"104\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/panah-kanan-chevron.svg\" alt=\"Panah chevron ke kanan\" width=\"160\" height=\"104\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/panah-kanan-lurus.svg\" alt=\"Panah lurus ke kanan\" width=\"160\" height=\"104\" class=\"img-fluid\"></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-68",
    "nomorUrut": 68,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Pilihlah pasangan yang tidak sesuai<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">LIPAN - EMPAT<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">KUDA - EMPAT<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">AYAM - DUA<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">KUCING - EMPAT<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-69",
    "nomorUrut": 69,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Manakah gambar yang tidak sesuai?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/sepeda.jpg\" alt=\"Sepeda\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/ambulans.jpg\" alt=\"Mobil ambulans\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/mobil-polisi.jpg\" alt=\"Mobil polisi\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/truk.jpg\" alt=\"Truk barang\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-70",
    "nomorUrut": 70,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Berapakah banyaknya kotak kubus yang tersusun?</p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/kubus-susun-9.svg\" alt=\"Susunan 9 kotak kubus isometrik\" width=\"324\" height=\"236\" class=\"img-fluid\"></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">9</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">7</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">8</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">10</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-71",
    "nomorUrut": 71,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Rafi membeli 2 kg cat. Cat tersebut akan dimasukkan ke dalam kantong yang berisi masing-masing 100 gram. Berapakah banyaknya kantong yang diperlukan?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">20 Kantong</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">5 Kantong</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">10 Kantong</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">15 Kantong</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-72",
    "nomorUrut": 72,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Anton bepergian dari kota A menuju kota B dengan kecepatan 30 km/jam. Jarak kota A dan B adalah 30 km. Jika Anton berangkat pada pukul 09.00, jam berapakah ia sampai di kota B?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">10:00</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">09:30</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">10:30</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">11:00</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-73",
    "nomorUrut": 73,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Berapakah banyaknya sisi dari bangun di bawah?</p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/tabung.svg\" alt=\"Bangun ruang tabung\" width=\"220\" height=\"240\" class=\"img-fluid\"></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">3</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">4</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">5</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">6</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-74",
    "nomorUrut": 74,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Kucing berhasil mencakar tikus, tetapi tikusnya kabur. Hal ini berarti:<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Kucing tidak berhasil menangkap tikus<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Kucing berhasil menangkap tikus<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Kucing memangsa tikus<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Kucing dan tikus bermain bersama<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-75",
    "nomorUrut": 75,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Jika hari ini hujan, maka Adik tidak berangkat sekolah. Adik berangkat sekolah, hal ini berarti ....</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Hari ini tidak hujan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Hari ini hujan<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Hari ini mendung<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Hari ini libur<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-76",
    "nomorUrut": 76,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Berapakah nilai <strong>x</strong>?</p><p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/pola-pecahan.svg\" alt=\"4/5 menuju 20, 6/7 menuju x\" width=\"300\" height=\"132\" class=\"img-fluid\"></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">42</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">30</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">36</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">48</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-77",
    "nomorUrut": 77,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Gambar manakah yang tidak sesuai?</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/kentang.jpg\" alt=\"Kentang\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/nanas.jpg\" alt=\"Nanas\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/stroberi.jpg\" alt=\"Stroberi\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\"><img src=\"/assets/soal/psikotes/anggur.jpg\" alt=\"Anggur\" width=\"160\" height=\"120\" class=\"img-fluid\"></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-78",
    "nomorUrut": 78,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Manakah dari nama-nama berikut yang berbeda?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Sunda</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Jawa</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Sumatra</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Kalimantan</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-79",
    "nomorUrut": 79,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Sebuah bus terdiri dari seorang supir dan seorang kondektur. Dari terminal, bus tersebut membawa 10 orang penumpang. Kemudian di halte pertama, bus tersebut menurunkan 4 orang penumpang dan menaikkan 6 orang penumpang. Berapakah banyaknya orang yang ada di bus sekarang (setelah melewati halte pertama)?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">14</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">12</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">18</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">22</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-80",
    "nomorUrut": 80,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Tak sekalipun nasihat ibu diperhatikan oleh anak yang nakal itu. Hal ini berarti ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Ibu berkali-kali menasihati anak yang nakal itu<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Ibu tidak pernah menasihati anak nakal tersebut<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Anak nakal selalu memperhatikan nasihat ibu<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Nasihat ibu selalu didengar dengan seksama oleh anak<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-81",
    "nomorUrut": 81,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">4 liter + 40 dm<sup>3</sup> + 400 cm<sup>3</sup> = ... liter<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">44,4</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">4,44</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">444</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">4440</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-82",
    "nomorUrut": 82,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Jika <strong>pesawat</strong> dijalankan oleh <strong>pilot</strong>, maka ....</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Kereta api - masinis<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Sepeda - nakhoda<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Piring - gelas<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Amplop - surat<br></p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-83",
    "nomorUrut": 83,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Lawan kata dari GAGAL adalah ....</p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">SUKSES<br></p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">HEBAT</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">PANDAI</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">JENIUS</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-84",
    "nomorUrut": 84,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Doni mendorong adiknya, Dini, hingga ia terjatuh dan menimpa vas bunga, sehingga vas bunganya pecah. Kemudian, ibunya, Ajeng, memanggil keduanya untuk menghukum yang bersalah. Siapakah yang bersalah?<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Doni</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Dini</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Ibu</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Ajeng</p>"
    ],
    "kunciIndex": 0
  },
  {
    "id": "SOAL-85",
    "nomorUrut": 85,
    "kodeMapel": "psikotes",
    "kelompok": "PSIKOTES",
    "mapel": "Psikotes",
    "bobot": 4,
    "pertanyaanHtml": "<p dir=\"ltr\" style=\"text-align: left;\">Lawan kata dari PERTEMUAN adalah ....<br></p>",
    "pilihan": [
      "<p dir=\"ltr\" style=\"text-align: left;\">Perpisahan</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Perceraian</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Musyawarah</p>",
      "<p dir=\"ltr\" style=\"text-align: left;\">Perundingan</p>"
    ],
    "kunciIndex": 0
  }
];

export const SOAL_KELOMPOK_AKADEMIK = BANK_SOAL_TES_POTENSI.filter(s => s.kelompok === 'AKADEMIK');
export const SOAL_KELOMPOK_PSIKOTES = BANK_SOAL_TES_POTENSI.filter(s => s.kelompok === 'PSIKOTES');

const LOCAL_CUSTOM_BANK_SOAL_KEY = 'spmb_pd_custom_bank_soal_tpa_v3';
const LOCAL_JADWAL_TPA_KEY = 'spmb_pd_jadwal_tpa_config_v1';

export interface JadwalTpaConfig {
  aktif: boolean;
  waktuBuka: string; // format YYYY-MM-DDTHH:mm
  waktuTutup: string; // format YYYY-MM-DDTHH:mm
  keterangan?: string;
  updatedAt?: string;
}

export function getDynamicBankSoal(): SoalTesPotensiItem[] {
  if (typeof window === 'undefined') return BANK_SOAL_TES_POTENSI;
  try {
    const raw = localStorage.getItem(LOCAL_CUSTOM_BANK_SOAL_KEY);
    if (!raw) return BANK_SOAL_TES_POTENSI;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return BANK_SOAL_TES_POTENSI;
  } catch {
    return BANK_SOAL_TES_POTENSI;
  }
}

export function saveDynamicBankSoal(list: SoalTesPotensiItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized = list.map((item, idx) => ({
      ...item,
      nomorUrut: idx + 1,
    }));
    localStorage.setItem(LOCAL_CUSTOM_BANK_SOAL_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event('spmb_tpa_updated'));
    window.dispatchEvent(new Event('spmb_db_updated'));
  } catch {
    // ignore storage quota errors
  }
}

export function resetDynamicBankSoal(): SoalTesPotensiItem[] {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_CUSTOM_BANK_SOAL_KEY);
    window.dispatchEvent(new Event('spmb_tpa_updated'));
    window.dispatchEvent(new Event('spmb_db_updated'));
  }
  return BANK_SOAL_TES_POTENSI;
}

export function getJadwalTesPotensi(): JadwalTpaConfig {
  const defaultCfg: JadwalTpaConfig = {
    aktif: false,
    waktuBuka: '',
    waktuTutup: '',
    keterangan: 'Kerjakan soal dengan jujur dan mandiri sebelum batas waktu berakhir.',
  };
  if (typeof window === 'undefined') return defaultCfg;
  try {
    const raw = localStorage.getItem(LOCAL_JADWAL_TPA_KEY);
    if (!raw) return defaultCfg;
    return { ...defaultCfg, ...JSON.parse(raw) };
  } catch {
    return defaultCfg;
  }
}

export function saveJadwalTesPotensi(cfg: JadwalTpaConfig): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: JadwalTpaConfig = {
      ...cfg,
      updatedAt: new Date().toLocaleString('id-ID'),
    };
    localStorage.setItem(LOCAL_JADWAL_TPA_KEY, JSON.stringify(payload));
    window.dispatchEvent(new Event('spmb_tpa_updated'));
    window.dispatchEvent(new Event('spmb_db_updated'));
  } catch {
    // ignore error
  }
}


/* Konfigurasi Firebase — aman untuk client, jangan menaruh service account di sini. */
window.KASRT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyA6SS2Kw8nuw2-NpvTcvPUEC4L25PcGeuo",
  authDomain: "trashrt.firebaseapp.com",
  databaseURL: "https://trashrt-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "trashrt",
  storageBucket: "trashrt.firebasestorage.app",
  messagingSenderId: "475821205488",
  appId: "1:475821205488:web:d6feedf4b963f504d8df35",
  measurementId: "G-78TKT092XV"
};

/* Root database. Ganti ke kasrt-dev hanya untuk pengujian. */
window.KASRT_RT_ROOT = "kasrt";

/* Akun admin yang sudah dibuat di Firebase Authentication. */
window.KASRT_ADMIN_UID = "3ngpEGAK62P3Mu4fWpZLoQF976g1";
window.KASRT_ADMIN_EMAIL = "admin@kasrt.local";

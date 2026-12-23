const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const db = new sqlite3.Database("./brewed.db");

app.use(express.json());
app.use(express.static("."));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS urunler (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      kategori TEXT NOT NULL,
      ad TEXT NOT NULL,
      aciklama TEXT,
      fiyat TEXT NOT NULL,
      gorsel TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS rezervasyonlar (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ad_soyad TEXT NOT NULL,
      telefon TEXT NOT NULL,
      tarih TEXT NOT NULL,
      saat TEXT NOT NULL,
      kisi TEXT NOT NULL,
      mesaj TEXT,
      kayit_zamani TEXT NOT NULL
    )
  `);
});

app.get("/api/urunler", (req, res) => {
  db.all("SELECT * FROM urunler ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ hata: err.message });
    res.json(rows);
  });
});

app.post("/api/urunler", (req, res) => {
  const { kategori, ad, aciklama, fiyat, gorsel } = req.body;
  if (!kategori || !ad || !fiyat || !gorsel) {
    return res.status(400).json({ hata: "Eksik alan var." });
  }
  const sql = "INSERT INTO urunler (kategori, ad, aciklama, fiyat, gorsel) VALUES (?, ?, ?, ?, ?)";
  db.run(sql, [kategori, ad, aciklama || "", fiyat, gorsel], function (err) {
    if (err) return res.status(500).json({ hata: err.message });
    res.status(201).json({ id: this.lastID, kategori, ad, aciklama: aciklama || "", fiyat, gorsel });
  });
});

app.delete("/api/urunler/:id", (req, res) => {
  db.run("DELETE FROM urunler WHERE id = ?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ hata: err.message });
    res.json({ silinen: this.changes });
  });
});

app.get("/api/rezervasyonlar", (req, res) => {
  db.all("SELECT * FROM rezervasyonlar ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ hata: err.message });
    res.json(rows);
  });
});

app.post("/api/rezervasyonlar", (req, res) => {
  const { adSoyad, telefon, tarih, saat, kisi, mesaj } = req.body;
  if (!adSoyad || !telefon || !tarih || !saat || !kisi) {
    return res.status(400).json({ hata: "Zorunlu alanlar eksik." });
  }
  const sql = `INSERT INTO rezervasyonlar (ad_soyad, telefon, tarih, saat, kisi, mesaj, kayit_zamani)
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
  const kayitZamani = new Date().toISOString();
  db.run(sql, [adSoyad, telefon, tarih, saat, kisi, mesaj || "", kayitZamani], function (err) {
    if (err) return res.status(500).json({ hata: err.message });
    res.status(201).json({ id: this.lastID });
  });
});

app.get("/", (req, res) => {
    res.redirect("/anasayfa.html");
});

app.listen(3000, () => {
  console.log("Sunucu çalışıyor: http://localhost:3000/anasayfa.html");
});
const ADMIN_SIFRE = "kafe123";
const OTURUM_ANAHTARI = "kafe_admin_giris";

function paneliGoster() {
    document.getElementById("girisAlani").style.display = "none";
    document.getElementById("panelAlani").style.display = "block";
    adminUrunleriCiz();
    adminRezervasyonlariCiz();
}

async function adminUrunleriCiz() {
    const kapsayici = document.getElementById("adminUrunListesi");
    kapsayici.innerHTML = "";

    try {
        const res = await fetch("/api/urunler");
        if (!res.ok) throw new Error("Ürünler alınamadı: " + res.status);
        const urunler = await res.json();

    kapsayici.innerHTML = "";
        if (!Array.isArray(urunler) || urunler.length === 0) {
            kapsayici.innerHTML = "<p>Henüz ürün yok.</p>";
            return;
        }

    urunler.forEach(function (u) {
        const kart = document.createElement("article");
        kart.className = "urun-kart";

        const img = document.createElement("img");
        img.src = u.gorsel;
        img.alt = u.ad;

        const baslik = document.createElement("h3");
        baslik.textContent = u.ad;

        const kategori = document.createElement("p");
        kategori.textContent = u.kategori;

        const aciklama = document.createElement("p");
        aciklama.textContent = u.aciklama || "";

        const fiyat = document.createElement("span");
        fiyat.textContent = u.fiyat;

        const silBtn = document.createElement("button");
        silBtn.type = "button";
        silBtn.textContent = "Sil";
        silBtn.onclick = function () {
            urunSil(u.id);
        };

        kart.append(img, baslik, kategori, aciklama, fiyat, silBtn);
        kapsayici.appendChild(kart);
    });
   } catch (err) {
    console.error(err);
    kapsayici.innerHTML ="<p>Ürünler yüklenirken hata oluştu.</p>";
   }
}

async function urunSil(id) {
    try {
        const res = await fetch(`/api/urunler/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Silme başarısız: " + res.status);
        adminUrunleriCiz();
    } catch (err) {
        console.error(err);
        alert("Ürün silinemedi.");
    }
}

async function adminRezervasyonlariCiz() {
    const kapsayici = document.getElementById("adminRezervasyonListesi");
    kapsayici.innerHTML="<p>Yükleniyor...</p>";

    try{
    const res = await fetch("/api/rezervasyonlar");
        if (!res.ok) throw new Error("Rezervasyonlar alınamadı: " + res.status);
        const kayitlar = await res.json();

        if (!Array.isArray(kayitlar) || kayitlar.length === 0) {
            kapsayici.innerHTML = "<p>Henüz rezervasyon kaydı yok.</p>";
            return;
        }

    kapsayici.innerHTML = kayitlar.map((r) => {
        const adSoyad = r.ad_soyad ?? r.adSoyad ?? "";
        const kisi = r.kisi ?? "";
        const tarih = r.tarih ?? "";
        const saat = r.saat ?? "";
        const telefon = r.telefon ?? "";
        const mesaj = r.mesaj ?? "";
        
        return `
        <div class="urun-kart" style="margin-bottom: 12px; text-align: left;">
            <h3>${guvenliMetin(adSoyad)} (${guvenliMetin(kisi)} kişi)</h3>
            <p>Tarih / Saat: ${guvenliMetin(tarih)} - ${guvenliMetin(saat)} | Tel: ${guvenliMetin(telefon)}</p>
            ${mesaj ? `<p>Not: ${guvenliMetin(mesaj)}</p>` : ""}
        </div>
        `;
    }).join("");
   } catch (err) {
        console.error(err);
        kapsayici.innerHTML = "<p>Rezervasyonlar yüklenirken hata oluştu.</p>";
    } 
}


document.addEventListener("DOMContentLoaded", () => {
    if (sessionStorage.getItem(OTURUM_ANAHTARI) === "1") {
        paneliGoster();
    }

    document.getElementById("adminGirisFormu").addEventListener("submit", (e) => {
        e.preventDefault();
        const girilen = document.getElementById("adminSifre").value;
        if (girilen === ADMIN_SIFRE) {
            sessionStorage.setItem(OTURUM_ANAHTARI, "1");
            document.getElementById("girisHata").style.display = "none";
            paneliGoster();
        } else {
            document.getElementById("girisHata").style.display = "block";
        }
    });

    document.getElementById("urunEkleFormu").addEventListener("submit", async (e) => {
        e.preventDefault();
        const yeniUrun = {
            id: Date.now(),
            kategori: document.getElementById("urunKategori").value,
            ad: document.getElementById("urunAd").value.trim(),
            fiyat: document.getElementById("urunFiyat").value.trim(),
            gorsel: document.getElementById("urunGorsel").value.trim(),
            aciklama: document.getElementById("urunAciklama").value.trim()
        };

        try {
            const res = await fetch("/api/urunler", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(yeniUrun)
            });

            if (!res.ok) {
                const metin = await res.text();
                throw new Error(`Kayıt başarısız (${res.status}): ${metin}`);
            }

            e.target.reset();
            alert("Ürün veritabanına kaydedildi.");
            adminUrunleriCiz();
        } catch (err) {
            console.error(err);
            alert("ÜRün kaydedilirken hata oluştu. Console'u kontrol et.");
       }
    });
    document.getElementById("cikisBtn").addEventListener("click", () => {
        sessionStorage.removeItem(OTURUM_ANAHTARI);
        location.reload();
    });
});
const ADMIN_SIFRE = "kafe123";
const OTURUM_ANAHTARI = "kafe_admin_giris";

function paneliGoster() {
    document.getElementById("girisAlani").style.display = "none";
    document.getElementById("panelAlani").style.display = "block";
    adminUrunleriCiz();
    adminRezervasyonlariCiz();
}

function adminUrunleriCiz() {
    const kapsayici = document.getElementById("adminUrunListesi");
    const urunler = urunleriGetir();
    kapsayici.innerHTML = "";

    if (urunler.length === 0) {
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
}

function urunSil(id) {
    const kalan = urunleriGetir().filter((u) => u.id !== id);
    urunleriKaydet(kalan);
    adminUrunleriCiz();
}

function adminRezervasyonlariCiz() {
    const kapsayici = document.getElementById("adminRezervasyonListesi");
    const kayitlar = rezervasyonlariGetir();

    if (kayitlar.length === 0) {
        kapsayici.innerHTML = "<p>Henüz rezervasyon kaydı yok.</p>";
        return;
    }

    kapsayici.innerHTML = kayitlar.map((r) => `
        <div class="urun-kart" style="margin-bottom: 12px; text-align: left;">
            <h3>${guvenliMetin(r.adSoyad)} (${guvenliMetin(r.kisi)} kişi)</h3>
            <p>Tarih / Saat: ${guvenliMetin(r.tarih)} - ${guvenliMetin(r.saat)} | Tel: ${guvenliMetin(r.telefon)}</p>
            ${r.mesaj ? `<p>Not: ${guvenliMetin(r.mesaj)}</p>` : ""}
        </div>
    `).join("");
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

    document.getElementById("urunEkleFormu").addEventListener("submit", (e) => {
        e.preventDefault();
        const yeniUrun = {
            id: Date.now(),
            kategori: document.getElementById("urunKategori").value,
            ad: document.getElementById("urunAd").value.trim(),
            fiyat: document.getElementById("urunFiyat").value.trim(),
            gorsel: document.getElementById("urunGorsel").value.trim(),
            aciklama: document.getElementById("urunAciklama").value.trim()
        };

        const liste = urunleriGetir();
        liste.push(yeniUrun);
        urunleriKaydet(liste);

        e.target.reset();
        adminUrunleriCiz();
    });

    document.getElementById("cikisBtn").addEventListener("click", () => {
        sessionStorage.removeItem(OTURUM_ANAHTARI);
        location.reload();
    });
});
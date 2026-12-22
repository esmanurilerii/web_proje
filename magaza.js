const URUN_ANAHTARI = "kafe_urunleri_v1";
const REZ_ANAHTARI = "rezervasyonlar";

const VARSAYILAN_URUNLER = [
    {
        id: 1,
        kategori: "Sıcak İçecekler",
        ad: "Filtre Kahve",
        aciklama: "Yoğun espresso",
        fiyat: "235 TL",
        gorsel: "gorseller/menu17.jpg",
    }

];

function urunleriGetir() {
    const kayit = localStorage.getItem(URUN_ANAHTARI);
    if (!kayit) {
        localStorage.setItem(URUN_ANAHTARI, JSON.stringify(VARSAYILAN_URUNLER));
        return [...VARSAYILAN_URUNLER];
       }
        return JSON.parse(kayit);
    
    }

function urunleriKaydet(liste) {
    localStorage.setItem(URUN_ANAHTARI, JSON.stringify(liste));
}

function rezervasyonlariGetir() {
    
        const kayit = localStorage.getItem(REZ_ANAHTARI);
        return kayit ? JSON.parse(kayit) : [];
    }

function guvenliMetin(deger) {
    return String(deger || "").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
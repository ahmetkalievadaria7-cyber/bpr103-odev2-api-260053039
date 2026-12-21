import express from "express";
import { urunleriOku } from "./depo.js";
import { KATEGORILER } from "./denetim.js";
const app = express();
app.use(express.json());

app.get("/", (istek, cevap) => {
    cevap.json({ ad: "InvictusGo API", yollar: ["GET /api/urunler"] });
});

app.get("/api/urunler", async (istek, cevap) => {
    const { kategori, vejetaryen, stokta, ara, enFazlaFiyat, sirala } = istek.query;
    let urunler = await urunleriOku();

    if (kategori !== undefined) {
        if (!KATEGORILER.includes(kategori)) {
            return cevap.status(400).json({ hata: "Geçersiz kategori." });
        }
        urunler = urunler.filter((u) => u.kategori === kategori);
    }

    if (vejetaryen !== undefined) {
        if (vejetaryen !== "true") {
            return cevap.status(400).json({ hata: "vejetaryen yalnızca true olabilir." });
        }
        urunler = urunler.filter((u) => u.vejetaryen === true);
    }

    if (stokta !== undefined) {
        if (stokta !== "true") {
            return cevap.status(400).json({ hata: "stokta yalnızca true olabilir." });
        }
        urunler = urunler.filter((u) => u.stokta === true);
    }

    if (ara !== undefined) {
        const aranan = ara.toLocaleLowerCase("tr");
        urunler = urunler.filter((u) =>
            u.ad.toLocaleLowerCase("tr").includes(aranan) ||
            u.aciklama.toLocaleLowerCase("tr").includes(aranan)
        );
    }

    if (enFazlaFiyat !== undefined) {
        if (enFazlaFiyat.trim() === "" || Number.isNaN(Number(enFazlaFiyat))) {
            return cevap.status(400).json({ hata: "enFazlaFiyat bir sayı olmalı." });
        }
        urunler = urunler.filter((u) => u.fiyat <= Number(enFazlaFiyat));
    }

    if (sirala !== undefined) {
        const kopya = [...urunler];
        if (sirala === "fiyat-artan") {
            urunler = kopya.sort((a, b) => a.fiyat - b.fiyat);
        } else if (sirala === "fiyat-azalan") {
            urunler = kopya.sort((a, b) => b.fiyat - a.fiyat);
        } else {
            return cevap.status(400).json({ hata: "sirala yalnızca fiyat-artan ya da fiyat-azalan olabilir." });
        }
    }

    cevap.json(urunler);
});
app.get("/api/urunler/istatistik", async (istek, cevap) => {
    const urunler = await urunleriOku();
    const sayilar = {};
    for (const k of KATEGORILER) {
        sayilar[k] = 0;
    }
    let toplamFiyat = 0;
    let stoktaOlmayan = 0;
    for (const u of urunler) {
        sayilar[u.kategori] = sayilar[u.kategori] + 1;
        toplamFiyat = toplamFiyat + u.fiyat;
        if (u.stokta === false) {
            stoktaOlmayan = stoktaOlmayan + 1;
        }
    }
    const ortalama = urunler.length === 0 ? 0 : Math.round(toplamFiyat / urunler.length);
    cevap.json({
        urunSayisi: urunler.length,
        ortalamaFiyat: ortalama,
        stoktaOlmayan: stoktaOlmayan,
        kategoriler: sayilar
    });
});

app.get("/api/urunler/:id", async (istek, cevap) => {
    const id = Number(istek.params.id);
    if (!Number.isInteger(id)) {
        return cevap.status(400).json({ hata: "Geçersiz id." });
    }
    const urunler = await urunleriOku();
    const urun = urunler.find((u) => u.id === id);
    if (urun === undefined) {
        return cevap.status(404).json({ hata: "Ürün bulunamadı." });
    }
    cevap.json(urun);
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});

import express from "express";
import { urunleriOku, urunleriYaz } from "./depo.js";
import { KATEGORILER, urunDenetle } from "./denetim.js";
import cors from "cors";
const app = express();
app.use(express.json());
app.use(cors({
    origin: ["https://ahmetkalievadaria7-cyber.github.io", "http://localhost:5173"]
}));
app.get("/", (istek, cevap) => {
cevap.json({
    ad: "InvictusGo API",
    yollar: [
        "GET /api/urunler",
        "GET /api/urunler/istatistik",
        "GET /api/urunler/:id",
        "POST /api/urunler",
        "PUT /api/urunler/:id",
        "DELETE /api/urunler/:id",
        "GET /api/siparisler",
        "GET /api/siparisler/:id",
        "POST /api/siparisler",
        "PUT /api/siparisler/:id",
        "DELETE /api/siparisler/:id"
    ]
});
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
app.post("/api/urunler", async (istek, cevap) => {
    const govde = istek.body || {};
    const hatalar = urunDenetle(govde);
    if (hatalar.length > 0) {
        return cevap.status(400).json({ hata: "Ürün bilgileri geçersiz.", ayrintilar: hatalar });
    }
    const urunler = await urunleriOku();
    const enBuyukId = urunler.reduce((enBuyuk, u) => Math.max(enBuyuk, u.id), 0);
    const yeniUrun = {
        id: enBuyukId + 1,
        ad: govde.ad.trim(),
        kategori: govde.kategori,
        fiyat: govde.fiyat,
        aciklama: govde.aciklama,
        vejetaryen: govde.vejetaryen,
        stokta: govde.stokta
    };
    await urunleriYaz([...urunler, yeniUrun]);
    cevap.status(201).json(yeniUrun);
});

app.put("/api/urunler/:id", async (istek, cevap) => {
    const id = Number(istek.params.id);
    if (!Number.isInteger(id)) {
        return cevap.status(400).json({ hata: "Geçersiz id." });
    }
    const urunler = await urunleriOku();
    if (!urunler.some((u) => u.id === id)) {
        return cevap.status(404).json({ hata: "Ürün bulunamadı." });
    }
    const govde = istek.body || {};
    const hatalar = urunDenetle(govde);
    if (hatalar.length > 0) {
        return cevap.status(400).json({ hata: "Ürün bilgileri geçersiz.", ayrintilar: hatalar });
    }
    const guncel = {
        id: id,
        ad: govde.ad.trim(),
        kategori: govde.kategori,
        fiyat: govde.fiyat,
        aciklama: govde.aciklama,
        vejetaryen: govde.vejetaryen,
        stokta: govde.stokta
    };
    await urunleriYaz(urunler.map((u) => (u.id === id ? guncel : u)));
    cevap.json(guncel);
});

app.delete("/api/urunler/:id", async (istek, cevap) => {
    const id = Number(istek.params.id);
    if (!Number.isInteger(id)) {
        return cevap.status(400).json({ hata: "Geçersiz id." });
    }
    const urunler = await urunleriOku();
    if (!urunler.some((u) => u.id === id)) {
        return cevap.status(404).json({ hata: "Ürün bulunamadı." });
    }
    await urunleriYaz(urunler.filter((u) => u.id !== id));
    cevap.status(204).end();
});
app.use((istek, cevap) => {
    cevap.status(404).json({ hata: "Böyle bir adres yok." });
});

app.use((hata, istek, cevap, sonraki) => {
    if (hata.type === "entity.parse.failed") {
        return cevap.status(400).json({ hata: "Gövde geçerli bir JSON değil." });
    }
    console.error(hata);
    cevap.status(500).json({ hata: "Sunucuda beklenmeyen bir hata oluştu." });
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});

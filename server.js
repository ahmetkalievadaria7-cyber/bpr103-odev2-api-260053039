import express from "express";
import { urunleriOku } from "./depo.js";

const app = express();
app.use(express.json());

app.get("/", (istek, cevap) => {
    cevap.json({ ad: "InvictusGo API", yollar: ["GET /api/urunler"] });
});

app.get("/api/urunler", async (istek, cevap) => {
    const urunler = await urunleriOku();
    cevap.json(urunler);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
});

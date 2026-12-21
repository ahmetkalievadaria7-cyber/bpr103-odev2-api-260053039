import { readFile, writeFile } from "node:fs/promises";

export async function urunleriOku() {
    const metin = await readFile("urunler.json", "utf-8");
    return JSON.parse(metin);
}

export async function urunleriYaz(urunler) {
    const metin = JSON.stringify(urunler, null, 2);
    await writeFile("urunler.json", metin);
}

export async function siparisleriOku() {
    const metin = await readFile("siparisler.json", "utf-8");
    return JSON.parse(metin);
}

export async function siparisleriYaz(siparisler) {
    const metin = JSON.stringify(siparisler, null, 2);
    await writeFile("siparisler.json", metin);
}

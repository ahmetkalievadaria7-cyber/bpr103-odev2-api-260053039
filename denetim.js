export const KATEGORILER = ["kahve", "cay", "tatli", "atistirmalik"];
export function urunDenetle(govde) {
    const hatalar = [];

    if (typeof govde.ad !== "string" || govde.ad.trim().length < 2 || govde.ad.trim().length > 40) {
        hatalar.push("Ad 2 ile 40 karakter arasında olmalı.");
    }
    if (!KATEGORILER.includes(govde.kategori)) {
        hatalar.push("Kategori şunlardan biri olmalı: " + KATEGORILER.join(", ") + ".");
    }
    if (!Number.isInteger(govde.fiyat) || govde.fiyat < 1 || govde.fiyat > 2000) {
        hatalar.push("Fiyat 1 ile 2000 arasında bir tam sayı olmalı.");
    }
    if (typeof govde.aciklama !== "string" || govde.aciklama.length > 200) {
        hatalar.push("Açıklama en fazla 200 karakterlik bir metin olmalı.");
    }
    if (typeof govde.vejetaryen !== "boolean") {
        hatalar.push("Vejetaryen true ya da false olmalı.");
    }
    if (typeof govde.stokta !== "boolean") {
        hatalar.push("Stokta true ya da false olmalı.");
    }

    return hatalar;
}

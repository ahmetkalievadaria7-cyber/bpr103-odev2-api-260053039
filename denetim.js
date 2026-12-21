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
export function siparisDenetle(govde, urunler) {
    const hatalar = [];

    if (!Number.isInteger(govde.masaNo) || govde.masaNo < 1 || govde.masaNo > 30) {
        hatalar.push("Masa numarası 1 ile 30 arasında bir tam sayı olmalı.");
    }

    if (!Array.isArray(govde.kalemler) || govde.kalemler.length === 0) {
        hatalar.push("Sipariş en az bir kalem içermeli.");
        return hatalar;
    }

    const gorulenler = [];
    govde.kalemler.forEach((kalem, sira) => {
        const no = sira + 1;
        if (typeof kalem !== "object" || kalem === null) {
            hatalar.push(`${no}. kalem: Geçersiz kalem.`);
            return;
        }
        const urun = urunler.find((u) => u.id === kalem.urunId);
        if (urun === undefined) {
            hatalar.push(`${no}. kalem: Böyle bir ürün yok.`);
        } else if (urun.stokta === false) {
            hatalar.push(`${no}. kalem: Bu ürün şu an stokta yok.`);
        }
        if (!Number.isInteger(kalem.adet) || kalem.adet < 1 || kalem.adet > 10) {
            hatalar.push(`${no}. kalem: Adet 1 ile 10 arasında bir tam sayı olmalı.`);
        }
        if (gorulenler.includes(kalem.urunId)) {
            hatalar.push(`${no}. kalem: Bu ürün başka bir kalemde zaten var.`);
        }
        gorulenler.push(kalem.urunId);
    });

    return hatalar;
}

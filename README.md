# InvictusGo Sipariş API

| | |
|---|---|
| Ders | BPR 103 Web Tasarımı ve Kodlama |
| Ödev | Ödev 2 – Kafe sipariş sistemi (A bölümü: sunucu) |
| Öğrenci | Dariya Akhmetkaliyeva |
| Öğrenci No | 260053039 |
| Program | Bilgisayar Programcılığı |
| Canlı adres | https://bpr103-odev2-api-260053039.onrender.com |
| Ön yüz | https://ahmetkalievadaria7-cyber.github.io/bpr103-odev2-web-260053039/ |

Node.js + Express ile yazılmış küçük bir REST API. Veriler `urunler.json` ve `siparisler.json` dosyalarında saklanıyor.

## Çalıştırma

```
npm install
npm run dev     # geliştirme: dosya değişince sunucu yeniden başlar
npm start       # normal çalıştırma (Render bunu kullanıyor)
```

Sunucu `http://localhost:3000` adresinde açılır. Render'da port `process.env.PORT` ile geliyor.

## Dosyalar

| Dosya | Görevi |
|---|---|
| server.js | Express uygulaması ve bütün yollar |
| depo.js | JSON dosyalarını okuma ve yazma (fs/promises) |
| denetim.js | Ürün ve sipariş verisinin kontrolü, hataları liste olarak döner |
| urunler.json | 20 ürün |
| siparisler.json | Siparişler |

## Yollar

| Yöntem | Yol | Açıklama | Başarılı | Hata |
|---|---|---|---|---|
| GET | / | API adı ve yol listesi | 200 | |
| GET | /api/urunler | Ürün listesi. Sorgu: `kategori`, `vejetaryen=true`, `stokta=true`, `ara`, `enFazlaFiyat`, `sirala=fiyat-artan / fiyat-azalan` | 200 | 400 |
| GET | /api/urunler/istatistik | Ürün sayısı, ortalama fiyat, stokta olmayan, kategori sayıları | 200 | |
| GET | /api/urunler/:id | Tek ürün | 200 | 400, 404 |
| POST | /api/urunler | Yeni ürün | 201 | 400 |
| PUT | /api/urunler/:id | Ürünü güncelle | 200 | 400, 404 |
| DELETE | /api/urunler/:id | Ürünü sil | 204 | 400, 404 |
| GET | /api/siparisler | Siparişler, en yeni önce. Sorgu: `durum` | 200 | 400 |
| GET | /api/siparisler/:id | Tek sipariş | 200 | 400, 404 |
| POST | /api/siparisler | Yeni sipariş. Fiyat ve toplamı sunucu hesaplar | 201 | 400 |
| PUT | /api/siparisler/:id | Durumu bir sonrakine geçir: hazirlaniyor → hazir → teslim-edildi | 200 | 400, 404 |
| DELETE | /api/siparisler/:id | Siparişi iptal et (sadece hazirlaniyor durumunda) | 204 | 400, 404 |

Bilinmeyen adres: `404 { "hata": "Böyle bir adres yok." }`.
Bozuk JSON gövde: `400 { "hata": "Gövde geçerli bir JSON değil." }`.
Beklenmeyen hata: `500`.

## Veri kuralları

- Ürün: `ad` 2–40 karakter, `kategori` kahve / cay / tatli / atistirmalik, `fiyat` 1–2000 tam sayı, `aciklama` en fazla 200 karakter, `vejetaryen` ve `stokta` true/false.
- Sipariş: `masaNo` 1–30, `kalemler` boş olmayan liste, her kalemde var olan ve stokta olan bir `urunId`, `adet` 1–10, aynı ürün iki kalemde olamaz.
- Hatalı veride bütün hatalar birlikte `ayrintilar` listesinde döner.

## fetch örnekleri

```js
const API = "https://bpr103-odev2-api-260053039.onrender.com";

// Tatlılar, ucuzdan pahalıya
const yanit = await fetch(`${API}/api/urunler?kategori=tatli&sirala=fiyat-artan`);
console.log(await yanit.json());

// Sipariş ver
const siparis = await fetch(`${API}/api/siparisler`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ masaNo: 5, kalemler: [{ urunId: 1, adet: 2 }] }),
});
console.log(siparis.status, await siparis.json()); // 201

// Durumu ilerlet
await fetch(`${API}/api/siparisler/1`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ durum: "hazir" }),
});
```

## Hata örnekleri

1. Geçersiz ürün: `POST /api/urunler` gövde `{ "ad": "A", "kategori": "kahve", "fiyat": 0 }`
```
400 { "hata": "Ürün bilgileri geçersiz.", "ayrintilar": ["Ad 2 ile 40 karakter arasında olmalı.", "Fiyat 1 ile 2000 arasında bir tam sayı olmalı.", "..."] }
```
2. Olmayan adres: `GET /abc`
```
404 { "hata": "Böyle bir adres yok." }
```
3. Geçersiz sipariş: `POST /api/siparisler` gövde `{ "masaNo": 45, "kalemler": [{ "urunId": 13, "adet": 0 }] }`
```
400 { "hata": "Sipariş geçersiz.", "ayrintilar": ["Masa numarası 1 ile 30 arasında bir tam sayı olmalı.", "1. kalem: Bu ürün şu an stokta yok.", "..."] }
```
4. Yanlış durum geçişi: hazırlanan siparişe `PUT { "durum": "teslim-edildi" }`
```
400 { "hata": "Hazırlanan bir sipariş önce hazır durumuna geçmeli." }
```

## CORS

Sadece `https://ahmetkalievadaria7-cyber.github.io` ve `http://localhost:5173` adreslerinden gelen isteklere izin veriliyor.

## Bilinen sınırlar

- Render'ın ücretsiz planında sunucu bir süre kullanılmazsa uyuyor; ilk istek 1 dakika kadar sürebiliyor.
- Veriler JSON dosyasında. Render yeniden başlatınca sonradan eklenen ürün ve siparişler silinip ilk hâline dönebiliyor.
- Kullanıcı girişi yok: Yönetim yollarını herkes çağırabilir.

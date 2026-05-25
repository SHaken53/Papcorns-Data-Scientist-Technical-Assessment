# Papcorns Subscription Dashboard

Bu klasör, bonus dashboard görevi için hazırlanmış Next.js uygulamasıdır.

Ana gereksinim olan **average revenue per paying user by country** grafiği tamamlandı. Ek olarak dashboard daha kullanışlı bir ürün analitiği paneli gibi davranacak şekilde genişletildi:

- Source filtresi: All, Instagram, TikTok, Organic
- Metric selector: ARPPU, Avg LTV, Revenue, Paying Users
- Seçilen metrik için dinamik tanım ve formül açıklaması
- Ülke detay paneli
- Seçili ülke için source-level ARPPU kırılımı
- Country × Source ARPPU matrix: rollup içinde kaybolabilecek kaynak farklarını gösterir
- Metrik sözlüğü
- Papcorns logosu ve sade ürün stüdyosu hissine yakın görsel dil

## Run Locally

`dashboard/` klasöründen:

```bash
npm install
npm run dev
```

Önce şunu deneyin:

```text
http://localhost:3000
```

Eğer 3000 portu doluysa Next.js genellikle 3001'e geçer. Bu durumda şunu deneyin:

```text
http://localhost:3001
```

Uygulama `papcorns.sqlite` dosyasını repository root'ta, yani bu klasörün bir üst seviyesinde bekler.

SQLite okuma katmanı `sql.js` kullanır. Böylece `better-sqlite3` gibi Node sürümüne bağlı native binary rebuild gerektiren paketlere ihtiyaç kalmaz.

## Implemented Files

- API/query: `app/api/subscription-revenue-breakdown/route.ts`
- Dashboard page: `app/page.tsx`
- Styling: `app/globals.css`
- Logo asset: `public/papcorns.png`

## Build Check

```bash
npm run build
```

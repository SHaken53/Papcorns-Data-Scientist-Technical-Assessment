# Papcorns Abonelik Analitiği Case Study

**Hazırlayan:** Sabri Hakan Demirbaş  
**Kapsam:** Junior Data Scientist teknik değerlendirmesi

Bu repository, Papcorns teknik değerlendirmesi için hazırlanmış hipotez odaklı bir ürün analitiği çalışmasıdır. Amaç yalnızca SQL/Python sorularını cevaplamak değil; mobil abonelik iş modelinde acquisition, trial conversion, revenue, retention ve pLTV metriklerini bir ürün sorusuna, hipoteze ve takip aksiyonuna bağlamaktır.

## Kısa Özet

- Core task 1-6 metrik mantığı SQLite üzerinde SQL ile kuruldu.
- Python; sorguları çalıştırma, tablo gösterimi, hafif diagnostic hesaplar ve görselleştirme için kullanıldı.
- Dashboard bonusu Next.js ile tamamlandı; ARPPU by country ana grafiğine ek olarak source filtresi, metric selector, Country × Source ARPPU matrix ve metrik sözlüğü eklendi.
- Bruce Wayne (#1001) için pLTV, karmaşık ve zayıf genellenebilir bir ML modeli yerine açıklanabilir lifecycle-aware segment backoff baseline ile tahmin edildi.

## Repository Yapısı

```text
.
├── papcorns.sqlite                         # Kaynak SQLite veritabanı
├── submission.ipynb                        # Ana teslim notebook'u
├── REPORT.md                               # Kısa metodoloji ve bulgular raporu
├── METRIK_SOZLUGU.md                       # Metrik ve terim sözlüğü
├── requirements.txt                        # Python notebook dependency listesi
├── README.md                               # Proje özeti ve çalıştırma talimatları
└── dashboard/
    ├── app/api/subscription-revenue-breakdown/route.ts
    ├── app/page.tsx
    ├── app/globals.css
    ├── public/papcorns.png
    ├── package.json
    └── README.md
```

## Kurulum ve Çalıştırma

### Notebook

```bash
pip install -r requirements.txt
jupyter notebook submission.ipynb
```

### Dashboard

```bash
cd dashboard
npm install
npm run dev
```

Sonra tarayıcıda önce şunu deneyin:

```text
http://localhost:3000
```

Eğer 3000 portu doluysa Next.js genellikle 3001'e geçer. Bu durumda şunu deneyin:

```text
http://localhost:3001
```

Dashboard SQLite okuma katmanında `sql.js` kullanır. Bu tercih, `better-sqlite3` gibi Node sürümüne bağlı native binary rebuild problemlerinden kaçınmak için yapıldı.

## Assessment Requirement Map

| Task | Teslim |
|---|---|
| 1. Country bazında subscription revenue | `submission.ipynb` |
| 2. Instagram trial sayısı | `submission.ipynb` |
| 3. Acquisition channel kolonu | `submission.ipynb` |
| 4. Trial-to-subscription conversion | `submission.ipynb` |
| 5. Median subscription duration | `submission.ipynb` |
| 6. Average LTV by country | `submission.ipynb` |
| 7. Dashboard bonus | `dashboard/` |
| 8. Bruce Wayne pLTV bonus | `submission.ipynb` |

## Analitik Yaklaşım

Her core task aynı bilimsel akışa göre yazıldı:

1. İş sorusu
2. Hipotez
3. Metrik tanımı
4. SQL sorgusu
5. Sonuç tablosu
6. Yorum
7. Sonraki hipotez

Bu yapı, metrikleri izole SQL cevapları olmaktan çıkarıp bir ürün analitiği araştırma akışı haline getirir.

## Metrik ve Terim Sözlüğü

Kullanılan metrik adları, kısaltmalar ve teknik terimler ayrı dosyada açıklanmıştır:

- `METRIK_SOZLUGU.md`

## Ana Bulgular

1. **US toplam gelir ve Average LTV'de lider.**
   - Revenue: `$4,035.96`
   - Avg LTV: `$11.87`
   - ARPPU: `$25.07`

2. **TR en fazla paying user'a sahip olmasına rağmen en düşük ARPPU/LTV seviyesinde.**
   - TR paying users: `171`
   - TR ARPPU: `$13.31`
   - TR Avg LTV: `$6.43`
   - Ek decomposition, düşük ARPPU'nun ana aday açıklamasının zayıf retention değil, fiyat noktası olduğunu gösteriyor.

3. **Trial Start Rate ve Trial-to-Subscription Conversion kaynaklar arasında dar bantta.**
   - Instagram Trial Start Rate: `%68.63`
   - Organic Trial Start Rate: `%68.60`
   - TikTok Trial Start Rate: `%67.05`
   - Conversion oranları da yaklaşık 2.5 puanlık bantta kalıyor.

4. **Ülke bazlı LTV farkı esasen ARPPU/fiyat tarafından geliyor gibi görünüyor.**
   - Paying user rate ülkeler arasında `%47-%48` bandında.
   - ARPPU ise ülkeye göre yaklaşık 2 kata kadar ayrışıyor.

5. **Bruce Wayne pLTV baseline tahmini `$9.99`.**
   - Tahmin düşük çünkü model basit olduğu için değil; aynı lifecycle segmentindeki benzer kullanıcılar bu veri setinde renewal üretmediği için.
   - `US + Paid + same lifecycle` segmentinde `n=23`, average LTV `$9.99`, renewal yapan kullanıcı `0`.

## Varsayımlar ve Kısıtlar

- Revenue brüt transaction revenue olarak ele alındı; store commission, tax ve refund verisi yok.
- Subscription plan period bilgisi olmadığı için duration ve pLTV yorumları event akışından türetildi.
- Aktif aboneler right-censored kabul edildi.
- Attribution source kaba bir kırılım; campaign, creative, spend, CAC, impression ve click bilgisi yok.
- pLTV için veri seti küçük olduğundan, açıklanabilir lifecycle-aware segment baseline tercih edildi.

## Production'da Sonraki Adımlar

- LTV/CAC için acquisition spend ve campaign-level cost verisi eklemek.
- Right-censoring için cohort projection veya survival analysis kullanmak.
- Ülke bazlı fiyat farkının regional pricing, promo veya veri üretim yapısı olup olmadığını doğrulamak.
- Country x source x cohort kırılımında retention ve renewal davranışını genişletmek.
- pLTV modeline engagement, paywall exposure, onboarding completion ve renewal due date sinyalleri eklemek.

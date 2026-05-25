# Papcorns Abonelik Analitiği Case Study — Kısa Rapor

**Hazırlayan:** Sabri Hakan Demirbaş

## Proje Amacı

Bu çalışma, Papcorns teknik değerlendirmesini basit bir SQL/Python cevap listesi olarak değil, mobil abonelik ürünü için hipotez odaklı bir ürün analitiği araştırması olarak ele alır.

Ana yaklaşımım:

> Önce ürün sorusunu tanımla, sonra hipotezi kur, metriği SQL ile hesapla, sonucu dikkatli yorumla ve yeni bir takip hipotezi üret.

## Teslim Dosyaları

- `submission.ipynb`: Core task 1-6 ve bonus pLTV analizi.
- `dashboard/`: Bonus Next.js dashboard.
- `README.md`: Kurulum, çalıştırma ve proje özeti.
- `METRIK_SOZLUGU.md`: Metrik ve terim sözlüğü.
- `requirements.txt`: Notebook dependency listesi.

## Teknik Yaklaşım

- Core task 1-6 metrik mantığı SQLite üzerinde SQL ile yazıldı.
- Python yalnızca sorgu çalıştırma, tablo gösterimi, görselleştirme ve küçük diagnostic hesaplar için kullanıldı.
- Aggregation ve rollup mantığı pandas `groupby` yerine SQL CTE'leri ile kuruldu.
- Notebook'ta hardcoded sonuç yazmak yerine sayılar veritabanından türetildi.
- Dashboard tarafında `better-sqlite3` yerine `sql.js` kullanıldı; böylece Node sürümüne bağlı native binary problemi ortadan kaldırıldı.

## Önemli Bulgular

### 1. Gelir farkı ağırlıklı olarak fiyat noktasından geliyor

| Ülke | Revenue | Paying Users | ARPPU | Avg LTV |
|---|---:|---:|---:|---:|
| US | $4,035.96 | 161 | $25.07 | $11.87 |
| NL | $3,335.29 | 149 | $22.38 | $10.83 |
| TR | $2,275.44 | 171 | $13.31 | $6.43 |

TR en fazla paying user'a sahip olmasına rağmen en düşük ARPPU seviyesinde. Ek decomposition gösteriyor ki TR paid transaction frequency açısından zayıf değil; düşük ARPPU'nun ana aday açıklaması fiyat noktası.

### 2. Funnel kaynaklar arasında şaşırtıcı derecede benzer

| Kaynak | Trial Start Rate | Trial-to-Subscription Conversion |
|---|---:|---:|
| Instagram | %68.63 | %70.95 |
| Organic | %68.60 | %71.61 |
| TikTok | %67.05 | %69.07 |

Bu sonuç, bu örneklemde acquisition source'un trial başlatma ve subscription'a geçiş aşamalarında güçlü bir ayrıştırıcı olmadığını düşündürüyor. Bu bir nedensellik iddiası değil; gözlemsel sinyal.

### 3. TR retention zayıf görünmüyor

| Ülke | Medyan Subscription Duration |
|---|---:|
| TR | 2.20 ay |
| US | 1.91 ay |
| NL | 1.84 ay |

Aktif aboneler right-censored olduğu için bu değerler kesin retention sıralaması olarak okunmamalı. Yine de TR'nin düşük LTV'sini zayıf retention ile açıklamak bu veride güçlü görünmüyor.

### 4. LTV decomposition ana hikâyeyi kapatıyor

```text
Avg LTV = Paying User Rate × ARPPU
```

Paying user rate ülkeler arasında benzer bantta kaldığı için LTV farkının ana sürücüsü ARPPU; ARPPU farkının ana aday açıklaması ise ülke bazlı fiyat noktası.

### 5. Bruce Wayne pLTV: açıklanabilir lifecycle baseline

Bruce Wayne (#1001):

- US + Instagram + Paid
- Trial ve subscription aynı gün
- Gözlemlenen revenue: `$9.99`
- Renewal ve cancellation yok
- Dataset max date'e göre subscription sonrası gözlem penceresi: `137 gün`

pLTV tahmini:

```text
$9.99
```

Bu tahmin model basit olduğu için değil; aynı lifecycle segmentindeki benzer kullanıcıların da bu veri setinde renewal üretmemiş olması nedeniyle muhafazakar tutuldu. Daha geniş `US + instagram subscriber` benchmark'ı yaklaşık `$25.79` seviyesinde daha iyimser bir sayı verir; fakat bu benchmark Bruce'un 137 günlük pencerede renewal üretmemiş olması sinyalini göz ardı ederdi.

Ek kontrol:

| Segment | n | Avg LTV | Renewal yapan kullanıcı |
|---|---:|---:|---:|
| US + Instagram + same lifecycle | 10 | $9.99 | 0 |
| US + Paid + same lifecycle | 23 | $9.99 | 0 |
| US + Instagram all subscribers | 43 | $25.79 | 33 |
| US all subscribers | 160 | $25.16 | 126 |

Bu tablo final kararın neden geniş subscriber ortalaması yerine lifecycle-aware segmente dayandığını gösterir.

## Metrik ve Terim Sözlüğü

Detaylı metrik ve terim açıklamaları için `METRIK_SOZLUGU.md` dosyasına bakabilirsiniz.

## Varsayımlar ve Kısıtlar

- Revenue, brüt transaction revenue olarak ele alındı; store commission, tax ve refund bilgisi yok.
- Attribution source campaign/creative seviyesinde değil; yalnızca instagram, tiktok, organic kırılımı var.
- Subscription period bilgisi olmadığı için duration event akışından yaklaşıklanmıştır.
- Aktif aboneler right-censored kabul edilmiştir.
- pLTV gerçek anlamda censored prediction problemidir; production seviyesinde cohort maturity ve survival analysis gerekir.

## Dashboard Özeti

Dashboard ana metriği ARPPU by country olarak gösterir. Ek olarak:

- Source filtresi
- Metric selector
- Metric açıklama paneli
- Country × Source ARPPU matrix
- KPI kartları
- Ülke detay paneli
- Source-level ARPPU breakdown
- Metrik sözlüğü

Bu tasarım, değerlendiricinin yalnızca tek bir chart görmesini değil, metrikleri ürün sorusu bağlamında keşfetmesini sağlar.

## Production'da Sonraki Adımlar

1. LTV/CAC için acquisition spend ve campaign-level cost verisi eklemek.
2. Cohort maturity ve right-censoring için survival analysis veya cohort projection kurmak.
3. Ülke bazlı fiyat farkının regional pricing mi, promo etkisi mi, yoksa veri üretim yapısı mı olduğunu doğrulamak.
4. pLTV modeline engagement, paywall exposure, onboarding completion ve renewal due date sinyalleri eklemek.
5. Net revenue hesaplamak için commission, tax ve refund sonrası gelir kullanmak.

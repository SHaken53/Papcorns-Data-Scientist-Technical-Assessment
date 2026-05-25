# Metrik ve Terim Sözlüğü

Bu dosya, `submission.ipynb`, `REPORT.md` ve dashboard içinde kullanılan metrik adlarını, kısaltmaları ve teknik terimleri tek yerde açıklar.

## Veri ve SQL Terimleri

| Terim | Açıklama |
|---|---|
| SQLite | Bu case'te kullanılan hafif ilişkisel veritabanı motoru. Veri `papcorns.sqlite` dosyasında tutulur. |
| SQL | Veritabanı sorgulama dili. Core task 1-6 metrik mantığı SQL ile kurulmuştur. |
| CTE | Common Table Expression. SQL içinde `WITH ... AS (...)` yapısıyla ara tablolar oluşturarak sorguyu okunabilir hale getirir. |
| User-level | Hesabın kullanıcı seviyesinde yapılması. Örneğin bir kullanıcının trial başlatıp başlatmadığı. |
| Event-level | Hesabın event seviyesinde yapılması. Örneğin kaç tane `trial_started` event'i oluştuğu. |
| Cohort | Aynı başlangıç dönemini, ülkeyi, acquisition source'u veya lifecycle durumunu paylaşan kullanıcı grubu. |

## Kullanıcı Edinimi

| Terim | Açıklama |
|---|---|
| Attribution source | Kullanıcının geldiği edinim kaynağı: `instagram`, `tiktok`, `organic`. |
| Acquisition channel | `instagram` ve `tiktok` için `Paid`, `organic` için `Organic` olarak türetilen üst kanal sınıflandırması. |
| Paid | Ücretli edinim kanalı. Bu case'te Instagram ve TikTok kullanıcılarını kapsar. |
| Organic | Organik edinim kanalı. Bu case'te `organic` source değerini kapsar. |
| CAC | Customer Acquisition Cost. Bir kullanıcıyı edinmek için harcanan maliyet. Bu veri setinde CAC olmadığı için LTV/CAC hesaplanmamıştır. |

## Subscription Event'leri

| Terim | Açıklama |
|---|---|
| `app_install` | Kullanıcının app install event'i. |
| `trial_started` | Kullanıcının trial başlattığını gösteren event. |
| `trial_cancelled` | Trial iptal event'i. Revenue olarak sayılmaz. |
| `subscription_started` | Kullanıcının ücretli subscription başlattığını gösteren revenue event'i. |
| `subscription_renewed` | Subscription yenileme event'i. Revenue event'i olarak sayılır. |
| `subscription_cancelled` | Subscription iptal event'i. Revenue olarak sayılmaz. |

## Revenue ve Monetizasyon

| Terim | Açıklama |
|---|---|
| Subscription revenue | `subscription_started` ve `subscription_renewed` event'lerinden gelen pozitif `amount_usd` toplamı. |
| Gross transaction revenue | Store commission, tax ve refund düşülmeden görülen brüt işlem geliri. Bu case'teki revenue bu seviyededir. |
| Paying user | En az bir pozitif subscription revenue event'i olan kullanıcı. |
| Paying rate | Paying user sayısı / toplam kullanıcı sayısı. |
| ARPU | Average Revenue per User. Toplam gelir / tüm kullanıcılar. Bu case'te ana metrik olarak değil, LTV mantığı içinde düşünülmüştür. |
| ARPPU | Average Revenue per Paying User. Toplam gelir / ödeme yapan kullanıcılar. Monetizasyon kalitesini gösterir. |
| Avg LTV | Observed Average Lifetime Value. Toplam subscription revenue / toplam kullanıcı sayısı. |
| Observed LTV | Kullanıcının veri setinde bugüne kadar ürettiği gözlemlenen toplam gelir. |
| pLTV | Predicted Lifetime Value. Kullanıcının gelecekte beklenen yaşam boyu değeri. |
| LTV/CAC | Lifetime Value / Customer Acquisition Cost. Acquisition verimliliği metriği. CAC verisi olmadığı için hesaplanmamıştır. |

## Funnel Metrikleri

| Terim | Açıklama |
|---|---|
| Trial user | En az bir `trial_started` event'i olan kullanıcı. |
| Trial Start Rate | Trial başlatan kullanıcı sayısı / toplam kullanıcı sayısı. |
| Trial-to-subscription conversion | Trial başlatan kullanıcılar içinde sonradan subscription başlatan kullanıcı oranı. |
| Conversion rate | Bir funnel aşamasından sonraki aşamaya geçen kullanıcı oranı. |
| Funnel | Kullanıcının install, trial, subscription, renewal gibi aşamalardan geçiş akışı. |

## Retention ve pLTV

| Terim | Açıklama |
|---|---|
| Retention | Kullanıcının aboneliği veya ürün kullanımını sürdürme eğilimi. |
| Renewal | Subscription'ın yenilenmesi. Bu case'te `subscription_renewed` event'i ile ölçülür. |
| Cancellation | Subscription'ın iptal edilmesi. |
| Subscription duration | İlk `subscription_started` tarihinden iptal tarihine veya gözlemlenen son subscription sinyaline kadar geçen süre. |
| Right-censoring | Aktif kullanıcıların gerçek yaşam süresi henüz tamamlanmadığı için gözlemlenen sürenin gerçek süreden kısa kalabilmesi. |
| Lifecycle state | Kullanıcının mevcut abonelik yaşam döngüsü durumu. Örn. `subscriber_no_renewal_uncancelled`. |
| Segment backoff | En dar segment küçükse, daha geniş ama hâlâ ilgili bir segmente geri çekilme yaklaşımı. |
| Leakage | Tahmin edilen kullanıcıyı kendi benchmark/training segmentine dahil ederek tahmini yapay şekilde etkileme hatası. |
| Survival analysis | Retention ve churn gibi süreye bağlı problemleri modellemek için kullanılan istatistiksel yaklaşım. |
| Kaplan-Meier | Right-censoring içeren retention/survival problemlerinde kullanılan yaygın yöntemlerden biri. |
| Renewal due date | Bir subscription'ın bir sonraki yenileme zamanı. Bu veri setinde yoktur; pLTV belirsizliğini artırır. |

## Dashboard Terimleri

| Terim | Açıklama |
|---|---|
| Metric selector | Dashboard'da ARPPU, Avg LTV, Revenue ve Paying Users arasında geçiş yapmayı sağlayan kontrol. |
| Source filter | Dashboard'da All, Instagram, TikTok ve Organic kırılımına geçmeyi sağlayan filtre. |
| Country × Source ARPPU matrix | Ülke ve source kırılımında ARPPU'yu gösteren matris. Rollup içinde kaybolabilecek source farklarını görünür yapar. |
| KPI card | Dashboard üstünde özet metrikleri gösteren küçük kartlar. |

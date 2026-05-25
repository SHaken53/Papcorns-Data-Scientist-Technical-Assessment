"use client";

import { useEffect, useMemo, useState } from "react";

type RevenueRow = {
  country: string;
  attribution_source: string;
  total_users: number;
  paying_users: number;
  total_revenue: number;
  arppu: number;
  avg_ltv_all_users: number;
  paying_user_rate_pct: number;
};

type MetricKey =
  | "arppu"
  | "avg_ltv_all_users"
  | "total_revenue"
  | "paying_users";

const metricOptions: Array<{ key: MetricKey; label: string }> = [
  { key: "arppu", label: "ARPPU" },
  { key: "avg_ltv_all_users", label: "Avg LTV" },
  { key: "total_revenue", label: "Revenue" },
  { key: "paying_users", label: "Paying Users" },
];

const metricCopy: Record<
  MetricKey,
  { title: string; description: string; formula: string }
> = {
  arppu: {
    title: "Average Revenue per Paying User",
    description:
      "Ödeme yapan kullanıcı başına gelir kalitesini gösterir; kullanıcı hacminden bağımsız monetizasyon sinyalidir.",
    formula: "Subscription revenue / paying users",
  },
  avg_ltv_all_users: {
    title: "Observed Average Lifetime Value",
    description:
      "Tüm kullanıcıları paydada tutar; acquisition ekonomisini yalnızca ödeme yapanlara bakan ARPPU'dan daha gerçekçi okutur.",
    formula: "Subscription revenue / total users",
  },
  total_revenue: {
    title: "Subscription Revenue",
    description:
      "Subscription started ve renewed event'lerinden gelen brüt transaction revenue toplamıdır.",
    formula: "SUM(subscription_started + subscription_renewed)",
  },
  paying_users: {
    title: "Paying Users",
    description:
      "En az bir pozitif subscription transaction üreten distinct kullanıcı sayısıdır.",
    formula: "COUNT DISTINCT users with revenue > 0",
  },
};

const glossaryItems = [
  {
    term: "ARPPU",
    definition: "Average Revenue per Paying User; ödeme yapan kullanıcı başına gelir.",
  },
  {
    term: "Avg LTV",
    definition: "Observed Average Lifetime Value; tüm kullanıcı başına gözlemlenen gelir.",
  },
  {
    term: "Paying Rate",
    definition: "Toplam kullanıcılar içinde ödeme yapan kullanıcı oranı.",
  },
  {
    term: "Revenue",
    definition: "Pozitif subscription transaction gelirlerinin brüt toplamı.",
  },
  {
    term: "Source",
    definition: "Kullanıcı edinim kaynağı: Instagram, TikTok veya Organic.",
  },
  {
    term: "pLTV",
    definition: "Predicted Lifetime Value; gelecekte beklenen kullanıcı değeri tahmini.",
  },
];

const sourceLabels: Record<string, string> = {
  all: "All sources",
  instagram: "Instagram",
  tiktok: "TikTok",
  organic: "Organic",
};

const countryLabels: Record<string, string> = {
  US: "United States",
  NL: "Netherlands",
  TR: "Turkey",
};

const countryOrder = ["US", "NL", "TR"];
const matrixSourceOrder = ["instagram", "tiktok", "organic"];

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const compactMoneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

function formatMetric(value: number, metric: MetricKey) {
  if (metric === "total_revenue") {
    return compactMoneyFormatter.format(value);
  }

  if (metric === "paying_users") {
    return value.toLocaleString("en-US");
  }

  return moneyFormatter.format(value);
}

export default function HomePage() {
  const [allRows, setAllRows] = useState<RevenueRow[]>([]);
  const [countrySourceRows, setCountrySourceRows] = useState<RevenueRow[]>([]);
  const [sources, setSources] = useState<string[]>(["all"]);
  const [selectedSource, setSelectedSource] = useState("all");
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>("arppu");
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function loadRevenueBreakdown() {
      try {
        const response = await fetch("/api/subscription-revenue-breakdown");

        if (!response.ok) {
          throw new Error("API request failed");
        }

        const data = (await response.json()) as {
          rows: RevenueRow[];
          countrySourceRows: RevenueRow[];
          sources: string[];
        };

        setAllRows(data.rows);
        setCountrySourceRows(data.countrySourceRows);
        setSources(data.sources);
      } catch {
        setErrorMessage("Veri alınamadı.");
      } finally {
        setIsLoading(false);
      }
    }

    loadRevenueBreakdown();
  }, []);

  const visibleRows = useMemo(() => {
    const rows =
      selectedSource === "all"
        ? allRows
        : countrySourceRows.filter(
            (row) => row.attribution_source === selectedSource,
          );

    return [...rows].sort((a, b) => b[selectedMetric] - a[selectedMetric]);
  }, [allRows, countrySourceRows, selectedMetric, selectedSource]);

  const selectedRow = useMemo(() => {
    if (!selectedCountry) {
      return visibleRows[0];
    }

    return visibleRows.find((row) => row.country === selectedCountry);
  }, [selectedCountry, visibleRows]);

  const selectedCountrySources = useMemo(() => {
    if (!selectedRow) {
      return [];
    }

    return countrySourceRows
      .filter((row) => row.country === selectedRow.country)
      .sort((a, b) => b.arppu - a.arppu);
  }, [countrySourceRows, selectedRow]);

  const maxValue = useMemo(
    () => Math.max(...visibleRows.map((row) => row[selectedMetric]), 1),
    [selectedMetric, visibleRows],
  );

  const maxSourceArppu = useMemo(
    () => Math.max(...selectedCountrySources.map((row) => row.arppu), 1),
    [selectedCountrySources],
  );

  const sourceMatrixRows = useMemo(
    () =>
      countryOrder.map((country) => ({
        country,
        cells: matrixSourceOrder.map((source) =>
          countrySourceRows.find(
            (row) =>
              row.country === country && row.attribution_source === source,
          ),
        ),
      })),
    [countrySourceRows],
  );

  const maxMatrixArppu = useMemo(
    () => Math.max(...countrySourceRows.map((row) => row.arppu), 1),
    [countrySourceRows],
  );


  const summary = useMemo(() => {
    const totalRevenue = visibleRows.reduce(
      (sum, row) => sum + row.total_revenue,
      0,
    );
    const payingUsers = visibleRows.reduce(
      (sum, row) => sum + row.paying_users,
      0,
    );
    const totalUsers = visibleRows.reduce((sum, row) => sum + row.total_users, 0);

    return {
      totalRevenue,
      payingUsers,
      weightedArppu: payingUsers > 0 ? totalRevenue / payingUsers : 0,
      avgLtv: totalUsers > 0 ? totalRevenue / totalUsers : 0,
    };
  }, [visibleRows]);

  const metricInfo = metricCopy[selectedMetric];

  return (
    <main>
      <header className="brand-header">
        <div className="brand-mark" aria-label="Papcorns">
          <img alt="Papcorns logo" className="brand-logo" src="/papcorns.png" />
          <strong>Papcorns</strong>
        </div>
        <nav className="brand-nav" aria-label="Project tags">
          <span>Product Analytics</span>
          <span>Subscription Metrics</span>
          <span>Hypothesis Lab</span>
        </nav>
      </header>

      <section className="page-hero">
        <p className="eyebrow">Building the products of the future</p>
        <h1>Subscription revenue intelligence</h1>
        <p className="subtitle">
          Ülke ve kaynak kırılımında ARPPU, Average LTV, revenue ve paying user
          sinyallerini birlikte okuyan küçük bir ürün analitiği paneli.
        </p>
        <p className="author-line">Hazırlayan: Sabri Hakan Demirbaş</p>
      </section>

      <section className="toolbar" aria-label="Dashboard filters">
        <div className="control-group">
          <span className="control-label">Source</span>
          <div className="segmented">
            {sources.map((source) => (
              <button
                aria-pressed={selectedSource === source}
                className="segment-button"
                key={source}
                onClick={() => {
                  setSelectedSource(source);
                  setSelectedCountry(null);
                }}
                type="button"
              >
                {sourceLabels[source] ?? source}
              </button>
            ))}
          </div>
        </div>

        <div className="control-group">
          <span className="control-label">Metric</span>
          <div className="segmented">
            {metricOptions.map((metric) => (
              <button
                aria-pressed={selectedMetric === metric.key}
                className="segment-button"
                key={metric.key}
                onClick={() => setSelectedMetric(metric.key)}
                type="button"
              >
                {metric.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="kpi-grid" aria-label="Revenue summary">
        <div className="kpi">
          <span>Total revenue</span>
          <strong>{moneyFormatter.format(summary.totalRevenue)}</strong>
        </div>
        <div className="kpi">
          <span>Paying users</span>
          <strong>{summary.payingUsers}</strong>
        </div>
        <div className="kpi">
          <span>Weighted ARPPU</span>
          <strong>{moneyFormatter.format(summary.weightedArppu)}</strong>
        </div>
        <div className="kpi">
          <span>Avg LTV</span>
          <strong>{moneyFormatter.format(summary.avgLtv)}</strong>
        </div>
      </section>

      <section className="metric-explainer">
        <div>
          <span className="mini-label">Seçili metrik</span>
          <h2>{metricInfo.title}</h2>
        </div>
        <p>{metricInfo.description}</p>
        <code>{metricInfo.formula}</code>
      </section>

      <section className="dashboard-grid">
        <div className="chart-card">
          <div className="chart-heading">
            <div>
              <h2 className="chart-title">
                {metricOptions.find((metric) => metric.key === selectedMetric)
                  ?.label ?? "Metric"}{" "}
                by country
              </h2>
              <p className="chart-note">
                Bar'a tıklayınca ülke detayı ve source breakdown paneli
                güncellenir.
              </p>
            </div>
            <span className="source-chip">
              {sourceLabels[selectedSource] ?? selectedSource}
            </span>
          </div>

          <div className="simple-chart">
            {isLoading ? (
              <p className="state-text">Veri yükleniyor...</p>
            ) : errorMessage ? (
              <p className="state-text">{errorMessage}</p>
            ) : visibleRows.length === 0 ? (
              <p className="state-text">Veri bulunamadı.</p>
            ) : (
              visibleRows.map((row) => {
                const isSelected =
                  !selectedCountry || selectedCountry === row.country;

                return (
                  <button
                    className="bar-row"
                    data-muted={!isSelected}
                    key={row.country}
                    onClick={() =>
                      setSelectedCountry(
                        selectedCountry === row.country ? null : row.country,
                      )
                    }
                    type="button"
                  >
                    <span className="bar-label">
                      <strong>{row.country}</strong>
                      <small>{countryLabels[row.country]}</small>
                    </span>
                    <span className="bar-track">
                      <span
                        className="bar-fill"
                        style={{
                          width: `${(row[selectedMetric] / maxValue) * 100}%`,
                        }}
                      />
                    </span>
                    <span className="bar-value">
                      {formatMetric(row[selectedMetric], selectedMetric)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <aside className="detail-panel">
          <h2>{selectedRow ? countryLabels[selectedRow.country] : "Detail"}</h2>
          {selectedRow ? (
            <>
              <dl>
                <div>
                  <dt>ARPPU</dt>
                  <dd>{moneyFormatter.format(selectedRow.arppu)}</dd>
                </div>
                <div>
                  <dt>Avg LTV</dt>
                  <dd>{moneyFormatter.format(selectedRow.avg_ltv_all_users)}</dd>
                </div>
                <div>
                  <dt>Paying users</dt>
                  <dd>{selectedRow.paying_users}</dd>
                </div>
                <div>
                  <dt>Paying rate</dt>
                  <dd>{selectedRow.paying_user_rate_pct.toFixed(2)}%</dd>
                </div>
                <div>
                  <dt>Total revenue</dt>
                  <dd>{moneyFormatter.format(selectedRow.total_revenue)}</dd>
                </div>
              </dl>

              <div className="source-breakdown">
                <h3>Source ARPPU</h3>
                {selectedCountrySources.map((row) => (
                  <div className="source-row" key={row.attribution_source}>
                    <span>{sourceLabels[row.attribution_source]}</span>
                    <span className="source-track">
                      <span
                        className="source-fill"
                        style={{ width: `${(row.arppu / maxSourceArppu) * 100}%` }}
                      />
                    </span>
                    <strong>{moneyFormatter.format(row.arppu)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="state-text">Bir ülke seç.</p>
          )}
        </aside>
      </section>

      <section className="chart-card matrix-card">
        <div className="chart-heading">
          <div>
            <h2 className="chart-title">Country × source ARPPU matrix</h2>
            <p className="chart-note">
              Rollup seviyesinde kaybolabilecek monetizasyon farklarını gösterir.
              Renk yoğunluğu ARPPU'yu temsil eder; hücre içinde ARPPU ve paying
              rate birlikte okunur.
            </p>
          </div>
          <span className="source-chip">Source detail</span>
        </div>

        <div className="source-matrix" aria-label="Country source ARPPU matrix">
          <div className="matrix-cell matrix-corner">Country</div>
          {matrixSourceOrder.map((source) => (
            <div className="matrix-cell matrix-head" key={source}>
              {sourceLabels[source]}
            </div>
          ))}

          {sourceMatrixRows.map((row) => (
            <div className="matrix-row" key={row.country}>
              <button
                className="matrix-cell matrix-country"
                onClick={() => setSelectedCountry(row.country)}
                type="button"
              >
                <strong>{row.country}</strong>
                <small>{countryLabels[row.country]}</small>
              </button>
              {row.cells.map((cell, index) => {
                const intensity = cell ? cell.arppu / maxMatrixArppu : 0;

                return (
                  <button
                    className="matrix-cell matrix-data"
                    key={`${row.country}-${matrixSourceOrder[index]}`}
                    onClick={() => {
                      if (!cell) {
                        return;
                      }

                      setSelectedCountry(cell.country);
                      setSelectedSource(cell.attribution_source);
                    }}
                    style={{
                      background: cell
                        ? `rgba(19, 124, 111, ${0.12 + intensity * 0.62})`
                        : undefined,
                    }}
                    type="button"
                  >
                    {cell ? (
                      <>
                        <strong>{moneyFormatter.format(cell.arppu)}</strong>
                        <small>
                          {cell.paying_user_rate_pct.toFixed(1)}% pay
                        </small>
                      </>
                    ) : (
                      <span>No data</span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="chart-card">
        <div className="metric-table" aria-label="ARPPU detay tablosu">
          <div className="table-row table-head">
            <span>Country</span>
            <span>Paying users</span>
            <span>ARPPU</span>
            <span>Avg LTV</span>
            <span>Total revenue</span>
          </div>
          {visibleRows.map((row) => (
            <button
              className="table-row table-button"
              data-selected={selectedCountry === row.country}
              key={`${row.country}-details`}
              onClick={() =>
                setSelectedCountry(
                  selectedCountry === row.country ? null : row.country,
                )
              }
              type="button"
            >
              <span>{countryLabels[row.country]}</span>
              <span>{row.paying_users}</span>
              <span>{moneyFormatter.format(row.arppu)}</span>
              <span>{moneyFormatter.format(row.avg_ltv_all_users)}</span>
              <span>{moneyFormatter.format(row.total_revenue)}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="glossary-card" aria-label="Metrik sözlüğü">
        <div className="chart-heading">
          <div>
            <h2 className="chart-title">Metrik sözlüğü</h2>
            <p className="chart-note">
              Dashboard'daki İngilizce metrik adları, sektörde yaygın
              kullanıldıkları için korunmuştur; açıklamalar Türkçedir.
            </p>
          </div>
        </div>
        <div className="glossary-grid">
          {glossaryItems.map((item) => (
            <div className="glossary-item" key={item.term}>
              <strong>{item.term}</strong>
              <p>{item.definition}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

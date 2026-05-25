import { readFile } from "fs/promises";
import path from "path";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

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

let sqlPromise: Promise<SqlJsStatic> | null = null;

async function getSqlJs() {
  sqlPromise ??= readFile(
    path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm"),
  ).then((wasmBinary) => {
    const wasmArrayBuffer = wasmBinary.buffer.slice(
      wasmBinary.byteOffset,
      wasmBinary.byteOffset + wasmBinary.byteLength,
    ) as ArrayBuffer;

    return initSqlJs({ wasmBinary: wasmArrayBuffer });
  });

  return sqlPromise;
}

function mapRows<T>(db: Database, sql: string): T[] {
  const result = db.exec(sql)[0];

  if (!result) {
    return [];
  }

  return result.values.map((valueRow) =>
    Object.fromEntries(
      result.columns.map((column, index) => [column, valueRow[index]]),
    ),
  ) as T[];
}

export async function GET() {
  const [SQL, dbFile] = await Promise.all([
    getSqlJs(),
    readFile(path.join(process.cwd(), "..", "papcorns.sqlite")),
  ]);

  const db = new SQL.Database(new Uint8Array(dbFile));

  try {
    const breakdown = mapRows<RevenueRow>(
      db,
      `
        WITH user_revenue AS (
          SELECT
            u.id AS user_id,
            u.country,
            u.attribution_source,
            COALESCE(SUM(CASE
              WHEN e.event_name IN ('subscription_started', 'subscription_renewed')
                AND e.amount_usd > 0
              THEN e.amount_usd
              ELSE 0
            END), 0) AS user_revenue
          FROM users u
          LEFT JOIN user_events e ON e.user_id = u.id
          GROUP BY u.id, u.country, u.attribution_source
        )
        SELECT
          country,
          attribution_source,
          COUNT(*) AS total_users,
          SUM(CASE WHEN user_revenue > 0 THEN 1 ELSE 0 END) AS paying_users,
          ROUND(SUM(user_revenue), 2) AS total_revenue,
          ROUND(
            SUM(user_revenue)
            / NULLIF(SUM(CASE WHEN user_revenue > 0 THEN 1 ELSE 0 END), 0),
            2
          ) AS arppu,
          ROUND(SUM(user_revenue) / COUNT(*), 2) AS avg_ltv_all_users,
          ROUND(
            100.0 * SUM(CASE WHEN user_revenue > 0 THEN 1 ELSE 0 END) / COUNT(*),
            2
          ) AS paying_user_rate_pct
        FROM user_revenue
        GROUP BY country, attribution_source
        ORDER BY country, attribution_source
      `,
    );

    const countryRows = mapRows<RevenueRow>(
      db,
      `
        WITH user_revenue AS (
          SELECT
            u.id AS user_id,
            u.country,
            'all' AS attribution_source,
            COALESCE(SUM(CASE
              WHEN e.event_name IN ('subscription_started', 'subscription_renewed')
                AND e.amount_usd > 0
              THEN e.amount_usd
              ELSE 0
            END), 0) AS user_revenue
          FROM users u
          LEFT JOIN user_events e ON e.user_id = u.id
          GROUP BY u.id, u.country
        )
        SELECT
          country,
          attribution_source,
          COUNT(*) AS total_users,
          SUM(CASE WHEN user_revenue > 0 THEN 1 ELSE 0 END) AS paying_users,
          ROUND(SUM(user_revenue), 2) AS total_revenue,
          ROUND(
            SUM(user_revenue)
            / NULLIF(SUM(CASE WHEN user_revenue > 0 THEN 1 ELSE 0 END), 0),
            2
          ) AS arppu,
          ROUND(SUM(user_revenue) / COUNT(*), 2) AS avg_ltv_all_users,
          ROUND(
            100.0 * SUM(CASE WHEN user_revenue > 0 THEN 1 ELSE 0 END) / COUNT(*),
            2
          ) AS paying_user_rate_pct
        FROM user_revenue
        GROUP BY country
        ORDER BY arppu DESC
      `,
    );

    return NextResponse.json({
      rows: countryRows,
      countrySourceRows: breakdown,
      sources: ["all", "instagram", "tiktok", "organic"],
    });
  } finally {
    db.close();
  }
}

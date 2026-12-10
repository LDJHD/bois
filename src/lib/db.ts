import mysql, { type Pool } from "mysql2/promise";

export type SqlParam = string | number | boolean | null | Date | Buffer;

const globalForDb = globalThis as unknown as {
  __boisFlammePool?: Pool;
};

export function getPool(): Pool {
  if (!globalForDb.__boisFlammePool) {
    globalForDb.__boisFlammePool = mysql.createPool({
      host: process.env.DB_HOST || "127.0.0.1",
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "bois_flamme",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      charset: "utf8mb4",
      dateStrings: true,
      timezone: "+00:00",
    });
  }
  return globalForDb.__boisFlammePool;
}

export async function dbQuery<T>(sql: string, params: SqlParam[] = []): Promise<T> {
  const [rows] = await getPool().query(sql, params);
  return rows as T;
}

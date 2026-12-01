// Clean Oracle E-Business Suite Database Connection Module (Node oracledb Thin Mode)
// Pure JavaScript Thin mode — zero Oracle Instant Client installation required.
import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

export interface OracleDbEnv {
  host: string;
  port: number;
  sid: string;
  user: string;
  password: string;
  connectString: string;
  timeoutMs: number;
}

export function getOracleDbEnv(): OracleDbEnv {
  const host = process.env.ORACLE_HOST || "";
  const port = Number(process.env.ORACLE_PORT || 1521);
  const sid = process.env.ORACLE_SID || "";
  const user = process.env.ORACLE_USER || process.env.ORACLE_DB_USER || "";
  const password = process.env.ORACLE_PASSWORD || process.env.ORACLE_DB_PASSWORD || "";
  const timeoutMs = Number(process.env.ORACLE_TIMEOUT_MS || 8000);

  const connectString =
    host && sid
      ? `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${host})(PORT=${port}))(CONNECT_DATA=(SID=${sid})))`
      : process.env.ORACLE_DB_CONNECT_STRING || "";

  return { host, port, sid, user, password, connectString, timeoutMs };
}

let poolPromise: Promise<oracledb.Pool> | null = null;

export async function getOraclePool(): Promise<oracledb.Pool> {
  if (poolPromise) return poolPromise;
  const env = getOracleDbEnv();
  if (!env.connectString || !env.user || !env.password) {
    throw new Error("Missing Oracle DB environment variables (ORACLE_HOST, ORACLE_PORT, ORACLE_SID, ORACLE_USER, ORACLE_PASSWORD).");
  }

  poolPromise = oracledb.createPool({
    user: env.user,
    password: env.password,
    connectString: env.connectString,
    poolMin: 0,
    poolMax: 4,
    poolIncrement: 1,
    connectTimeout: Math.max(2, Math.ceil(env.timeoutMs / 1000)),
  }).catch((err) => {
    poolPromise = null;
    throw err;
  });

  return poolPromise;
}

export async function queryOracle<T = Record<string, any>>(
  sql: string,
  binds: oracledb.BindParameters = []
): Promise<T[]> {
  const env = getOracleDbEnv();
  const pool = await getOraclePool();
  const conn = await pool.getConnection();
  conn.callTimeout = env.timeoutMs;
  try {
    const res = await conn.execute<T>(sql, binds, {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });
    return (res.rows as T[]) || [];
  } finally {
    await conn.close();
  }
}

export async function testOracleDual() {
  const env = getOracleDbEnv();
  const t0 = Date.now();
  try {
    const rows = await queryOracle<{ OK: number }>("SELECT 1 AS OK FROM DUAL");
    return {
      ok: true,
      thinMode: oracledb.thin,
      driverVersion: oracledb.versionString,
      result: rows[0] ?? { OK: 1 },
      latencyMs: Date.now() - t0,
      host: env.host,
      port: env.port,
      sid: env.sid,
      user: env.user,
    };
  } catch (err: any) {
    return {
      ok: false,
      thinMode: oracledb.thin,
      driverVersion: oracledb.versionString,
      result: null,
      latencyMs: Date.now() - t0,
      host: env.host,
      port: env.port,
      sid: env.sid,
      user: env.user,
      error: String(err?.message || err),
    };
  }
}

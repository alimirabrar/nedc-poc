// Standalone read-only Oracle EBS Thin-Mode connection test (SELECT 1 FROM DUAL)
import fs from "node:fs";
import path from "node:path";
import oracledb from "oracledb";

// Load .env manually so no extra dotenv dependency is required
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, "");
  }
}

const host = process.env.ORACLE_HOST || "192.168.10.10";
const port = Number(process.env.ORACLE_PORT || 1521);
const sid = process.env.ORACLE_SID || "vis";
const user = process.env.ORACLE_USER || "apps";
const password = process.env.ORACLE_PASSWORD || "";
const connectString = `(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=${host})(PORT=${port}))(CONNECT_DATA=(SID=${sid})))`;

console.log(`Testing Oracle Thin Mode (${oracledb.versionString}) -> ${user}@${host}:${port} (SID=${sid})...`);
const t0 = Date.now();
let conn;
try {
  conn = await oracledb.getConnection({ user, password, connectString, connectTimeout: 8 });
  const res = await conn.execute("SELECT 1 AS OK, SYS_CONTEXT('USERENV','DB_NAME') AS DB_NAME FROM DUAL", [], {
    outFormat: oracledb.OUT_FORMAT_OBJECT,
  });
  console.log("SUCCESS:", { thinMode: oracledb.thin, latencyMs: Date.now() - t0, rows: res.rows });
} catch (err) {
  console.error("CONNECTION ERROR:", err?.message || err);
  process.exitCode = 1;
} finally {
  if (conn) await conn.close().catch(() => {});
}

// Production-ready Oracle EBS HRMS Integration Layer (OIC / ISG / Local EBS DB bridge)
// Supports three modes controlled by ORACLE_MODE env var:
//   1. "mock"      (default) — In-memory Oracle EBS R12.2 simulation for zero-dependency demos
//   2. "oic_isg"   — Zero-Core-Modification REST/SOAP calls to Oracle Integration Cloud (OIC) & Integrated SOA Gateway (ISG)
//   3. "oracle_db" — Local VMware Oracle EBS database bridge (node-oracledb Thin mode)
import { getOracleDbEnv, testOracleDual } from "./oracle-db";

export type OracleMode = "mock" | "oic_isg" | "oracle_db";

export interface OracleConfig {
  mode: OracleMode;
  oicBaseUrl: string;
  isgBaseUrl: string;
  username: string;
  hasPassword: boolean;
  responsibility: string;
  dbConnectString: string;
  dbUser: string;
  timeoutMs: number;
}

export interface OracleHealthStatus {
  mode: OracleMode;
  ready: boolean;
  connected: boolean;
  latencyMs: number;
  target: string;
  message: string;
  adapters: {
    name: string;
    protocol: string;
    configured: boolean;
    endpoint: string;
  }[];
  checkedAt: string;
}

export function getOracleConfig(): OracleConfig {
  const rawMode = (process.env.ORACLE_MODE || "mock").toLowerCase();
  const mode: OracleMode =
    rawMode === "oic_isg" || rawMode === "oracle_db" ? rawMode : "mock";
  const db = getOracleDbEnv();

  return {
    mode,
    oicBaseUrl: (process.env.ORACLE_OIC_BASE_URL || "").replace(/\/+$/, ""),
    isgBaseUrl: (process.env.ORACLE_ISG_BASE_URL || "").replace(/\/+$/, ""),
    username: process.env.ORACLE_USERNAME || "SALIM.HARTHY",
    hasPassword: Boolean(db.password),
    responsibility: process.env.ORACLE_RESPONSIBILITY || "NEDC Employee Self-Service",
    dbConnectString: db.host && db.sid ? `${db.host}:${db.port}/${db.sid}` : db.connectString,
    dbUser: db.user,
    timeoutMs: db.timeoutMs,
  };
}

export async function callOicOrIsg<T = any>(params: {
  path: string;
  method?: "GET" | "POST" | "PATCH";
  body?: any;
  fndUser?: string;
  responsibility?: string;
  correlationId?: string;
  useIsg?: boolean;
}): Promise<{ ok: boolean; status: number; data?: T; error?: string; latencyMs: number }> {
  const cfg = getOracleConfig();
  const base = params.useIsg ? cfg.isgBaseUrl : cfg.oicBaseUrl;
  const t0 = Date.now();

  if (!base) {
    return {
      ok: false,
      status: 503,
      error: "ORACLE_OIC_BASE_URL / ORACLE_ISG_BASE_URL not configured",
      latencyMs: Date.now() - t0,
    };
  }

  const url = `${base}${params.path.startsWith("/") ? "" : "/"}${params.path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-FND-User": params.fndUser || cfg.username,
    "X-FND-Responsibility": params.responsibility || cfg.responsibility,
    "X-Data-Residency": "OM-MCT-1",
  };
  if (params.correlationId) headers["X-Correlation-ID"] = params.correlationId;

  const pwd = process.env.ORACLE_PASSWORD || "";
  if (cfg.username && pwd) {
    headers.Authorization = `Basic ${Buffer.from(`${cfg.username}:${pwd}`).toString("base64")}`;
  } else if (process.env.ORACLE_OAUTH_TOKEN) {
    headers.Authorization = `Bearer ${process.env.ORACLE_OAUTH_TOKEN}`;
  }

  try {
    const res = await fetch(url, {
      method: params.method || "GET",
      headers,
      body: params.body !== undefined ? JSON.stringify(params.body) : undefined,
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });
    const text = await res.text();
    let data: any;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }
    return { ok: res.ok, status: res.status, data, latencyMs: Date.now() - t0 };
  } catch (err: any) {
    return {
      ok: false,
      status: 502,
      error: String(err?.message || err),
      latencyMs: Date.now() - t0,
    };
  }
}

export async function checkOracleConnection(): Promise<OracleHealthStatus> {
  const cfg = getOracleConfig();
  const t0 = Date.now();
  const checkedAt = new Date().toISOString();

  const adapters = [
    {
      name: "Oracle EBS HRMS Core (ISG / SSHR / AME)",
      protocol: "REST (OIC -> ISG)",
      configured: Boolean(cfg.oicBaseUrl || cfg.isgBaseUrl),
      endpoint: cfg.oicBaseUrl || cfg.isgBaseUrl || "mock://ebs-isg-local",
    },
    {
      name: "Oracle Payroll Archive (PAY_ACTION_INFORMATION)",
      protocol: "SOAP / REST (ISG)",
      configured: Boolean(cfg.oicBaseUrl || cfg.isgBaseUrl),
      endpoint: `${cfg.oicBaseUrl || "mock://oic"}/ebs/payroll/payslip/latest`,
    },
    {
      name: "Oracle EBS Database (Thin Mode)",
      protocol: "Oracle Net (TCP 1521)",
      configured: Boolean(cfg.dbConnectString && cfg.dbUser),
      endpoint: cfg.dbConnectString,
    },
  ];

  if (cfg.mode === "mock") {
    return {
      mode: "mock",
      ready: true,
      connected: true,
      latencyMs: Math.max(1, Date.now() - t0),
      target: "Simulated Oracle EBS R12.2 (Integration-Ready)",
      message:
        "Running in deterministic Mock EBS mode. Set ORACLE_MODE=oic_isg or ORACLE_MODE=oracle_db in .env.local when your local Oracle EBS instance is ready.",
      adapters,
      checkedAt,
    };
  }

  if (cfg.mode === "oic_isg") {
    const base = cfg.oicBaseUrl || cfg.isgBaseUrl;
    if (!base) {
      return {
        mode: "oic_isg",
        ready: false,
        connected: false,
        latencyMs: Date.now() - t0,
        target: "Unconfigured OIC/ISG",
        message: "ORACLE_MODE=oic_isg is set, but ORACLE_OIC_BASE_URL / ORACLE_ISG_BASE_URL is missing.",
        adapters,
        checkedAt,
      };
    }
    const probe = await callOicOrIsg({ path: "/health", method: "GET" });
    return {
      mode: "oic_isg",
      ready: true,
      connected: probe.ok,
      latencyMs: probe.latencyMs,
      target: base,
      message: probe.ok
        ? `Connected to Oracle OIC/ISG at ${base} (HTTP ${probe.status})`
        : `OIC/ISG unreachable (${probe.error || `HTTP ${probe.status}`}) — deterministic fallback remains active.`,
      adapters,
      checkedAt,
    };
  }

  // mode === "oracle_db": run SELECT 1 FROM DUAL via node-oracledb Thin mode
  const dbCheck = await testOracleDual();
  return {
    mode: "oracle_db",
    ready: true,
    connected: dbCheck.ok,
    latencyMs: dbCheck.latencyMs,
    target: `${dbCheck.user}@${dbCheck.host}:${dbCheck.port}/${dbCheck.sid}`,
    message: dbCheck.ok
      ? `Connected to Oracle EBS DB (Thin Mode ${dbCheck.driverVersion}) — SELECT 1 FROM DUAL returned OK=${dbCheck.result?.OK}`
      : `Oracle EBS DB connection failed: ${dbCheck.error}`,
    adapters,
    checkedAt,
  };
}

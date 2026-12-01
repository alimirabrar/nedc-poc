import { NextResponse } from "next/server";
import { checkOracleConnection, getOracleConfig } from "@/lib/oracle-connector";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const status = await checkOracleConnection();
  const cfg = getOracleConfig();
  return NextResponse.json(
    {
      ...status,
      config: {
        mode: cfg.mode,
        oicConfigured: Boolean(cfg.oicBaseUrl),
        isgConfigured: Boolean(cfg.isgBaseUrl),
        dbConnectString: cfg.dbConnectString,
        responsibility: cfg.responsibility,
        timeoutMs: cfg.timeoutMs,
      },
    },
    { status: 200 }
  );
}

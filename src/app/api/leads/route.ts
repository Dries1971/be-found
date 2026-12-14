import { NextResponse } from "next/server";
import getDb from "@/lib/db";
import { sendLeadNotification } from "@/lib/email";
import { leadSchema, scoreLead } from "@/lib/leads";

// In-memory rate limit per IP: 5 submissions per hour
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 3600_000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count++;
  return false;
}

let schemaReady: Promise<void> | null = null;

/**
 * Create the leads table on first use. The schema is also in src/lib/db/migrate.ts;
 * this guard makes a fresh deploy work without a manual migration step.
 */
function ensureLeadsTable(): Promise<void> {
  if (!schemaReady) {
    const sql = getDb();
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS leads (
          id SERIAL PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          phone TEXT,
          company TEXT NOT NULL,
          shop_url TEXT,
          project TEXT NOT NULL,
          platform TEXT NOT NULL,
          budget TEXT NOT NULL,
          timing TEXT NOT NULL,
          message TEXT,
          locale TEXT NOT NULL DEFAULT 'en',
          source_path TEXT,
          score TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'new',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS idx_leads_status ON leads (status)`;
    })().catch((err) => {
      schemaReady = null;
      throw err;
    });
  }
  return schemaReady;
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
    }

    const result = leadSchema.safeParse(await request.json());
    if (!result.success) {
      return NextResponse.json({ error: "Invalid form data", details: result.error.flatten() }, { status: 400 });
    }
    const lead = result.data;

    // Honeypot or a submission faster than 3 seconds: accept silently, store nothing
    const startedAt = Number(request.headers.get("x-form-started"));
    if (lead.website || (startedAt && Date.now() - startedAt < 3000)) {
      return NextResponse.json({ success: true });
    }

    const score = scoreLead(lead);

    await ensureLeadsTable();
    const sql = getDb();
    await sql`
      INSERT INTO leads (name, email, phone, company, shop_url, project, platform, budget, timing, message, locale, source_path, score)
      VALUES (${lead.name}, ${lead.email}, ${lead.phone}, ${lead.company}, ${lead.shopUrl}, ${lead.project},
              ${lead.platform}, ${lead.budget}, ${lead.timing}, ${lead.message}, ${lead.locale}, ${lead.sourcePath}, ${score})
    `;

    // The lead is stored; a failing mail must not fail the request
    sendLeadNotification({ ...lead, score }).catch((err) =>
      console.error("Failed to send lead notification email:", err),
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Lead form error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

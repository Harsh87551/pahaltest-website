import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";

const FALLBACK_BRANCHES = ["Hauz Khas", "Nirman/Preet Vihar", "Gurgaon", "Lucknow"];

export async function GET() {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT ID, branchname FROM branches WHERE status = 1 AND (hide = 0 OR hide IS NULL) ORDER BY ID ASC"
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ branches: FALLBACK_BRANCHES, source: "fallback" });
    }

    const branches = rows.map((r) => r.branchname).filter(Boolean);
    return NextResponse.json({ branches, source: "mysql" });
  } catch (err) {
    console.error("GET /api/branches error:", err.message);
    return NextResponse.json({ branches: FALLBACK_BRANCHES, source: "fallback" });
  }
}

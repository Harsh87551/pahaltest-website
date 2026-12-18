import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";

export async function GET() {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, title, pdf, year, course, price, is_paid, created_at
       FROM past_papers
       WHERE status = 1
         AND (hide = 0 OR hide IS NULL)
       ORDER BY year DESC, id DESC`
    );

    const pastPapers = (rows || []).map((r) => ({
      id: String(r.id),
      title: r.title || "Past Paper",
      pdf: r.pdf || "",
      year: r.year ? Number(r.year) : null,
      course: r.course || "",
      price: Number(r.price || 0),
      isPaid: Boolean(r.is_paid) || Number(r.price || 0) > 0,
    }));

    return NextResponse.json({ pastPapers, source: "mysql" });
  } catch (err) {
    console.error("GET /api/past-papers error:", err.message);
    return NextResponse.json({ pastPapers: [], source: "fallback" });
  }
}

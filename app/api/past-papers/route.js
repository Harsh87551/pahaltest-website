import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";
import {
  classifyPaperKind,
  isDraftOrFiller,
  standardizeProgrammeTitle,
} from "../../lib/catalogueFilters";

export async function GET() {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, title, pdf, year, course, created_at
       FROM past_papers
       WHERE status = 1
         AND (hide = 0 OR hide IS NULL)
       ORDER BY year DESC, id DESC`
    );

    const pastPapers = (rows || [])
      .filter((r) => !isDraftOrFiller(r.title, r.course))
      .map((r) => {
        const title = standardizeProgrammeTitle(r.title || "Past Paper");
        return {
          id: String(r.id),
          title,
          pdf: r.pdf || "",
          year: r.year ? Number(r.year) : null,
          course: standardizeProgrammeTitle(r.course || ""),
          paperKind: classifyPaperKind(title),
        };
      });

    return NextResponse.json({ pastPapers, source: "mysql" });
  } catch (err) {
    console.error("GET /api/past-papers error:", err.message);
    return NextResponse.json({ pastPapers: [], source: "fallback" });
  }
}

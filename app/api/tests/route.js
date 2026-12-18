import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";
import { TESTS_DATA } from "../../data/lmsData";
import { isDraftOrFiller, standardizeProgrammeTitle } from "../../lib/catalogueFilters";

export async function GET() {
  try {
    const pool = getPool();
    const [courseTestRows] = await pool.query(
      `SELECT ct.id, ct.course_id, ct.course_name, ct.test_name, ct.duration_minutes, ct.total_questions
       FROM lms_course_tests ct
       LEFT JOIN course c ON ct.course_id = c.ID
       LEFT JOIN batches b ON ct.batch_id = b.ID
       WHERE ct.status IN ('Published', 'Active')
         AND (ct.is_hidden = 0 OR ct.is_hidden IS NULL)
         AND ct.hidden_at IS NULL
         AND (ct.course_id IS NULL OR (c.status = 1 AND (c.is_hidden = 0 OR c.is_hidden IS NULL)))
         AND (ct.batch_id IS NULL OR (b.status = 1 AND (b.is_hidden = 0 OR b.is_hidden IS NULL) AND (b.is_archive = 0 OR b.is_archive IS NULL)))
       ORDER BY ct.id DESC`
    );

    const tests = (courseTestRows || [])
      .filter((r) => !isDraftOrFiller(r.test_name, r.course_name))
      .map((r) => {
        const courseLabel = standardizeProgrammeTitle(r.course_name || "Course Test");
        return {
          id: `ct-${r.id}`,
          title: standardizeProgrammeTitle(r.test_name),
          course: courseLabel,
          courseName: courseLabel,
          testsCount: 1,
          questionsCount: r.total_questions || 30,
          duration: `${r.duration_minutes || 60} mins`,
          difficulty: "Exam Level",
          fee: "Included in Test Series",
          accessPeriod: "6 months access",
          feedbackDetails: "Instant score + detailed solution key",
          description: `Course test series for ${courseLabel}.`,
        };
      });

    return NextResponse.json({ tests, source: "mysql" });
  } catch (err) {
    console.error("GET /api/tests error:", err.message);
    return NextResponse.json({ tests: TESTS_DATA, source: "fallback" });
  }
}

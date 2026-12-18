import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";
import { TESTS_DATA } from "../../data/lmsData";

export async function GET() {
  try {
    const pool = getPool();
    const [courseTestRows] = await pool.query(
      `SELECT ct.id, ct.course_id, ct.course_name, ct.batch_name, ct.test_name,
              ct.duration_minutes, ct.total_questions, ct.total_marks, ct.is_paid, ct.price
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

    const tests = (courseTestRows || []).map((r) => ({
      id: `ct-${r.id}`,
      rawId: Number(r.id),
      title: r.test_name,
      course: r.course_name || "Course Test",
      courseName: r.course_name || "",
      batchName: r.batch_name || "",
      testsCount: 1,
      questionsCount: r.total_questions || 30,
      totalMarks: Number(r.total_marks || 0),
      duration: `${r.duration_minutes || 60} mins`,
      difficulty: "Exam Level",
      isPaid: Boolean(r.is_paid) || Number(r.price || 0) > 0,
      price: Number(r.price || 0),
      description: `Course test series for ${r.course_name || "enrolled students"}.`,
    }));

    return NextResponse.json({ tests, source: "mysql" });
  } catch (err) {
    console.error("GET /api/tests error:", err.message);
    return NextResponse.json({ tests: TESTS_DATA, source: "fallback" });
  }
}

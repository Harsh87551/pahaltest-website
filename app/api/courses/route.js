import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";
import { BATCHES_DATA, COURSES_DATA } from "../../data/lmsData";
import {
  deduplicateByKey,
  isDraftOrFiller,
  standardizeProgrammeTitle,
} from "../../lib/catalogueFilters";

const ICONS = ["atom", "heart-pulse", "landmark", "briefcase", "graduation-cap", "book-open-check"];

export async function GET() {
  try {
    const pool = getPool();
    const [categoryRows] = await pool.query(
      "SELECT id, icon, category_name, sortorder FROM course_category WHERE status = 1 AND (hide = 0 OR hide IS NULL) ORDER BY sortorder ASC, id DESC"
    );
    const [courseRows] = await pool.query(
      "SELECT ID, coursename, category, course_categoryid, tagline, fees, description FROM course_new WHERE status = 1 AND (is_hidden = 0 OR is_hidden IS NULL) ORDER BY sortorder ASC, ID DESC"
    );
    const [batchRows] = await pool.query(
      "SELECT ID, batchname, course, start_date, end_date, faculty, center_name, fees, batch_time, batch_type FROM batches WHERE status = 1 AND (is_hidden = 0 OR is_hidden IS NULL) AND (is_archive = 0 OR is_archive IS NULL) ORDER BY sortorder ASC, ID DESC"
    );

    if (!courseRows || courseRows.length === 0) {
      return NextResponse.json({ courses: COURSES_DATA, batches: BATCHES_DATA, source: "fallback" });
    }

    const courseNameById = new Map();
    const mappedCourses = courseRows
      .filter((row) => !isDraftOrFiller(row.coursename, row.tagline, row.description))
      .map((row, idx) => {
        const title = standardizeProgrammeTitle(row.coursename || `Course ${row.ID}`);
        courseNameById.set(String(row.ID), title);
        const cleanDesc = (row.description || row.tagline || "Structured exam preparation program.")
          .replace(/\r?\n+/g, " ")
          .trim();
        const shortDesc = cleanDesc.length > 155 ? cleanDesc.slice(0, 152) + "..." : cleanDesc;
        const matchingBatches = batchRows.filter((b) => String(b.course) === String(row.ID));

        return {
          id: String(row.ID),
          category: row.category || row.tagline || "Design",
          courseCategoryId: row.course_categoryid ? String(row.course_categoryid) : "",
          stage: row.category || row.tagline || "Course Wing",
          title,
          subtitle: row.fees ? `Course Fee: ₹${Number(row.fees).toLocaleString("en-IN")}` : "Structured Track",
          description: shortDesc,
          batchesCount: matchingBatches.length,
          duration: "6–12 Months",
          students: "1,200+",
          icon: ICONS[idx % ICONS.length],
          highlights: [
            "Live + Recorded Concept Lectures",
            "Curated Study Material & Practice Sheets",
            "All-India CBT Mock Test Series",
          ],
        };
      });

    const courses = deduplicateByKey(mappedCourses, (c) => c.title.toLowerCase());

    const today = new Date().toISOString().slice(0, 10);
    const batches = batchRows.map((b) => {
      let status = "Ongoing";
      if (b.start_date && b.start_date > today) status = "Upcoming";
      else if (b.end_date && b.end_date < today) status = "Completed";

      return {
        id: String(b.ID),
        name: b.batchname || `Batch ${b.ID}`,
        course: courseNameById.get(String(b.course)) || String(b.course),
        startDate: b.start_date || "Rolling Admission",
        duration: b.batch_type || "Live Batch",
        status,
        faculty: b.faculty || "Senior Academy Faculty",
        schedule: b.batch_time || b.center_name || "Flexible Schedule",
        price: b.fees ? `₹${Number(b.fees).toLocaleString("en-IN")}` : "Contact Center",
      };
    });

    const categories = deduplicateByKey(
      (categoryRows || [])
        .filter((cat) => !isDraftOrFiller(cat.category_name))
        .map((cat) => ({
          id: String(cat.id),
          name: standardizeProgrammeTitle(cat.category_name),
          icon: cat.icon || "",
          sortorder: cat.sortorder ?? 50,
        })),
      (cat) => cat.name.toLowerCase()
    );

    return NextResponse.json({ categories, courses, batches, source: "mysql" });
  } catch (err) {
    console.error("GET /api/courses error:", err.message);
    return NextResponse.json({ courses: COURSES_DATA, batches: BATCHES_DATA, source: "fallback" });
  }
}

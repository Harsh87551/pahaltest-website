import { NextResponse } from "next/server";
import { getPool } from "../../lib/db";
import { MATERIALS_DATA } from "../../data/lmsData";
import { isDraftOrFiller, standardizeProgrammeTitle } from "../../lib/catalogueFilters";

export async function GET() {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT m.id, m.title, m.course_id, m.batch_id, m.batch_name, m.category,
              m.file_url, m.file_type, m.description, m.price, m.created_at,
              b.batchname AS joined_batch_name,
              c.coursename AS joined_course_name
       FROM lms_materials m
       LEFT JOIN batches b ON m.batch_id = b.ID
       LEFT JOIN course c ON COALESCE(m.course_id, b.course) = c.ID
       WHERE (m.status = 'Published' OR m.status IS NULL)
         AND (m.is_downloadable = 1 OR m.is_downloadable IS NULL)
       ORDER BY m.id DESC
       LIMIT 50`
    );

    const materials = (rows || [])
      .filter((r) => !isDraftOrFiller(r.title, r.description, r.batch_name))
      .map((r) => {
        const cat = r.category || "PDF Notes";
        let icon = "file-text";
        if (cat.toLowerCase().includes("video")) icon = "video";
        else if (cat.toLowerCase().includes("download") || cat.toLowerCase().includes("dpp")) icon = "download";
        else if (cat.toLowerCase().includes("subject") || cat.toLowerCase().includes("book")) icon = "book-open";

        const batchName = r.batch_name || r.joined_batch_name || "All Batches";
        const courseName = standardizeProgrammeTitle(r.joined_course_name || "");

        return {
          id: String(r.id),
          type: cat,
          icon,
          title: standardizeProgrammeTitle(r.title || "Study Resource"),
          subject: batchName,
          batchId: r.batch_id ? String(r.batch_id) : "",
          batchName,
          courseName,
          meta: r.file_type ? `${r.file_type.toUpperCase()} Resource` : "Digital Resource",
          description: r.description || "Curated study material and practice resource.",
          fileUrl: r.file_url || "",
          price: Number(r.price || 0),
          topics: [batchName, cat, "Exam Practice"],
        };
      });

    return NextResponse.json({ materials, source: "mysql" });
  } catch (err) {
    console.error("GET /api/materials error:", err.message);
    return NextResponse.json({ materials: MATERIALS_DATA, source: "fallback" });
  }
}

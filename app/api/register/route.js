import { NextResponse } from "next/server";
import crypto from "crypto";
import { getPool } from "../../lib/db";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, mobile, email, address, center, course, test, password, mode } = body || {};

    if (!name || !mobile || !email || !course) {
      return NextResponse.json(
        { success: false, error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const pool = getPool();
    const now = new Date();
    const registerDate = now.toISOString().slice(0, 10);
    const createdOn = now.toLocaleString("en-IN");
    const studentId = `${now.getFullYear().toString().slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${Math.floor(100000 + Math.random() * 900000)}`;
    const sessionId = crypto.randomBytes(10).toString("hex");
    const passwordHash = password
      ? crypto.createHash("sha256").update(String(password)).digest("hex")
      : null;

    // Generate next sequential attendance_id (e.g. PD6000604)
    const [attRows] = await pool.query(
      "SELECT MAX(CAST(SUBSTRING(attendance_id, 3) AS UNSIGNED)) AS max_att FROM students WHERE attendance_id LIKE 'PD%'"
    );
    const nextAttNum = (Number(attRows?.[0]?.max_att) || 6000000) + 1;
    const attendanceId = `PD${nextAttNum}`;

    const [result] = await pool.query(
      `INSERT INTO students
        (status, adminid, name, email, contact, branchid, address1, course, testslot, admission_type, studenttype, source, sessionid, student_id, attendance_id, register_date, createdon, password, is_hidden)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        1,
        "1",
        name,
        email,
        mobile,
        center || "Online",
        address || "",
        course,
        test || "",
        mode || "offline",
        "new",
        "website",
        sessionId,
        studentId,
        attendanceId,
        registerDate,
        createdOn,
        passwordHash,
      ]
    );

    return NextResponse.json({
      success: true,
      id: result.insertId,
      studentId,
      attendanceId,
      message: "Registration submitted successfully!",
    });
  } catch (err) {
    console.error("POST /api/register error:", err.message);
    return NextResponse.json(
      { success: false, error: "Could not save registration. Please check DB connection." },
      { status: 500 }
    );
  }
}

import crypto from "crypto";
import { NextResponse } from "next/server";
import { getPool } from "../../../lib/db";

function parseNumericId(val) {
  if (typeof val === "number") return val;
  const cleaned = String(val || "").replace(/^ct-/, "");
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const itemType =
      body?.itemType === "test"
        ? "test"
        : body?.itemType === "paper"
        ? "paper"
        : "material";
    const rawId = parseNumericId(
      itemType === "test"
        ? body?.testId ?? body?.itemId
        : itemType === "paper"
        ? body?.paperId ?? body?.itemId
        : body?.materialId ?? body?.itemId
    );
    const orderId = String(body?.razorpay_order_id || "").trim();
    const paymentId = String(body?.razorpay_payment_id || "").trim();
    const signature = String(body?.razorpay_signature || "").trim();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const mobile = String(body?.mobile || "").trim();

    if (!rawId || !orderId || !paymentId || !signature) {
      return NextResponse.json(
        { success: false, error: "Incomplete payment verification details." },
        { status: 400 }
      );
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET || "p9bg0C26nlUTmAyTb45sav3D";
    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const isValid =
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf);

    const pool = getPool();
    const table =
      itemType === "test"
        ? "lms_test_purchases"
        : itemType === "paper"
        ? "lms_paper_purchases"
        : "lms_material_purchases";

    if (!isValid) {
      await pool.query(
        `UPDATE ${table}
         SET razorpay_payment_id = ?, razorpay_signature = ?, status = 'failed'
         WHERE razorpay_order_id = ?`,
        [paymentId, signature, orderId]
      );
      return NextResponse.json(
        { success: false, error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    const [updateRes] = await pool.query(
      `UPDATE ${table}
       SET razorpay_payment_id = ?,
           razorpay_signature = ?,
           student_name = COALESCE(NULLIF(?, ''), student_name),
           student_email = COALESCE(NULLIF(?, ''), student_email),
           student_mobile = COALESCE(NULLIF(?, ''), student_mobile),
           status = 'paid'
       WHERE razorpay_order_id = ?`,
      [paymentId, signature, name, email, mobile, orderId]
    );

    if (!updateRes || updateRes.affectedRows === 0) {
      if (itemType === "test") {
        const [[testRow]] = await pool.query(
          "SELECT test_name, course_name, price FROM lms_course_tests WHERE id = ? LIMIT 1",
          [rawId]
        );
        await pool.query(
          `INSERT INTO lms_test_purchases
            (test_id, test_name, course_name, student_name, student_email, student_mobile, amount, currency, razorpay_order_id, razorpay_payment_id, razorpay_signature, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, 'paid')`,
          [
            rawId,
            testRow?.test_name || "Test Series",
            testRow?.course_name || "",
            name,
            email,
            mobile,
            Number(testRow?.price || 0),
            orderId,
            paymentId,
            signature,
          ]
        );
      } else if (itemType === "paper") {
        const [[paperRow]] = await pool.query(
          "SELECT title, course, price FROM past_papers WHERE id = ? LIMIT 1",
          [rawId]
        );
        await pool.query(
          `INSERT INTO lms_paper_purchases
            (paper_id, paper_title, course_name, student_name, student_email, student_mobile, amount, currency, razorpay_order_id, razorpay_payment_id, razorpay_signature, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, 'paid')`,
          [
            rawId,
            paperRow?.title || "Past Paper",
            paperRow?.course || "",
            name,
            email,
            mobile,
            Number(paperRow?.price || 0),
            orderId,
            paymentId,
            signature,
          ]
        );
      } else {
        const [[matRow]] = await pool.query(
          "SELECT title, price FROM lms_materials WHERE id = ? LIMIT 1",
          [rawId]
        );
        await pool.query(
          `INSERT INTO lms_material_purchases
            (material_id, material_title, student_name, student_email, student_mobile, amount, currency, razorpay_order_id, razorpay_payment_id, razorpay_signature, status)
           VALUES (?, ?, ?, ?, ?, ?, 'INR', ?, ?, ?, 'paid')`,
          [
            rawId,
            matRow?.title || "Study Material",
            name,
            email,
            mobile,
            Number(matRow?.price || 0),
            orderId,
            paymentId,
            signature,
          ]
        );
      }
    }

    return NextResponse.json({
      success: true,
      itemType,
      itemId: String(rawId),
      materialId: String(rawId),
      paymentId,
      orderId,
    });
  } catch (err) {
    console.error("POST /api/razorpay/verify-payment error:", err.message);
    return NextResponse.json(
      { success: false, error: "Payment verification failed." },
      { status: 500 }
    );
  }
}

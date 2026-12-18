import { NextResponse } from "next/server";
import { getPool } from "../../../lib/db";

const CREATE_MATERIAL_PURCHASES_SQL = `
  CREATE TABLE IF NOT EXISTS lms_material_purchases (
    id INT NOT NULL AUTO_INCREMENT,
    material_id INT NOT NULL,
    material_title VARCHAR(255) DEFAULT NULL,
    student_name VARCHAR(150) DEFAULT NULL,
    student_email VARCHAR(150) DEFAULT NULL,
    student_mobile VARCHAR(30) DEFAULT NULL,
    amount DECIMAL(10, 2) NOT NULL DEFAULT '0.00',
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    razorpay_order_id VARCHAR(100) NOT NULL,
    razorpay_payment_id VARCHAR(100) DEFAULT NULL,
    razorpay_signature VARCHAR(255) DEFAULT NULL,
    status ENUM('created', 'paid', 'failed') NOT NULL DEFAULT 'created',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_mat_purchase_order (razorpay_order_id),
    KEY idx_mat_purchase_mat (material_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

const CREATE_TEST_PURCHASES_SQL = `
  CREATE TABLE IF NOT EXISTS lms_test_purchases (
    id INT NOT NULL AUTO_INCREMENT,
    test_id INT NOT NULL,
    test_name VARCHAR(255) DEFAULT NULL,
    course_name VARCHAR(150) DEFAULT NULL,
    student_name VARCHAR(150) DEFAULT NULL,
    student_email VARCHAR(150) DEFAULT NULL,
    student_mobile VARCHAR(30) DEFAULT NULL,
    amount DECIMAL(10, 2) NOT NULL DEFAULT '0.00',
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    razorpay_order_id VARCHAR(100) NOT NULL,
    razorpay_payment_id VARCHAR(100) DEFAULT NULL,
    razorpay_signature VARCHAR(255) DEFAULT NULL,
    status ENUM('created', 'paid', 'failed') NOT NULL DEFAULT 'created',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_test_purchase_order (razorpay_order_id),
    KEY idx_test_purchase_test (test_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

const CREATE_PAPER_PURCHASES_SQL = `
  CREATE TABLE IF NOT EXISTS lms_paper_purchases (
    id INT NOT NULL AUTO_INCREMENT,
    paper_id INT NOT NULL,
    paper_title VARCHAR(255) DEFAULT NULL,
    course_name VARCHAR(150) DEFAULT NULL,
    student_name VARCHAR(150) DEFAULT NULL,
    student_email VARCHAR(150) DEFAULT NULL,
    student_mobile VARCHAR(30) DEFAULT NULL,
    amount DECIMAL(10, 2) NOT NULL DEFAULT '0.00',
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    razorpay_order_id VARCHAR(100) NOT NULL,
    razorpay_payment_id VARCHAR(100) DEFAULT NULL,
    razorpay_signature VARCHAR(255) DEFAULT NULL,
    status ENUM('created', 'paid', 'failed') NOT NULL DEFAULT 'created',
    created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_paper_purchase_order (razorpay_order_id),
    KEY idx_paper_purchase_paper (paper_id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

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
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const mobile = String(body?.mobile || "").trim();

    if (!rawId || !name || !email || !mobile) {
      return NextResponse.json(
        { success: false, error: "Item, name, email, and mobile are required." },
        { status: 400 }
      );
    }

    const pool = getPool();
    let itemTitle = "";
    let courseName = "";
    let price = 0;

    if (itemType === "test") {
      await pool.query(CREATE_TEST_PURCHASES_SQL);
      const [[testRow]] = await pool.query(
        "SELECT id, test_name, course_name, price FROM lms_course_tests WHERE id = ? LIMIT 1",
        [rawId]
      );
      if (!testRow) {
        return NextResponse.json(
          { success: false, error: "Test series not found." },
          { status: 404 }
        );
      }
      itemTitle = testRow.test_name || "Test Series";
      courseName = testRow.course_name || "";
      price = Number(testRow.price || 0);
    } else if (itemType === "paper") {
      await pool.query(CREATE_PAPER_PURCHASES_SQL);
      const [[paperRow]] = await pool.query(
        "SELECT id, title, course, price FROM past_papers WHERE id = ? LIMIT 1",
        [rawId]
      );
      if (!paperRow) {
        return NextResponse.json(
          { success: false, error: "Past paper not found." },
          { status: 404 }
        );
      }
      itemTitle = paperRow.title || "Past Paper";
      courseName = paperRow.course || "";
      price = Number(paperRow.price || 0);
    } else {
      await pool.query(CREATE_MATERIAL_PURCHASES_SQL);
      const [[matRow]] = await pool.query(
        "SELECT id, title, price FROM lms_materials WHERE id = ? LIMIT 1",
        [rawId]
      );
      if (!matRow) {
        return NextResponse.json(
          { success: false, error: "Study material not found." },
          { status: 404 }
        );
      }
      itemTitle = matRow.title || "Study Material";
      price = Number(matRow.price || 0);
    }

    if (price <= 0) {
      return NextResponse.json(
        { success: false, error: "This item is already free." },
        { status: 400 }
      );
    }

    const keyId = process.env.RAZORPAY_KEY_ID || "rzp_live_Rpv25lWsNaJ3GU";
    const keySecret = process.env.RAZORPAY_KEY_SECRET || "p9bg0C26nlUTmAyTb45sav3D";

    const amountPaise = Math.round(price * 100);
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: `${itemType}_${rawId}_${Date.now()}`,
        notes: {
          item_type: itemType,
          item_id: String(rawId),
          item_title: itemTitle,
          student_name: name,
          student_email: email,
          student_mobile: mobile,
        },
      }),
    });

    const orderData = await rzpRes.json();
    if (!rzpRes.ok || !orderData?.id) {
      console.error("Razorpay order creation failed:", orderData);
      return NextResponse.json(
        {
          success: false,
          error: orderData?.error?.description || "Failed to create Razorpay order.",
        },
        { status: 502 }
      );
    }

    if (itemType === "test") {
      await pool.query(
        `INSERT INTO lms_test_purchases
          (test_id, test_name, course_name, student_name, student_email, student_mobile, amount, currency, razorpay_order_id, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'created')`,
        [rawId, itemTitle, courseName, name, email, mobile, price, "INR", orderData.id]
      );
    } else if (itemType === "paper") {
      await pool.query(
        `INSERT INTO lms_paper_purchases
          (paper_id, paper_title, course_name, student_name, student_email, student_mobile, amount, currency, razorpay_order_id, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'created')`,
        [rawId, itemTitle, courseName, name, email, mobile, price, "INR", orderData.id]
      );
    } else {
      await pool.query(
        `INSERT INTO lms_material_purchases
          (material_id, material_title, student_name, student_email, student_mobile, amount, currency, razorpay_order_id, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'created')`,
        [rawId, itemTitle, name, email, mobile, price, "INR", orderData.id]
      );
    }

    return NextResponse.json({
      success: true,
      orderId: orderData.id,
      amount: amountPaise,
      currency: "INR",
      keyId,
      itemTitle,
      materialTitle: itemTitle,
    });
  } catch (err) {
    console.error("POST /api/razorpay/create-order error:", err.message);
    return NextResponse.json(
      { success: false, error: "Could not initiate payment." },
      { status: 500 }
    );
  }
}

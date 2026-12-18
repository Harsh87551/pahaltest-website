"use client";

import { useState } from "react";
import {
  Lock,
  UserRound,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  X,
  ShieldCheck,
} from "lucide-react";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve(false);
      return;
    }
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function MaterialPaymentModal({
  material,
  test,
  paper,
  itemType,
  onUnlocked,
  onContinueAction,
  onClose,
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [paidInfo, setPaidInfo] = useState(null);

  const activeItem = paper || test || material;
  const resolvedType =
    itemType || (paper ? "paper" : test ? "test" : "material");
  if (!activeItem) return null;

  const price = Number(activeItem.price || 0);
  const isTest = resolvedType === "test";
  const isPaper = resolvedType === "paper";

  const handlePay = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !mobile.trim()) {
      setErrorMsg("Please fill in your name, email, and mobile number.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setErrorMsg(
          "Could not load Razorpay checkout. Please check your internet connection."
        );
        setLoading(false);
        return;
      }

      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemType: resolvedType,
          itemId: activeItem.rawId ?? activeItem.id,
          materialId: !isTest && !isPaper ? activeItem.id : undefined,
          testId: isTest ? activeItem.rawId ?? activeItem.id : undefined,
          paperId: isPaper ? activeItem.id : undefined,
          name: name.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
        }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success) {
        setErrorMsg(orderData.error || "Failed to initiate payment.");
        setLoading(false);
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Pahal Test by Pahal Design",
        description:
          orderData.itemTitle || orderData.materialTitle || activeItem.title,
        order_id: orderData.orderId,
        prefill: {
          name: name.trim(),
          email: email.trim(),
          contact: mobile.trim(),
        },
        theme: {
          color: "#ff702c",
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                itemType: resolvedType,
                itemId: activeItem.rawId ?? activeItem.id,
                materialId: !isTest && !isPaper ? activeItem.id : undefined,
                testId: isTest ? activeItem.rawId ?? activeItem.id : undefined,
                paperId: isPaper ? activeItem.id : undefined,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                name: name.trim(),
                email: email.trim(),
                mobile: mobile.trim(),
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.success) {
              setErrorMsg(
                verifyData.error ||
                  "Payment verification failed. Please contact support."
              );
            } else {
              setPaidInfo(verifyData);
              onUnlocked?.(String(activeItem.id));
            }
          } catch {
            setErrorMsg("Network error while verifying payment.");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        setErrorMsg(
          resp?.error?.description || "Payment failed. Please try again."
        );
        setLoading(false);
      });
      rzp.open();
    } catch {
      setErrorMsg("Something went wrong while starting payment.");
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#17130f]/50 p-3 sm:p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative my-4 w-full max-w-md overflow-hidden rounded-[20px] border-[1.6px] border-[#191a1c] bg-white shadow-[0_6px_0_-2px_#282119,0_24px_70px_-15px_rgba(25,26,28,0.28)]"
      >
        <div
          className="relative overflow-hidden border-b border-[#dededb] bg-[#fcf9f1] px-5 py-4 sm:px-6"
          style={{
            backgroundImage:
              "linear-gradient(#dcd4c455 1px, transparent 1px), linear-gradient(90deg, #dcd4c455 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="close absolute right-4 top-4 z-20 text-[#191a1c] hover:bg-[#ebe6db]"
          >
            <X size={20} />
          </button>

          <div className="relative flex items-center gap-3.5 pr-10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#191a1c] bg-[#ff702c] text-white shadow-[0_3px_0_#191a1c]">
              <Lock size={20} />
            </div>
            <div>
              <span
                className="chip orange"
                style={{ fontSize: "0.7rem", padding: "3px 9px" }}
              >
                {isTest
                  ? "UNLOCK TEST SERIES"
                  : isPaper
                  ? "UNLOCK PAST PAPER"
                  : "UNLOCK STUDY MATERIAL"}
              </span>
              <h2 className="mt-1 text-lg font-bold text-[#191a1c] leading-snug">
                {activeItem.title}
              </h2>
            </div>
          </div>
        </div>

        {paidInfo ? (
          <div className="p-6 sm:p-7 text-center bg-white">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#e0f6e8] text-[#126040]">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="text-xl font-bold text-[#191a1c]">
              Payment Successful!
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#56595e]">
              Payment ID:{" "}
              <strong className="text-[#af3905]">{paidInfo.paymentId}</strong>
              <br />
              Your{" "}
              {isTest
                ? "test series"
                : isPaper
                ? "past paper"
                : "study material"}{" "}
              is now unlocked.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              {isTest && onContinueAction ? (
                <button
                  type="button"
                  className="btn hot w-full"
                  onClick={() => {
                    onClose();
                    onContinueAction(activeItem);
                  }}
                >
                  Enroll Now →
                </button>
              ) : isPaper && activeItem.pdf ? (
                <a
                  href={activeItem.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn hot w-full"
                  onClick={onClose}
                >
                  Open PDF Now →
                </a>
              ) : (
                !isTest &&
                !isPaper &&
                activeItem.fileUrl && (
                  <a
                    href={activeItem.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn hot w-full"
                    onClick={onClose}
                  >
                    Open Resource Now →
                  </a>
                )
              )}
              <button type="button" onClick={onClose} className="btn w-full">
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-5 sm:p-6 bg-white space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-[#ebe6db] bg-[#fcf9f1] px-4 py-3">
              <div>
                <div className="text-xs text-[#56595e]">Amount Payable</div>
                <div className="text-xl font-bold text-[#191a1c]">
                  ₹{price.toLocaleString("en-IN")}
                </div>
              </div>
              <span className="chip mint" style={{ fontSize: "0.75rem" }}>
                {isTest
                  ? activeItem.course || "Test Series"
                  : isPaper
                  ? `${activeItem.course || "Past Paper"}${
                      activeItem.year ? ` · ${activeItem.year}` : ""
                    }`
                  : activeItem.type || "PDF Notes"}
              </span>
            </div>

            {errorMsg && (
              <div className="rounded-[10px] border border-[#f96624] bg-[#ffebdc] px-3.5 py-2.5 text-xs font-semibold text-[#973908]">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
                Full Name <span className="text-[#ed571a]">*</span>
              </label>
              <div className="relative">
                <UserRound
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#56595e]"
                />
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-[10px] border border-[#cfceca] bg-[#fcf9f1]/60 py-2.5 pl-10 pr-3.5 text-xs sm:text-sm text-[#191a1c] outline-none transition-all placeholder:text-[#56595e]/60 focus:border-[#f96624] focus:bg-white focus:ring-2 focus:ring-[#ff702c]/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
                Email Address <span className="text-[#ed571a]">*</span>
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#56595e]"
                />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full rounded-[10px] border border-[#cfceca] bg-[#fcf9f1]/60 py-2.5 pl-10 pr-3.5 text-xs sm:text-sm text-[#191a1c] outline-none transition-all placeholder:text-[#56595e]/60 focus:border-[#f96624] focus:bg-white focus:ring-2 focus:ring-[#ff702c]/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
                Mobile Number <span className="text-[#ed571a]">*</span>
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#56595e]"
                />
                <input
                  required
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter mobile number"
                  className="w-full rounded-[10px] border border-[#cfceca] bg-[#fcf9f1]/60 py-2.5 pl-10 pr-3.5 text-xs sm:text-sm text-[#191a1c] outline-none transition-all placeholder:text-[#56595e]/60 focus:border-[#f96624] focus:bg-white focus:ring-2 focus:ring-[#ff702c]/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn hot group flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-60"
            >
              {loading
                ? "Processing..."
                : `Pay ₹${price.toLocaleString("en-IN")} & Unlock`}
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#56595e]">
              <ShieldCheck size={14} className="text-[#126040]" />
              Secured by Razorpay · Instant Unlock
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

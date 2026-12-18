"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, CheckCircle2 } from "lucide-react";
import SiteShell, { useLMS } from "../components/SiteShell";
import MaterialPaymentModal from "../components/MaterialPaymentModal";

function TestsPageContent() {
  const { tests, openTestModal } = useLMS();
  const [search, setSearch] = useState("");
  const [expandedTestId, setExpandedTestId] = useState(null);
  const [selectedTestForPay, setSelectedTestForPay] = useState(null);
  const [unlockedTests, setUnlockedTests] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("pahal_unlocked_tests");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setUnlockedTests(arr.map(String));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleTestUnlocked = (testId) => {
    const idStr = String(testId);
    setUnlockedTests((prev) => {
      if (prev.includes(idStr)) return prev;
      const next = [...prev, idStr];
      try {
        localStorage.setItem("pahal_unlocked_tests", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const q = search.trim().toLowerCase();
  const filtered = tests.filter((t) => {
    return (
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.course.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <section className="band" style={{ paddingBottom: "36px" }}>
        <div className="wrap">
          <div className="meta" style={{ marginBottom: "10px" }}>
            <Link href="/" className="textlink">
              Home
            </Link>{" "}
            / <span>Test Series</span>
          </div>
          <div className="spread" style={{ gap: "18px", flexWrap: "wrap" }}>
            <div>
              <h1>Online Test Series</h1>
              <p style={{ marginTop: "8px", maxWidth: "600px" }}>
                Active test series from Pahal Design. Unlock paid tests via
                Razorpay or enroll directly.
              </p>
            </div>
            <div style={{ width: "min(320px, 100%)" }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="search"
                placeholder="Search test series..."
                aria-label="Search test series"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        {filtered.length > 0 ? (
          <div className="rounded-[16px] border border-[#dededb] bg-white overflow-hidden">
            <table className="hidden md:table w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#dededb] bg-[#fcf9f1] text-[11px] font-bold uppercase tracking-wider text-[#56595e]">
                  <th className="py-3.5 px-5">Test Series</th>
                  <th className="py-3.5 px-4">Format</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebe6db]">
                {filtered.map((test) => {
                  const isExpanded = expandedTestId === test.id;
                  const price = Number(test.price || 0);
                  const isPaid = price > 0;
                  const isUnlocked =
                    !isPaid || unlockedTests.includes(String(test.id));

                  return (
                    <tr
                      key={test.id}
                      className="transition-colors hover:bg-[#fcf9f1]/70 align-middle"
                    >
                      <td className="py-4 px-5">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span
                            className="chip orange"
                            style={{ fontSize: "0.7rem", padding: "3px 8px" }}
                          >
                            {test.difficulty || "Exam Level"}
                          </span>
                          <span className="rounded-md bg-[#f3f3ee] px-2 py-0.5 text-[11px] font-semibold text-[#56595e]">
                            {test.course}
                          </span>
                          {!isUnlocked && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#ffebdc] px-2 py-0.5 text-[11px] font-bold text-[#973908]">
                              <Lock size={11} /> Locked
                            </span>
                          )}
                        </div>
                        <div className="text-[1rem] font-bold text-[#191a1c]">
                          {test.title}
                        </div>
                        {test.batchName && (
                          <div className="text-xs text-[#56595e] mt-0.5">
                            Batch: {test.batchName}
                          </div>
                        )}
                        {isExpanded && (
                          <div className="mt-2 rounded-lg border border-[#ebe6db] bg-[#fcf9f1] px-3 py-2 text-xs text-[#56595e]">
                            {test.description ||
                              "Included in Test Series • 6 months access"}
                            {test.totalMarks > 0
                              ? ` • ${test.totalMarks} marks`
                              : ""}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 text-xs text-[#56595e] whitespace-nowrap">
                        <div>
                          <b className="text-[#191a1c]">{test.testsCount}</b>{" "}
                          {test.testsCount === 1 ? "test" : "tests"} •{" "}
                          <b className="text-[#191a1c]">
                            {test.questionsCount}
                          </b>{" "}
                          Qs
                        </div>
                        <div className="mt-0.5">{test.duration}</div>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                            isPaid
                              ? isUnlocked
                                ? "bg-[#e0f6e8] text-[#126040]"
                                : "bg-[#ffebdc] text-[#973908]"
                              : "bg-[#e0f6e8] text-[#126040]"
                          }`}
                        >
                          {isPaid ? (
                            isUnlocked ? (
                              <>
                                <CheckCircle2 size={13} /> Unlocked
                              </>
                            ) : (
                              `₹${price.toLocaleString("en-IN")}`
                            )
                          ) : (
                            "Free"
                          )}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            className="btn"
                            style={{
                              minHeight: "36px",
                              padding: "7px 12px",
                              fontSize: "0.8rem",
                            }}
                            onClick={() =>
                              setExpandedTestId(isExpanded ? null : test.id)
                            }
                          >
                            {isExpanded ? "Hide" : "Details"}
                          </button>
                          {!isUnlocked ? (
                            <button
                              type="button"
                              onClick={() => setSelectedTestForPay(test)}
                              className="btn hot"
                              style={{
                                minHeight: "36px",
                                padding: "7px 14px",
                                fontSize: "0.82rem",
                              }}
                            >
                              <Lock size={14} /> Unlock &amp; Pay →
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openTestModal(test)}
                              className="btn hot"
                              style={{
                                minHeight: "36px",
                                padding: "7px 14px",
                                fontSize: "0.82rem",
                              }}
                            >
                              Enroll Now →
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="md:hidden divide-y divide-[#ebe6db]">
              {filtered.map((test) => {
                const isExpanded = expandedTestId === test.id;
                const price = Number(test.price || 0);
                const isPaid = price > 0;
                const isUnlocked =
                  !isPaid || unlockedTests.includes(String(test.id));

                return (
                  <div key={test.id} className="p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="chip orange"
                          style={{ fontSize: "0.7rem", padding: "3px 8px" }}
                        >
                          {test.difficulty || "Exam Level"}
                        </span>
                        <span className="text-xs font-semibold text-[#56595e]">
                          {test.course}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                          isPaid
                            ? isUnlocked
                              ? "bg-[#e0f6e8] text-[#126040]"
                              : "bg-[#ffebdc] text-[#973908]"
                            : "bg-[#e0f6e8] text-[#126040]"
                        }`}
                      >
                        {isPaid
                          ? isUnlocked
                            ? "Unlocked"
                            : `₹${price.toLocaleString("en-IN")}`
                          : "Free"}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#191a1c]">
                        {test.title}
                      </h3>
                      <p className="text-xs text-[#56595e] mt-1">
                        {test.testsCount}{" "}
                        {test.testsCount === 1 ? "test" : "tests"} •{" "}
                        {test.questionsCount} questions • {test.duration}
                      </p>
                      {isExpanded && (
                        <p className="mt-2 text-xs text-[#56595e]">
                          {test.description ||
                            "Included in Test Series • 6 months access"}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="btn"
                        style={{
                          minHeight: "36px",
                          padding: "7px 12px",
                          fontSize: "0.8rem",
                        }}
                        onClick={() =>
                          setExpandedTestId(isExpanded ? null : test.id)
                        }
                      >
                        {isExpanded ? "Hide" : "Details"}
                      </button>
                      {!isUnlocked ? (
                        <button
                          type="button"
                          onClick={() => setSelectedTestForPay(test)}
                          className="btn hot flex-1"
                          style={{
                            minHeight: "36px",
                            padding: "7px 14px",
                            fontSize: "0.82rem",
                          }}
                        >
                          <Lock size={14} /> Unlock &amp; Pay →
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openTestModal(test)}
                          className="btn hot flex-1"
                          style={{
                            minHeight: "36px",
                            padding: "7px 14px",
                            fontSize: "0.82rem",
                          }}
                        >
                          Enroll Now →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="meta" style={{ marginTop: "20px" }}>
            No active test series found for &ldquo;{search}&rdquo;.
          </p>
        )}
      </section>

      {selectedTestForPay && (
        <MaterialPaymentModal
          test={selectedTestForPay}
          itemType="test"
          onUnlocked={handleTestUnlocked}
          onContinueAction={(t) => openTestModal(t)}
          onClose={() => setSelectedTestForPay(null)}
        />
      )}
    </>
  );
}

export default function TestsPage() {
  return (
    <SiteShell>
      <TestsPageContent />
    </SiteShell>
  );
}

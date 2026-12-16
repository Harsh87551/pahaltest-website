"use client";

import { useState } from "react";
import Link from "next/link";
import SiteShell, { useLMS } from "../components/SiteShell";

function TestsPageContent() {
  const { tests, openTestModal } = useLMS();
  const [search, setSearch] = useState("");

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
                Active test series from Pahal Design. Practice on real exam-level
                simulators and enroll online.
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
        <div className="cards" style={{ marginTop: 0 }}>
          {filtered.map((test) => (
            <article
              key={test.id}
              className="box"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "14px",
                padding: "20px 22px",
              }}
            >
              <div>
                <div
                  className="spread"
                  style={{ marginBottom: "10px", gap: "8px", flexWrap: "nowrap" }}
                >
                  <span
                    className="chip orange"
                    style={{ fontSize: "0.75rem", padding: "5px 9px" }}
                  >
                    {test.difficulty || "Exam Level"}
                  </span>
                  <span
                    className="meta"
                    style={{
                      fontSize: "0.78rem",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {test.course}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.12rem", lineHeight: 1.28 }}>
                  {test.title}
                </h3>
              </div>

              <div
                className="spread"
                style={{
                  paddingTop: "12px",
                  borderTop: "1px dashed #d8d6d0",
                  gap: "8px 12px",
                  flexWrap: "wrap",
                }}
              >
                <div
                  className="meta"
                  style={{
                    fontSize: "0.78rem",
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  <span>
                    <b style={{ color: "var(--ink)" }}>{test.testsCount}</b> Tests
                  </span>
                  <span>•</span>
                  <span>
                    <b style={{ color: "var(--ink)" }}>{test.questionsCount}</b>{" "}
                    Qs
                  </span>
                  <span>•</span>
                  <span>
                    <b style={{ color: "var(--ink)" }}>{test.duration}</b>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => openTestModal(test)}
                  className="btn hot"
                  style={{
                    minHeight: "36px",
                    padding: "7px 13px",
                    fontSize: "0.82rem",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  Enroll Now →
                </button>
              </div>
            </article>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="meta" style={{ marginTop: "20px" }}>
            No active test series found for &ldquo;{search}&rdquo;.
          </p>
        )}
      </section>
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

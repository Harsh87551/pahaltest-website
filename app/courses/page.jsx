"use client";

import { useState } from "react";
import Link from "next/link";
import SiteShell, { useLMS } from "../components/SiteShell";

function CoursesPageContent() {
  const { courses, batches, openCourseModal, openBatchModal } = useLMS();
  const [search, setSearch] = useState("");

  const q = search.trim().toLowerCase();

  const filteredCourses = courses.filter((c) => {
    return (
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  });

  const filteredBatches = batches.filter((b) => {
    return (
      !q ||
      b.name.toLowerCase().includes(q) ||
      b.course.toLowerCase().includes(q) ||
      b.faculty.toLowerCase().includes(q)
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
            / <span>Courses &amp; Batches</span>
          </div>
          <div className="spread" style={{ gap: "18px", flexWrap: "wrap" }}>
            <div>
              <h1>Target Courses &amp; Wings</h1>
              <p style={{ marginTop: "8px", maxWidth: "600px" }}>
                Explore structured courses and their ongoing/upcoming batches
                from Pahal Design.
              </p>
            </div>
            <div style={{ width: "min(320px, 100%)" }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="search"
                placeholder="Search courses or batches..."
                aria-label="Search courses or batches"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="cards" style={{ marginTop: 0 }}>
          {filteredCourses.map((c, idx) => {
            const courseBatches = batches.filter((b) => b.course === c.title);
            return (
              <article
                key={c.id}
                className="card"
                style={{
                  background: "#fff",
                  borderColor: "var(--line)",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ width: "100%" }}>
                  <div
                    className="spread"
                    style={{ marginBottom: "12px", gap: "8px" }}
                  >
                    <span
                      className={`chip ${["orange", "mint", "lav"][idx % 3]}`}
                    >
                      {c.category}
                    </span>
                    <span className="meta" style={{ fontSize: "0.8rem" }}>
                      {courseBatches.length} Batches
                    </span>
                  </div>
                  <h3 style={{ marginBottom: "6px" }}>{c.title}</h3>
                  <p style={{ fontSize: "0.94rem", marginBottom: "10px" }}>
                    {c.description}
                  </p>
                  {courseBatches.length > 0 && (
                    <div className="meta" style={{ fontSize: "0.82rem" }}>
                      Next: <b style={{ color: "var(--ink)" }}>{courseBatches[0].name}</b>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openCourseModal(c)}
                  className="btn hot"
                  style={{ minHeight: "40px", padding: "8px 16px", fontSize: "0.88rem" }}
                >
                  View Details →
                </button>
              </article>
            );
          })}
        </div>

        {filteredBatches.length > 0 && (
          <div style={{ marginTop: "48px" }}>
            <h2 style={{ marginBottom: "8px" }}>Active &amp; Upcoming Batches</h2>
            <p className="meta" style={{ marginBottom: "18px" }}>
              Select a batch to view schedule, faculty, and enrollment options.
            </p>
            <div className="list">
              {filteredBatches.map((b) => (
                <article key={b.id} className="row">
                  <div>
                    <div className="flex" style={{ gap: "10px", marginBottom: "4px" }}>
                      <span className="chip mint">{b.status}</span>
                      <span className="meta">{b.course}</span>
                    </div>
                    <h3>{b.name}</h3>
                    <p className="meta">
                      Starts {b.startDate} • {b.duration} • {b.mode}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => openBatchModal(b)}
                  >
                    Batch Details →
                  </button>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

export default function CoursesPage() {
  return (
    <SiteShell>
      <CoursesPageContent />
    </SiteShell>
  );
}

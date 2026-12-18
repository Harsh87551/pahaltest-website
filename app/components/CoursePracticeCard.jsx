"use client";

import { useState } from "react";

export default function CoursePracticeCard({ banner, onTakeMiniTest }) {
  const [selectedStyle, setSelectedStyle] = useState(null);
  const [showSolution, setShowSolution] = useState(false);
  const [checked, setChecked] = useState([false, false, false]);
  const [notes, setNotes] = useState(["", "", ""]);

  if (!banner) return null;

  const toggleCheck = (idx) => {
    setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  return (
    <div
      className="box"
      style={{
        background: "#fcf9f1",
        borderColor: "#e6dfd1",
        marginBottom: "24px",
      }}
    >
      <div className="spread" style={{ gap: "12px", marginBottom: "10px" }}>
        <div>
          <span className="chip orange" style={{ marginBottom: "8px" }}>
            {banner.badge} · First Practice Activity
          </span>
          <h3 style={{ margin: "6px 0 4px" }}>{banner.activityTitle}</h3>
          <p className="meta" style={{ margin: 0 }}>
            {banner.activityPrompt}
          </p>
        </div>
        {onTakeMiniTest && (
          <button
            type="button"
            className="btn"
            style={{ minHeight: "44px", whiteSpace: "nowrap" }}
            onClick={onTakeMiniTest}
          >
            Take free 3-question test →
          </button>
        )}
      </div>

      {/* NIFT MFM Retail Case (Page 6) */}
      {banner.activityType === "retail-case" && (
        <div style={{ marginTop: "14px" }}>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                background: "#fff",
                borderRadius: "12px",
                overflow: "hidden",
                border: "1px solid var(--line)",
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: "1px solid var(--line)",
                    textAlign: "left",
                    fontSize: "0.82rem",
                    color: "var(--muted)",
                  }}
                >
                  <th style={{ padding: "10px 14px" }}>Style</th>
                  <th style={{ padding: "10px 14px" }}>Unit cost</th>
                  <th style={{ padding: "10px 14px" }}>Price</th>
                  <th style={{ padding: "10px 14px" }}>Units sold</th>
                </tr>
              </thead>
              <tbody>
                {banner.retailTable.map((row) => (
                  <tr
                    key={row.style}
                    style={{ borderBottom: "1px solid var(--line)" }}
                  >
                    <td style={{ padding: "10px 14px", fontWeight: 700 }}>
                      {row.style}
                    </td>
                    <td style={{ padding: "10px 14px" }}>{row.unitCost}</td>
                    <td style={{ padding: "10px 14px" }}>{row.price}</td>
                    <td style={{ padding: "10px 14px" }}>{row.unitsSold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="actions" style={{ marginTop: "14px" }}>
            {["A", "B"].map((st) => (
              <button
                key={st}
                type="button"
                className={`btn ${selectedStyle === st ? "hot" : ""}`}
                style={{ minHeight: "44px" }}
                onClick={() => setSelectedStyle(st)}
              >
                Stock Jacket {st}
              </button>
            ))}
          </div>

          {selectedStyle && (
            <div
              style={{
                marginTop: "14px",
                padding: "14px 16px",
                borderRadius: "12px",
                background:
                  selectedStyle === banner.correctStyle ? "#e0f6e8" : "#fff",
                border: "1px solid var(--line)",
              }}
            >
              <b
                style={{
                  color:
                    selectedStyle === banner.correctStyle
                      ? "#126040"
                      : "#af3905",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                {selectedStyle === banner.correctStyle
                  ? "Correct — Jacket B earns more gross profit."
                  : "Not quite — check the margin × units sold below."}
              </b>
              {banner.revealSummary.map((line) => (
                <div key={line} style={{ fontSize: "0.92rem" }}>
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Checklist Briefs (NID B.Des, NIFT B.Des, UCEED, CEED, NATA, BFA) */}
      {banner.activityType === "checklist" && (
        <div style={{ marginTop: "12px" }}>
          <div className="stack" style={{ gap: "8px" }}>
            {banner.checks.map((label, idx) => (
              <label key={label} className="label" style={{ cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={checked[idx]}
                  onChange={() => toggleCheck(idx)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <div
            className="spread"
            style={{ marginTop: "12px", gap: "12px", flexWrap: "wrap" }}
          >
            <span className="meta">
              {checked.filter(Boolean).length} of {banner.checks.length} checks
              complete
            </span>
            <button
              type="button"
              className="btn"
              style={{ minHeight: "44px" }}
              onClick={() => setShowSolution((s) => !s)}
            >
              {showSolution ? "Hide sample solution" : "View sample solution"}
            </button>
          </div>
          {showSolution && (
            <div
              style={{
                marginTop: "12px",
                padding: "12px 14px",
                background: "#fff",
                borderRadius: "10px",
                border: "1px solid var(--line)",
                fontSize: "0.92rem",
              }}
            >
              {banner.sampleSolution}
            </div>
          )}
        </div>
      )}

      {/* Alternatives / Material Comparison (NID M.Des, NIFT M.Des) */}
      {banner.activityType === "alternatives" && (
        <div style={{ marginTop: "12px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "12px",
            }}
          >
            {banner.fields.map((fieldLabel, idx) => (
              <div
                key={fieldLabel}
                style={{
                  background: "#fff",
                  border: "1px solid var(--line)",
                  borderRadius: "12px",
                  padding: "12px",
                }}
              >
                <label
                  style={{
                    display: "block",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    marginBottom: "6px",
                  }}
                >
                  {fieldLabel}
                </label>
                <textarea
                  rows={3}
                  value={notes[idx]}
                  onChange={(e) =>
                    setNotes((prev) =>
                      prev.map((v, i) => (i === idx ? e.target.value : v))
                    )
                  }
                  placeholder="Jot down your design notes..."
                  style={{
                    width: "100%",
                    border: "1px solid var(--line)",
                    borderRadius: "8px",
                    padding: "8px 10px",
                    fontSize: "0.88rem",
                    resize: "vertical",
                  }}
                />
              </div>
            ))}
          </div>
          <div style={{ marginTop: "12px" }}>
            <button
              type="button"
              className="btn"
              style={{ minHeight: "44px" }}
              onClick={() => setShowSolution((s) => !s)}
            >
              {showSolution ? "Hide sample solution" : "View sample solution"}
            </button>
          </div>
          {showSolution && (
            <div
              style={{
                marginTop: "12px",
                padding: "12px 14px",
                background: "#fff",
                borderRadius: "10px",
                border: "1px solid var(--line)",
                fontSize: "0.92rem",
              }}
            >
              {banner.sampleSolution}
            </div>
          )}
        </div>
      )}

      {/* Plan & Front Elevation (JEE Main Paper 2A / B.Arch) */}
      {banner.activityType === "plan-elevation" && (
        <div style={{ marginTop: "12px" }}>
          <div style={{ marginTop: "8px" }}>
            <button
              type="button"
              className="btn dark"
              style={{ minHeight: "44px" }}
              onClick={() => setShowSolution((s) => !s)}
            >
              {showSolution
                ? "Hide worked answer"
                : "Check worked answer (Plan & Front view)"}
            </button>
          </div>
          {showSolution && (
            <div
              style={{
                marginTop: "14px",
                padding: "14px 16px",
                background: "#fff",
                borderRadius: "12px",
                border: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "16px",
                  marginBottom: "12px",
                }}
              >
                <div>
                  <b style={{ display: "block", marginBottom: "8px" }}>
                    Plan (Top view heights)
                  </b>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 44px)",
                      gap: "4px",
                    }}
                  >
                    {banner.planGrid.flat().map((h, idx) => (
                      <div
                        key={idx}
                        style={{
                          width: "44px",
                          height: "44px",
                          border: "2px solid #191a1c",
                          background: "#ffede2",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                        }}
                      >
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <b style={{ display: "block", marginBottom: "8px" }}>
                    Front elevation (max height per column)
                  </b>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      gap: "4px",
                      height: "96px",
                    }}
                  >
                    {banner.frontColumns.map((h, idx) => (
                      <div
                        key={idx}
                        style={{
                          width: "44px",
                          height: `${h * 30}px`,
                          border: "2px solid #191a1c",
                          background: "#e9f1ff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                        }}
                      >
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: "0.92rem" }}>
                {banner.sampleSolution}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

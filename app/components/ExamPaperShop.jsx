"use client";

import {
  DESIGN_ARCH_FINE_ARTS_EDITIONS,
  DESIGN_FASHION_EDITIONS,
  NIFT_BUNDLES,
  WHATSAPP_DISPLAY,
  buildWhatsAppUrl,
} from "../data/examCatalogueData";

export default function ExamPaperShop({ onBack, onSelectCourse }) {
  return (
    <>
      <section className="band" style={{ paddingBottom: "32px" }}>
        <div className="wrap">
          <div className="spread" style={{ gap: "16px", flexWrap: "wrap" }}>
            <div>
              <div className="kicker" style={{ marginBottom: "8px" }}>
                <span className="star" aria-hidden="true">
                  ✳
                </span>{" "}
                PAHAL TEST / EXAM PAPER SHOP
              </div>
              <h1 style={{ marginBottom: "8px" }}>
                Design, fashion, architecture{" "}
                <em
                  style={{
                    fontFamily: "var(--font-fraunces), Georgia, serif",
                    fontStyle: "italic",
                    color: "#c84b14",
                  }}
                >
                  &amp; fine arts
                </em>{" "}
                exam papers
              </h1>
              <p style={{ maxWidth: "660px" }}>
                Choose your programme and tap Order to open WhatsApp. Share your
                delivery PIN code to confirm availability and the total before
                payment.
              </p>
            </div>

            <div className="actions">
              {onBack && (
                <button
                  type="button"
                  className="btn"
                  style={{ minHeight: "44px" }}
                  onClick={onBack}
                >
                  ← Back to Home
                </button>
              )}
              <a
                href={buildWhatsAppUrl(
                  "Hi Pahal Design, I want to order printed exam papers. Please share availability and delivery charges for my PIN code."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn hot"
                style={{ minHeight: "44px" }}
              >
                WhatsApp {WHATSAPP_DISPLAY} →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Page 10: Design & fashion exam papers */}
      <section className="wrap section" style={{ paddingBottom: "24px" }}>
        <div className="spread" style={{ marginBottom: "16px", gap: "12px" }}>
          <div>
            <h2 style={{ margin: 0 }}>Design &amp; fashion exam papers</h2>
            <p className="meta" style={{ marginTop: "4px" }}>
              Printed editions per programme • Prices per edition
            </p>
          </div>
          <span className="chip orange">WhatsApp Order</span>
        </div>

        <div className="box" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "560px",
              }}
            >
              <thead>
                <tr
                  style={{
                    background: "#fcf9f1",
                    borderBottom: "1px solid var(--line)",
                    textAlign: "left",
                    fontSize: "0.78rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    color: "var(--muted)",
                  }}
                >
                  <th style={{ padding: "14px 18px" }}>Printed Edition</th>
                  <th style={{ padding: "14px 16px" }}>Years</th>
                  <th style={{ padding: "14px 16px" }}>Price</th>
                  <th style={{ padding: "14px 18px", textAlign: "right" }}>
                    WhatsApp
                  </th>
                </tr>
              </thead>
              <tbody>
                {DESIGN_FASHION_EDITIONS.map((item) => (
                  <tr
                    key={item.id}
                    style={{ borderBottom: "1px solid var(--line)" }}
                  >
                    <td style={{ padding: "14px 18px" }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                        }}
                      >
                        <img
                          src={item.logo}
                          alt={item.name}
                          style={{
                            width: "34px",
                            height: "34px",
                            objectFit: "contain",
                            flexShrink: 0,
                          }}
                        />
                        <div>
                          <button
                            type="button"
                            className="textlink"
                            style={{ fontWeight: 700, fontSize: "1rem" }}
                            onClick={() =>
                              onSelectCourse?.(item.examKey, item.degreeKey)
                            }
                          >
                            {item.name}
                          </button>
                          <div
                            className="meta"
                            style={{ fontSize: "0.78rem", marginTop: "2px" }}
                          >
                            {item.delivery}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td
                      style={{
                        padding: "14px 16px",
                        fontWeight: 500,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.years}
                    </td>
                    <td
                      style={{
                        padding: "14px 16px",
                        fontWeight: 700,
                        color: "#c84b14",
                        fontSize: "1.05rem",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.price}
                    </td>
                    <td style={{ padding: "14px 18px", textAlign: "right" }}>
                      <a
                        href={buildWhatsAppUrl(
                          `Hi Pahal Design, I would like to order the ${item.name} printed edition (${item.years}) listed at ${item.price}. Please confirm availability and delivery charges for my PIN code.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn dark"
                        style={{
                          minHeight: "44px",
                          padding: "8px 18px",
                          fontSize: "0.88rem",
                          display: "inline-flex",
                        }}
                      >
                        {item.ctaLabel} →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="meta" style={{ marginTop: "12px", fontSize: "0.85rem" }}>
          NIFT courier charges are extra at actual cost. Ask for a delivery
          quote for NID. Some editions include selected, sample or recalled
          questions. Each NIFT programme is sold separately.
        </p>

        {/* NIFT bundles */}
        <div style={{ marginTop: "26px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "14px",
            }}
          >
            <img
              src="/svgs/nift.svg"
              alt="NIFT"
              style={{ width: "32px", height: "32px", objectFit: "contain" }}
            />
            <h3 style={{ margin: 0 }}>NIFT bundles</h3>
          </div>

          <div className="list" style={{ marginTop: 0 }}>
            {NIFT_BUNDLES.map((bundle) => (
              <article
                key={bundle.id}
                className="row"
                style={{ background: "#fcf9f1" }}
              >
                <div>
                  <h4 style={{ margin: "0 0 4px", fontSize: "1.06rem" }}>
                    {bundle.name}
                  </h4>
                  <p className="meta" style={{ margin: 0 }}>
                    {bundle.details}
                  </p>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    flexWrap: "wrap",
                  }}
                >
                  <b style={{ color: "#c84b14", fontSize: "1.12rem" }}>
                    {bundle.price}
                  </b>
                  <a
                    href={buildWhatsAppUrl(
                      `Hi Pahal Design, I want to enquire about ${bundle.name} (${bundle.details}, ${bundle.price}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn dark"
                    style={{ minHeight: "44px" }}
                  >
                    {bundle.ctaLabel} →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Page 11: Design, architecture & fine arts */}
      <section className="wrap section" style={{ paddingTop: "24px" }}>
        <div className="spread" style={{ marginBottom: "16px", gap: "12px" }}>
          <div>
            <h2 style={{ margin: 0 }}>Design, architecture &amp; fine arts</h2>
            <p className="meta" style={{ marginTop: "4px" }}>
              Check the years and delivery charges for your chosen edition. The
              BFA button takes you to Pahal Design’s study kit.
            </p>
          </div>
        </div>

        <div className="list" style={{ marginTop: 0 }}>
          {DESIGN_ARCH_FINE_ARTS_EDITIONS.map((item) => (
            <article
              key={item.id}
              className="row"
              style={{
                background: item.highlight ? "#fcf9f1" : "#fff",
                borderColor: item.highlight ? "#f1c7a6" : "var(--line)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "16px",
                  maxWidth: "680px",
                }}
              >
                <img
                  src={item.logo}
                  alt={item.name}
                  style={{
                    width: "48px",
                    height: "48px",
                    objectFit: "contain",
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                />
                <div>
                  <h3 style={{ margin: "0 0 2px", fontSize: "1.12rem" }}>
                    <button
                      type="button"
                      className="textlink"
                      onClick={() =>
                        onSelectCourse?.(item.examKey, item.degreeKey)
                      }
                    >
                      {item.name}
                    </button>
                  </h3>
                  <div
                    style={{
                      color: "#c84b14",
                      fontWeight: 700,
                      fontSize: "0.9rem",
                      marginBottom: "4px",
                    }}
                  >
                    {item.years}
                  </div>
                  <p
                    className="meta"
                    style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.45 }}
                  >
                    {item.description}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: "6px",
                  flexShrink: 0,
                }}
              >
                <b style={{ fontSize: "1.2rem", color: "var(--ink)" }}>
                  {item.price}
                </b>
                <span
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "#126040",
                  }}
                >
                  {item.delivery}
                </span>
                <a
                  href={buildWhatsAppUrl(
                    `Hi Pahal Design, I would like to order ${item.name} (${item.years}) — ${item.price} (${item.delivery}). Please confirm availability for my delivery PIN code.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn dark"
                  style={{ minHeight: "44px", marginTop: "4px" }}
                >
                  {item.ctaLabel} →
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

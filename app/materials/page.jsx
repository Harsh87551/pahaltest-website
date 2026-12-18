"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Lock, CheckCircle2 } from "lucide-react";
import SiteShell, { LmsIcon, useLMS } from "../components/SiteShell";
import MaterialPaymentModal from "../components/MaterialPaymentModal";

function MaterialsPageContent() {
  const { materials } = useLMS();
  const [search, setSearch] = useState("");
  const [selectedMaterialForPay, setSelectedMaterialForPay] = useState(null);
  const [unlockedMaterials, setUnlockedMaterials] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("pahal_unlocked_materials");
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setUnlockedMaterials(arr.map(String));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleMaterialUnlocked = (materialId) => {
    const idStr = String(materialId);
    setUnlockedMaterials((prev) => {
      if (prev.includes(idStr)) return prev;
      const next = [...prev, idStr];
      try {
        localStorage.setItem("pahal_unlocked_materials", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const q = search.trim().toLowerCase();
  const filtered = materials.filter((m) => {
    return (
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q)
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
            / <span>Study Material</span>
          </div>
          <div className="spread" style={{ gap: "18px", flexWrap: "wrap" }}>
            <div>
              <h1>Study Material &amp; Chronicles</h1>
              <p style={{ marginTop: "8px", maxWidth: "600px" }}>
                Access curated PDF notes, downloadable DPP packs, subject-wise
                mind maps, and resources.
              </p>
            </div>
            <div style={{ width: "min(320px, 100%)" }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="search"
                placeholder="Search notes, DPPs, videos..."
                aria-label="Search study material"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="cards" style={{ marginTop: 0 }}>
          {filtered.map((m, idx) => {
            const tint = ["orange", "lav", "mint"][idx % 3];
            const iconBg =
              tint === "orange"
                ? "bg-[#ffebdc] text-[#973908]"
                : tint === "lav"
                ? "bg-[#edeaff] text-[#443583]"
                : "bg-[#e0f6e8] text-[#126040]";
            const price = Number(m.price || 0);
            const isPaid = price > 0;
            const isUnlocked = !isPaid || unlockedMaterials.includes(String(m.id));

            return (
              <article
                key={m.id}
                className="w-full min-w-0 overflow-hidden rounded-[16px] border border-[#dededb] bg-white p-5 sm:p-6 flex flex-col items-stretch justify-between gap-4 transition-all hover:-translate-y-1 hover:border-[#f96624] hover:shadow-[0_5px_0_#ffdbc9]"
              >
                <div className="w-full min-w-0">
                  <div className="flex w-full min-w-0 items-center justify-between gap-2 mb-3.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] ${iconBg}`}
                      >
                        {!isUnlocked ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <LmsIcon name={m.icon} className="h-4 w-4" />
                        )}
                      </span>
                      <span
                        className={`chip ${tint} truncate`}
                        style={{ fontSize: "0.75rem", padding: "5px 10px" }}
                      >
                        {m.type}
                      </span>
                    </div>
                    {!isUnlocked ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#ffebdc] px-2.5 py-1 text-[11px] font-bold text-[#973908]">
                        <Lock size={11} /> Locked
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-md bg-[#f3f3ee] px-2.5 py-1 text-[11px] font-semibold text-[#56595e]">
                        {m.meta}
                      </span>
                    )}
                  </div>

                  <h3 className="text-[1.14rem] font-bold text-[#191a1c] leading-snug mb-2 break-words line-clamp-2">
                    {m.title}
                  </h3>
                  <p className="text-[0.9rem] text-[#56595e] leading-relaxed break-words line-clamp-3 mb-3.5">
                    {m.description}
                  </p>

                  <div className="flex w-full min-w-0 items-center justify-start gap-1.5 overflow-hidden rounded-lg border border-[#ebe6db] bg-[#fcf9f1] px-2.5 py-1.5 text-xs text-[#56595e]">
                    <span className="shrink-0">Batch:</span>
                    <strong className="min-w-0 flex-1 truncate text-left text-[#191a1c]">
                      {m.batchName || m.subject}
                    </strong>
                  </div>
                </div>

                <div className="flex w-full min-w-0 items-center justify-between gap-3 pt-3 border-t border-dashed border-[#d8d6d0]">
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
                  {!isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => setSelectedMaterialForPay(m)}
                      className="btn hot"
                      style={{
                        minHeight: "36px",
                        padding: "7px 14px",
                        fontSize: "0.82rem",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      <Lock size={14} /> Unlock &amp; Pay →
                    </button>
                  ) : m.fileUrl ? (
                    <a
                      href={m.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn hot"
                      style={{
                        minHeight: "36px",
                        padding: "7px 14px",
                        fontSize: "0.82rem",
                        whiteSpace: "nowrap",
                        flexShrink: 0,
                      }}
                    >
                      Access Resource →
                    </a>
                  ) : (
                    <span className="meta" style={{ fontSize: "0.8rem" }}>
                      Document Unavailable
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <p className="meta" style={{ marginTop: "20px" }}>
            No study material found for &ldquo;{search}&rdquo;.
          </p>
        )}
      </section>

      {selectedMaterialForPay && (
        <MaterialPaymentModal
          material={selectedMaterialForPay}
          onUnlocked={handleMaterialUnlocked}
          onClose={() => setSelectedMaterialForPay(null)}
        />
      )}
    </>
  );
}

export default function MaterialsPage() {
  return (
    <SiteShell>
      <MaterialsPageContent />
    </SiteShell>
  );
}

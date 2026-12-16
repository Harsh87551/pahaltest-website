"use client";

import { useState, useEffect, createContext, useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Atom,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  CheckCircle2,
  Download,
  FileText,
  GraduationCap,
  HeartPulse,
  Landmark,
  Phone,
  MessageCircle,
  Video,
  X,
} from "lucide-react";
import {
  BATCHES_DATA,
  COURSES_DATA,
  MATERIALS_DATA,
  TESTS_DATA,
} from "../data/lmsData";
import RegistrationFormModal from "./RegistrationFormModal";

const LMSContext = createContext(null);

export function useLMS() {
  return useContext(LMSContext);
}

export function LmsIcon({ name, className = "h-5 w-5" }) {
  const icons = {
    atom: Atom,
    "heart-pulse": HeartPulse,
    landmark: Landmark,
    briefcase: Briefcase,
    "graduation-cap": GraduationCap,
    "book-open-check": BookOpenCheck,
    "file-text": FileText,
    download: Download,
    "book-open": BookOpen,
    video: Video,
  };
  const Comp = icons[name] || GraduationCap;
  return <Comp className={className} />;
}

export default function SiteShell({ children }) {
  const pathname = usePathname();

  // Dynamic data hydrated from MySQL API routes (with fallback defaults)
  const [courses, setCourses] = useState(COURSES_DATA);
  const [batches, setBatches] = useState(BATCHES_DATA);
  const [materials, setMaterials] = useState(MATERIALS_DATA);
  const [tests, setTests] = useState(TESTS_DATA);
  const [branches, setBranches] = useState([
    "Hauz Khas",
    "Nirman/Preet Vihar",
    "Gurgaon",
    "Lucknow",
  ]);

  // Modals
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedBatch, setSelectedBatch] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [selectedTest, setSelectedTest] = useState(null);
  const [authMode, setAuthMode] = useState(null);

  useEffect(() => {
    document.documentElement.classList.remove("dark");

    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.courses) && d.courses.length) setCourses(d.courses);
        if (Array.isArray(d.batches) && d.batches.length) setBatches(d.batches);
      })
      .catch(() => {});

    fetch("/api/materials")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.materials) && d.materials.length)
          setMaterials(d.materials);
      })
      .catch(() => {});

    fetch("/api/tests")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.tests)) setTests(d.tests);
      })
      .catch(() => {});

    fetch("/api/branches")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.branches) && d.branches.length)
          setBranches(d.branches);
      })
      .catch(() => {});
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Courses", href: "/courses" },
    { label: "Study Material", href: "/materials" },
    { label: "Test Series", href: "/tests" },
  ];

  const contextValue = {
    courses,
    batches,
    materials,
    tests,
    branches,
    openCourseModal: (course) => setSelectedCourse(course),
    openBatchModal: (batch) => setSelectedBatch(batch),
    openMaterialModal: (mat) => setSelectedMaterial(mat),
    openTestModal: (test) => setSelectedTest(test),
    openAuthModal: (mode = "login") => setAuthMode(mode),
  };

  return (
    <LMSContext.Provider value={contextValue}>
      <header>
        <div className="wrap bar">
          <Link id="logo" href="/" aria-label="Pahal Test home">
            <img src="/pahal-logo.png" alt="Discover yourself at PAHAL" />
          </Link>

          <nav id="topNav" aria-label="Main">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{
                    fontWeight: 700,
                    fontSize: "0.975rem",
                    letterSpacing: "-0.02em",
                    color: active ? "var(--rust)" : "var(--ink)",
                    borderBottom: active
                      ? "2px solid var(--accent)"
                      : "2px solid transparent",
                    padding: "12px 0",
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="tools">
            <a
              href="https://student.pahaldesign.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{ minHeight: "42px", padding: "8px 14px", fontSize: "0.9rem" }}
            >
              Student Portal
            </a>
            <Link
              href="/tests"
              className="btn hot"
              style={{ minHeight: "42px", padding: "8px 16px", fontSize: "0.9rem" }}
            >
              Enroll Online
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer>
        <div className="wrap foot">
          <div>
            <b>Pahal Test</b> by Pahal Design{" "}
            <span className="meta"> · Interactive concept</span>
          </div>
          <div id="contact">
            <a href="tel:+918800226864">
              <Phone size={17} /> 880022-6864
            </a>
            <a
              href="https://wa.me/918800226864?text=Hi%20Pahal%20Design%2C%20I%20would%20like%20help%20choosing%20an%20exam%20preparation%20pack."
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} /> WhatsApp
            </a>
          </div>
        </div>
      </footer>

      <nav className="mobile" aria-label="Mobile navigation">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
              padding: "5px 6px",
              fontSize: "0.8rem",
              fontWeight: 700,
              minHeight: "54px",
              color: pathname === link.href ? "var(--rust)" : "var(--ink)",
            }}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      {/* Course Details Modal */}
      {selectedCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-[#dededb] bg-white p-6 shadow-2xl max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="spread" style={{ marginBottom: "12px" }}>
              <span className="chip orange">{selectedCourse.category}</span>
              <button
                type="button"
                className="close"
                onClick={() => setSelectedCourse(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <h2 style={{ marginBottom: "6px" }}>{selectedCourse.title}</h2>
            <p style={{ marginBottom: "16px" }}>{selectedCourse.subtitle}</p>
            <p style={{ marginBottom: "18px", color: "var(--ink)" }}>
              {selectedCourse.description}
            </p>
            <h3 style={{ marginBottom: "10px" }}>Available Batches</h3>
            <div className="list" style={{ margin: "0 0 18px" }}>
              {batches
                .filter((b) => b.course === selectedCourse.title)
                .map((b) => (
                  <div key={b.id} className="row">
                    <div>
                      <b style={{ display: "block" }}>{b.name}</b>
                      <span className="meta">
                        Starts {b.startDate} • {b.duration}
                      </span>
                    </div>
                    <span className="chip mint">{b.status}</span>
                  </div>
                ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedCourse(null);
                setSelectedTest({ course: selectedCourse.title, title: "" });
              }}
              className="btn hot w-full"
            >
              Enroll Now →
            </button>
          </div>
        </div>
      )}

      {/* Batch Details Modal */}
      {selectedBatch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setSelectedBatch(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#dededb] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="spread" style={{ marginBottom: "12px" }}>
              <span className="chip mint">{selectedBatch.status}</span>
              <button
                type="button"
                className="close"
                onClick={() => setSelectedBatch(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <h2 style={{ marginBottom: "6px" }}>{selectedBatch.name}</h2>
            <p style={{ marginBottom: "16px" }}>{selectedBatch.course}</p>
            <div className="box" style={{ padding: "16px", marginBottom: "16px" }}>
              <p>
                <b>Start Date:</b> {selectedBatch.startDate}
              </p>
              <p>
                <b>Duration:</b> {selectedBatch.duration}
              </p>
              <p>
                <b>Faculty:</b> {selectedBatch.faculty}
              </p>
              <p>
                <b>Mode:</b> {selectedBatch.mode}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedBatch(null);
                setSelectedTest({ course: selectedBatch.course, title: "" });
              }}
              className="btn hot w-full"
            >
              Enroll Now →
            </button>
          </div>
        </div>
      )}

      {/* Material Preview Modal */}
      {selectedMaterial && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setSelectedMaterial(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#dededb] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="spread" style={{ marginBottom: "12px" }}>
              <span className="chip lav">{selectedMaterial.type}</span>
              <button
                type="button"
                className="close"
                onClick={() => setSelectedMaterial(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <h2 style={{ marginBottom: "6px" }}>{selectedMaterial.title}</h2>
            <p style={{ marginBottom: "14px" }}>{selectedMaterial.description}</p>
            <div className="actions">
              {selectedMaterial.fileUrl && (
                <a
                  href={selectedMaterial.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn hot w-full"
                >
                  Open Resource →
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Registration Form Modal */}
      {selectedTest && (
        <RegistrationFormModal
          test={selectedTest}
          courses={courses}
          tests={tests}
          branches={branches}
          onClose={() => setSelectedTest(null)}
        />
      )}

      {/* Auth Modal (fallback if triggered) */}
      {authMode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          onClick={() => setAuthMode(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#dededb] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="spread" style={{ marginBottom: "12px" }}>
              <h2>
                {authMode === "signup"
                  ? "Enroll Online"
                  : "Student Portal"}
              </h2>
              <button
                type="button"
                className="close"
                onClick={() => setAuthMode(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ marginBottom: "16px" }}>
              Access Pahal Design&apos;s student portal or enroll in an active test series.
            </p>
            <div className="actions">
              <a
                href="https://student.pahaldesign.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn hot w-full"
              >
                <CheckCircle2 size={18} /> Open Student Portal
              </a>
            </div>
          </div>
        </div>
      )}
    </LMSContext.Provider>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  detail,
  examArtSvg,
  exams,
  links,
  material,
  papers,
  paths,
  pencilSvg,
  sections,
  symbols,
  towerSvg,
  type,
} from "../data/pahalLayoutData";
import {
  COURSES_DATA,
  MATERIALS_DATA,
  TESTS_DATA,
} from "../data/lmsData";
import {
  EXAM_CHOICES,
  buildWhatsAppUrl,
  getCourseBanner,
  getShopEditionById,
} from "../data/examCatalogueData";
import {
  classifyPaperKind,
  isDraftOrFiller,
} from "../lib/catalogueFilters";
// import CoursePracticeCard from "./CoursePracticeCard";
import { Lock, CheckCircle2 } from "lucide-react";
import ExamPaperShop from "./ExamPaperShop";
import MaterialPaymentModal from "./MaterialPaymentModal";
import RegistrationFormModal from "./RegistrationFormModal";

const STORAGE_KEY = "pahal-concept-2027-demo";

const DEFAULT_DB = {
  history: [],
  draft: {},
  read: [],
  checks: {},
  marked: [],
  last: null,
};

function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

function chatUrl(
  msg = "Hi Pahal Design, I would like help choosing an exam preparation pack."
) {
  return "https://wa.me/918800226864?text=" + encodeURIComponent(msg);
}

function formatDuration(s) {
  return (
    Math.floor(s / 60)
      .toString()
      .padStart(2, "0") +
    ":" +
    Math.floor(s % 60)
      .toString()
      .padStart(2, "0")
  );
}

export default function PahalTestApp() {
  const [db, setDb] = useState(DEFAULT_DB);
  const [saved, setSaved] = useState(true);
  const [examIdx, setExamIdx] = useState(null);
  const [selectedExamKey, setSelectedExamKey] = useState(null);
  const [selectedDegreeKey, setSelectedDegreeKey] = useState("default");
  const [tab, setTab] = useState(0);
  const [page, setPage] = useState("home");
  const [catalogueLoading, setCatalogueLoading] = useState(true);
  const [expandedTestId, setExpandedTestId] = useState(null);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [yearFilter, setYearFilter] = useState(0);
  const [daily, setDaily] = useState(0);
  const [puzzleAns, setPuzzleAns] = useState(null);
  const [isMobile, setIsMobile] = useState(false);

  // Dynamic DB state (from /api/tests, /api/materials, /api/courses, /api/branches)
  const [liveTests, setLiveTests] = useState(TESTS_DATA);
  const [liveMaterials, setLiveMaterials] = useState(MATERIALS_DATA);
  const [liveCourses, setLiveCourses] = useState(COURSES_DATA);
  const [liveCategories, setLiveCategories] = useState([]);
  const [livePastPapers, setLivePastPapers] = useState([]);
  const [liveBranches, setLiveBranches] = useState([
    "Hauz Khas",
    "Nirman/Preet Vihar",
    "Gurgaon",
    "Lucknow",
  ]);
  const [selectedCategoryObj, setSelectedCategoryObj] = useState(null);
  const [modalCategoryObj, setModalCategoryObj] = useState(null);
  const [selectedCourseObj, setSelectedCourseObj] = useState(null);
  const [selectedTestForEnroll, setSelectedTestForEnroll] = useState(null);
  const [selectedTestForPay, setSelectedTestForPay] = useState(null);
  const [unlockedTests, setUnlockedTests] = useState([]);
  const [selectedMaterialForPay, setSelectedMaterialForPay] = useState(null);
  const [selectedPaperForPay, setSelectedPaperForPay] = useState(null);
  const [unlockedMaterials, setUnlockedMaterials] = useState([]);
  const [unlockedPapers, setUnlockedPapers] = useState([]);
  const [testSearch, setTestSearch] = useState("");
  const [matSearch, setMatSearch] = useState("");

  // Modal state
  const [modalState, setModalState] = useState(null); // { type: 'choose', mode, title } | { type: 'search' }
  const [searchTerm, setSearchTerm] = useState("");

  // Typing text animation for hero headline
  const [typedWord, setTypedWord] = useState("practice.");

  // Test runner state
  const [running, setRunning] = useState(null);
  const [timeLeft, setTimeLeft] = useState(180);

  // Toast message
  const [message, setMessage] = useState("");

  // Brief photo preview
  const [photoUrl, setPhotoUrl] = useState(null);

  const mainRef = useRef(null);
  const popRef = useRef(null);
  const searchInputRef = useRef(null);
  const qtextRef = useRef(null);
  const photoInputRef = useRef(null);
  const noteTimerRef = useRef(null);
  const runningRef = useRef(null);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  // Load persisted progress, daily challenge & live DB records on mount
  useEffect(() => {
    setDaily(Math.floor(Date.now() / 86400000) % 3);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          const merged = { ...DEFAULT_DB, ...parsed };
          setDb(merged);
          setExamIdx(merged.last ?? null);
        }
      }
    } catch {
      setSaved(false);
    }

    try {
      const unlockedRaw = localStorage.getItem("pahal_unlocked_materials");
      if (unlockedRaw) {
        const arr = JSON.parse(unlockedRaw);
        if (Array.isArray(arr)) setUnlockedMaterials(arr.map(String));
      }
      const unlockedTestsRaw = localStorage.getItem("pahal_unlocked_tests");
      if (unlockedTestsRaw) {
        const arr = JSON.parse(unlockedTestsRaw);
        if (Array.isArray(arr)) setUnlockedTests(arr.map(String));
      }
      const unlockedPapersRaw = localStorage.getItem("pahal_unlocked_papers");
      if (unlockedPapersRaw) {
        const arr = JSON.parse(unlockedPapersRaw);
        if (Array.isArray(arr)) setUnlockedPapers(arr.map(String));
      }
    } catch {
      // ignore
    }

    // Restore shareable course/shop route from URL query params
    try {
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get("view");
      const examParam = params.get("exam");
      const degreeParam = params.get("degree") || "default";
      const tabParam = Number(params.get("tab") || 0);
      if (viewParam === "shop") {
        setPage("shop");
      } else if (examParam) {
        const choice = EXAM_CHOICES.find((e) => e.key === examParam);
        if (choice) {
          setSelectedExamKey(choice.key);
          setSelectedDegreeKey(degreeParam);
          setExamIdx(choice.artIdx);
          if (choice.hasDegrees && !params.get("degree")) {
            setPage("select-degree");
          } else {
            setTab(Number.isFinite(tabParam) ? tabParam : 0);
            setPage("hub");
          }
        }
      }
    } catch {
      // ignore URL parsing errors
    }

    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.categories)) setLiveCategories(d.categories);
        if (Array.isArray(d.courses)) {
          setLiveCourses(
            d.courses.filter((c) => !isDraftOrFiller(c.title, c.description))
          );
        }
      })
      .catch(() => {})
      .finally(() => setCatalogueLoading(false));

    fetch("/api/materials")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.materials)) {
          setLiveMaterials(
            d.materials.filter((m) => !isDraftOrFiller(m.title, m.description))
          );
        }
      })
      .catch(() => {});

    fetch("/api/tests")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.tests)) {
          setLiveTests(
            d.tests.filter((t) => !isDraftOrFiller(t.title, t.course))
          );
        }
      })
      .catch(() => {});

    fetch("/api/past-papers")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.pastPapers)) {
          setLivePastPapers(
            d.pastPapers.filter((p) => !isDraftOrFiller(p.title, p.course))
          );
        }
      })
      .catch(() => {});

    fetch("/api/branches")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.branches) && d.branches.length)
          setLiveBranches(d.branches);
      })
      .catch(() => {});

    const mq = window.matchMedia("(max-width:760px)");
    setIsMobile(mq.matches);
    const onMqChange = (ev) => setIsMobile(ev.matches);
    mq.addEventListener("change", onMqChange);
    return () => mq.removeEventListener("change", onMqChange);
  }, []);

  // Typewriter cycle for hero headline
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const words = ["practice."];
    let wordIdx = 0;
    let charIdx = words[0].length;
    let deleting = true;
    let timer;

    const step = () => {
      const target = words[wordIdx];
      if (deleting) {
        charIdx -= 1;
        setTypedWord(target.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % words.length;
          timer = setTimeout(step, 320);
        } else {
          timer = setTimeout(step, 55);
        }
      } else {
        charIdx += 1;
        setTypedWord(target.slice(0, charIdx));
        if (charIdx >= target.length) {
          deleting = true;
          timer = setTimeout(step, 1900);
        } else {
          timer = setTimeout(step, 95);
        }
      }
    };

    timer = setTimeout(step, 1900);
    return () => clearTimeout(timer);
  }, []);

  const persistDb = (nextDb) => {
    setDb(nextDb);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
    } catch {
      setSaved(false);
    }

    try {
      const unlockedRaw = localStorage.getItem("pahal_unlocked_materials");
      if (unlockedRaw) {
        const arr = JSON.parse(unlockedRaw);
        if (Array.isArray(arr)) setUnlockedMaterials(arr.map(String));
      }
      const unlockedTestsRaw = localStorage.getItem("pahal_unlocked_tests");
      if (unlockedTestsRaw) {
        const arr = JSON.parse(unlockedTestsRaw);
        if (Array.isArray(arr)) setUnlockedTests(arr.map(String));
      }
      const unlockedPapersRaw = localStorage.getItem("pahal_unlocked_papers");
      if (unlockedPapersRaw) {
        const arr = JSON.parse(unlockedPapersRaw);
        if (Array.isArray(arr)) setUnlockedPapers(arr.map(String));
      }
    } catch {
      // ignore
    }
  };

  const showNote = (text) => {
    setMessage(text);
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    noteTimerRef.current = setTimeout(() => setMessage(""), 2500);
  };

  // Sync dialog open/close with modalState
  useEffect(() => {
    const dialog = popRef.current;
    if (!dialog) return;
    if (modalState) {
      if (!dialog.open) dialog.showModal();
      if (modalState.type === "search") {
        setTimeout(() => searchInputRef.current?.focus(), 0);
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [modalState]);

  const closeModal = () => {
    setModalCategoryObj(null);
    setModalState(null);
  };

  // Revoke photo object URL when leaving brief
  useEffect(() => {
    if (page !== "brief" && photoUrl) {
      URL.revokeObjectURL(photoUrl);
      setPhotoUrl(null);
    }
  }, [page, photoUrl]);

  const isExamValid = Number.isInteger(examIdx) && examIdx >= 0 && examIdx < 7;

  const navigateTo = (nextPage) => {
    setModalState(null);
    setPage(nextPage);
    setTimeout(() => {
      mainRef.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }, 0);
  };

  const pauseTest = () => {
    const cur = runningRef.current;
    if (!cur) return;
    const left = Math.max(0, Math.ceil((cur.end - Date.now()) / 1000));
    const updatedDraft = {
      ...db.draft,
      [examIdx]: { at: cur.at, left, picks: [...cur.picks] },
    };
    persistDb({ ...db, draft: updatedDraft });
    setRunning(null);
    runningRef.current = null;
  };

  const finishTest = (expired = false) => {
    const cur = runningRef.current;
    if (!cur || !isExamValid) return;
    const left = expired
      ? 0
      : Math.max(0, Math.ceil((cur.end - Date.now()) / 1000));
    const score = material[examIdx].qs.filter(
      (q, n) => q.correct === cur.picks[n]
    ).length;
    const nextHistory = [
      {
        exam: examIdx,
        score,
        picks: [...cur.picks],
        time: 180 - left,
        expired,
      },
      ...db.history,
    ].slice(0, 40);
    const nextDraft = { ...db.draft };
    delete nextDraft[examIdx];
    persistDb({ ...db, history: nextHistory, draft: nextDraft });
    setRunning(null);
    runningRef.current = null;
    setReviewIdx(0);
    navigateTo("review");
  };

  // Timer loop while test is running
  useEffect(() => {
    if (!running || page !== "test") return;
    const id = setInterval(() => {
      const cur = runningRef.current;
      if (!cur) return;
      const left = Math.max(0, Math.ceil((cur.end - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) {
        finishTest(true);
      }
    }, 400);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, page, examIdx]);

  // Save remaining time on pagehide
  useEffect(() => {
    const onPageHide = () => {
      const cur = runningRef.current;
      if (cur && isExamValid) {
        const left = Math.max(1, Math.ceil((cur.end - Date.now()) / 1000));
        const nextDb = {
          ...db,
          draft: {
            ...db.draft,
            [examIdx]: { at: cur.at, left, picks: [...cur.picks] },
          },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextDb));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [db, examIdx, isExamValid]);

  const getCourseArtIdx = (title = "", fallbackIdx = 0) => {
    const t = title.toLowerCase();
    if (/\bnid\b/.test(t)) return 0;
    if (/\bnift\b/.test(t)) return 1;
    if (/\buceed\b/.test(t)) return 2;
    if (/\bceed\b/.test(t)) return 3;
    if (/\bnata\b/.test(t)) return 4;
    if (/\bjee\b/.test(t)) return 5;
    if (/\bbfa\b/.test(t)) return 6;
    return fallbackIdx % 7;
  };

  const matchesCourseItem = (courseTitle, ...fields) => {
    if (!courseTitle) return true;
    const hay = fields.filter(Boolean).join(" ").toLowerCase();
    const normalizedHay = hay.replace(/\./g, "");
    const tokens = courseTitle
      .toLowerCase()
      .trim()
      .split(/[\s(/-]+/)
      .filter(Boolean)
      .map((tok) => tok.replace(/\./g, ""));
    const primary = tokens[0];
    if (!primary) return true;
    const escaped = primary.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (!new RegExp(`\\b${escaped}\\b`, "i").test(normalizedHay)) return false;

    const sub = tokens.find((t) =>
      ["bdes", "mdes", "mfm", "bftech", "mftech", "barch"].includes(t)
    );
    if (sub) {
      const hasBdes = /\bbdes\b/i.test(normalizedHay);
      const hasMdes = /\bmdes\b/i.test(normalizedHay);
      const hasMfm = /\bmfm\b/i.test(normalizedHay);
      const hasBftech = /\bbftech\b/i.test(normalizedHay);
      const hasMftech = /\bmftech\b/i.test(normalizedHay);
      const hasAnyDegree = hasBdes || hasMdes || hasMfm || hasBftech || hasMftech;
      if (sub === "bdes" && hasAnyDegree && !hasBdes) return false;
      if (sub === "mdes" && hasAnyDegree && !hasMdes) return false;
      if (sub === "mfm" && hasAnyDegree && !hasMfm) return false;
      if (sub === "bftech" && hasAnyDegree && !hasBftech) return false;
      if (sub === "mftech" && hasAnyDegree && !hasMftech) return false;
    }
    return true;
  };

  const syncUrl = (nextQuery) => {
    if (typeof window === "undefined") return;
    try {
      const url = new URL(window.location.href);
      url.search = nextQuery ? `?${nextQuery}` : "";
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore history errors
    }
  };

  const setSelectedExam = (i, extra = {}) => {
    setExamIdx(i);
    persistDb({ ...db, last: i, ...extra });
  };

  const openShop = () => {
    if (running) pauseTest();
    syncUrl("view=shop");
    navigateTo("shop");
  };

  const openCourseRoute = (examKey, degreeKey = "default", t = 0) => {
    if (running) pauseTest();
    const banner = getCourseBanner(examKey, degreeKey);
    const matchingCourse =
      liveCourses.find((c) =>
        matchesCourseItem(banner.courseMatch, c.title)
      ) || {
        id: `${examKey}-${degreeKey}`,
        title: banner.courseMatch,
        category: banner.badge,
      };
    setSelectedExamKey(examKey);
    setSelectedDegreeKey(degreeKey);
    setSelectedCourseObj(matchingCourse);
    setSelectedExam(banner.artIdx);
    setTab(t);
    setYearFilter(0);
    const q = new URLSearchParams({
      exam: examKey,
      degree: degreeKey,
      tab: String(t),
    }).toString();
    syncUrl(q);
    navigateTo("hub");
  };

  const openExamChoice = (choice, targetTab = 0) => {
    if (!choice) return;
    if (choice.hasDegrees) {
      if (running) pauseTest();
      setSelectedExamKey(choice.key);
      setSelectedExam(choice.artIdx);
      syncUrl(`exam=${choice.key}`);
      navigateTo("select-degree");
      return;
    }
    openCourseRoute(choice.key, choice.defaultDegree || "default", targetTab);
  };

  const openHub = (i, t = 0, yr = 0, courseObj = null) => {
    if (running) pauseTest();
    const resolvedIdx = courseObj ? getCourseArtIdx(courseObj.title, i) : i;
    const examMap = ["nid", "nift", "uceed", "ceed", "nata", "jee", "bfa"];
    const resolvedExamKey = examMap[resolvedIdx] || "nid";
    const titleNorm = (courseObj?.title || "").toLowerCase().replace(/\./g, "");
    let resolvedDegree =
      resolvedExamKey === "jee" ? "barch" : "default";
    if (resolvedExamKey === "nid") {
      resolvedDegree = /\bmdes\b/.test(titleNorm) ? "mdes" : "bdes";
    } else if (resolvedExamKey === "nift") {
      if (/\bmdes\b/.test(titleNorm)) resolvedDegree = "mdes";
      else if (/\bmfm\b/.test(titleNorm)) resolvedDegree = "mfm";
      else resolvedDegree = "bdes";
    }
    setSelectedExamKey(resolvedExamKey);
    setSelectedDegreeKey(resolvedDegree);
    setSelectedCourseObj(courseObj);
    setSelectedExam(resolvedIdx);
    setTab(t);
    setYearFilter(yr);
    syncUrl(
      new URLSearchParams({
        exam: resolvedExamKey,
        degree: resolvedDegree,
        tab: String(t),
      }).toString()
    );
    navigateTo("hub");
  };

  const startTest = (i) => {
    if (running && examIdx !== i) pauseTest();
    const existing = db.draft[i] || {
      at: 0,
      left: 180,
      picks: [null, null, null],
    };
    const nextDraft = { ...db.draft, [i]: existing };
    setSelectedExam(i, { draft: nextDraft });
    const session = {
      ...existing,
      picks: [...existing.picks],
      end: Date.now() + existing.left * 1000,
    };
    setRunning(session);
    runningRef.current = session;
    setTimeLeft(existing.left);
    navigateTo("test");
  };

  const openLesson = (i) => {
    if (running) pauseTest();
    setSelectedExam(i);
    navigateTo("lesson");
  };

  const openBrief = (i) => {
    if (running) pauseTest();
    setSelectedExam(i);
    navigateTo("brief");
  };

  const openReview = (idx) => {
    if (running) pauseTest();
    const h = db.history[idx];
    if (!h) {
      navigateTo("prep");
      return;
    }
    setSelectedExam(h.exam);
    setReviewIdx(idx);
    navigateTo("review");
  };

  const openPrep = () => {
    if (running) pauseTest();
    navigateTo("prep");
  };

  const openChoose = (mode = "hub:0", prompt = "Choose your exam") => {
    setModalState({ type: "choose", mode, title: prompt });
  };

  const openSearch = () => {
    setSearchTerm("");
    setModalState({ type: "search" });
  };

  const handleAction = (actStr) => {
    const [op, ...rest] = actStr.split(":");
    const a = Number(rest[0]);
    const b = Number(rest[1]);

    if (op === "home") {
      if (running) pauseTest();
      syncUrl("");
      navigateTo("home");
    } else if (op === "shop") {
      openShop();
    } else if (op === "prep" || op === "pause") {
      openPrep();
    } else if (op === "choose") {
      openChoose("hub:0", "Choose your exam");
    } else if (op === "switch") {
      openChoose(`hub:${tab}`, "Choose your exam");
    } else if (op === "search") {
      openSearch();
    } else if (op === "free") {
      openChoose("start", "Choose a free mini test");
    } else if (op === "pickdraw") {
      openChoose("brief", "Choose a drawing brief");
    } else if (op === "pickpapers") {
      openChoose("hub:2", "Find past papers");
    } else if (op === "hub") {
      openHub(b, a);
    } else if (op === "section") {
      if (isExamValid) openHub(examIdx, a);
      else openChoose(`hub:${a}`, `${sections[a]} by exam`);
    } else if (op === "start") {
      startTest(a);
    } else if (op === "review") {
      openReview(a);
    } else if (op === "brief") {
      openBrief(a);
    } else if (op === "lesson") {
      openLesson(a);
    } else if (op === "yr") {
      openHub(b, 2, a);
    }
  };

  const toggleSavePaper = (paperId) => {
    const id = `pp-${paperId}`;
    const idx = db.marked.indexOf(id);
    const nextMarked = [...db.marked];
    if (idx === -1) nextMarked.push(id);
    else nextMarked.splice(idx, 1);
    persistDb({ ...db, marked: nextMarked });
    showNote(idx === -1 ? "Saved in My Prep" : "Removed from My Prep");
  };

  const markLessonComplete = () => {
    if (!db.read.includes(examIdx)) {
      persistDb({ ...db, read: [...db.read, examIdx] });
    }
    openPrep();
  };

  const toggleCheck = (n, checked) => {
    const current = db.checks[examIdx] || [false, false, false];
    const next = [...current];
    next[n] = checked;
    persistDb({ ...db, checks: { ...db.checks, [examIdx]: next } });
  };

  const handlePhotoChange = (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const selectAnswer = (choiceIdx) => {
    if (!running) return;
    const nextPicks = [...running.picks];
    nextPicks[running.at] = choiceIdx;
    const updatedRunning = { ...running, picks: nextPicks };
    setRunning(updatedRunning);
    runningRef.current = updatedRunning;
    const left = Math.max(0, Math.ceil((running.end - Date.now()) / 1000));
    persistDb({
      ...db,
      draft: {
        ...db.draft,
        [examIdx]: { at: running.at, left, picks: nextPicks },
      },
    });
  };

  const stepQuestion = (delta) => {
    if (!running) return;
    if (delta === 1 && running.at === 2) {
      finishTest(false);
      return;
    }
    const nextAt = running.at + delta;
    const updatedRunning = { ...running, at: nextAt };
    setRunning(updatedRunning);
    runningRef.current = updatedRunning;
    const left = Math.max(0, Math.ceil((running.end - Date.now()) / 1000));
    persistDb({
      ...db,
      draft: {
        ...db.draft,
        [examIdx]: { at: nextAt, left, picks: [...running.picks] },
      },
    });
    setTimeout(() => qtextRef.current?.focus({ preventScroll: true }), 0);
  };

  // Daily challenge data
  const puzzleAnswer = [10, 11, 9][daily];
  const puzzleExplain = ["6 + 3 + 1", "6 + 4 + 1", "6 + 3"][daily];

  // Search results
  const getSearchHits = () => {
    const words = searchTerm.toLowerCase().trim().split(/\s+/);
    const hits = [];
    exams.forEach((x, i) => {
      const m = material[i];
      const options = [
        [
          "hub:0",
          `${m.topic} · Free test`,
          `${m.qs.map((q) => q.skill).join(" ")} quiz mock design test series`,
        ],
        [
          "hub:1",
          m.lesson.title,
          `study material notes lesson ${m.lesson.steps.join(" ")}`,
        ],
        [
          "hub:2",
          i === 6 ? "BFA papers in the study kit" : "Past papers",
          `exam papers previous year ${papers[i].flat().join(" ")}`,
        ],
        ["brief", "Sketch exercise", m.brief],
      ];
      for (const [mode, label, extra] of options) {
        const hay = `${x} ${type[i]} ${detail[i]} ${label} ${extra}`.toLowerCase();
        if (words.every((w) => hay.includes(w))) {
          const yr =
            mode === "hub:2" &&
            words.find((w) => papers[i].some((p) => String(p[0]) === w));
          hits.push({
            exam: i,
            act: `${yr ? `yr:${yr}` : mode}:${i}`,
            sub: `${label}${yr ? ` · ${yr}` : ""}`,
          });
          if (!words[0]) break;
        }
      }
    });
    return hits;
  };

  const handlePaperUnlocked = (paperId) => {
    const idStr = String(paperId);
    setUnlockedPapers((prev) => {
      if (prev.includes(idStr)) return prev;
      const next = [...prev, idStr];
      try {
        localStorage.setItem("pahal_unlocked_papers", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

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

  const renderTestSeriesTable = (list) => (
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
          {list.map((test) => {
            const isExpanded = expandedTestId === test.id;
            const price = Number(test.price || 0);
            const isPaid = price > 0;
            const isUnlocked = !isPaid || unlockedTests.includes(String(test.id));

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
                      <div>
                        <b>Feedback:</b>{" "}
                        {test.feedbackDetails ||
                          "Instant score + detailed solution key"}
                      </div>
                      {test.description && (
                        <div className="mt-1">{test.description}</div>
                      )}
                    </div>
                  )}
                </td>

                <td className="py-4 px-4 text-xs text-[#56595e] whitespace-nowrap">
                  <div>
                    <b className="text-[#191a1c]">{test.testsCount}</b>{" "}
                    {test.testsCount === 1 ? "test" : "tests"} •{" "}
                    <b className="text-[#191a1c]">{test.questionsCount}</b> Qs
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
                        className="btn hot"
                        style={{
                          minHeight: "36px",
                          padding: "7px 14px",
                          fontSize: "0.82rem",
                        }}
                        onClick={() => setSelectedTestForPay(test)}
                      >
                        <Lock size={14} /> Unlock &amp; Pay →
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn hot"
                        style={{
                          minHeight: "36px",
                          padding: "7px 14px",
                          fontSize: "0.82rem",
                        }}
                        onClick={() => setSelectedTestForEnroll(test)}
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
        {list.map((test) => {
          const isExpanded = expandedTestId === test.id;
          const price = Number(test.price || 0);
          const isPaid = price > 0;
          const isUnlocked = !isPaid || unlockedTests.includes(String(test.id));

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
                  {test.testsCount} {test.testsCount === 1 ? "test" : "tests"} •{" "}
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
                  onClick={() => setExpandedTestId(isExpanded ? null : test.id)}
                >
                  {isExpanded ? "Hide" : "Details"}
                </button>
                {!isUnlocked ? (
                  <button
                    type="button"
                    className="btn hot flex-1"
                    style={{
                      minHeight: "36px",
                      padding: "7px 14px",
                      fontSize: "0.82rem",
                    }}
                    onClick={() => setSelectedTestForPay(test)}
                  >
                    <Lock size={14} /> Unlock &amp; Pay →
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn hot flex-1"
                    style={{
                      minHeight: "36px",
                      padding: "7px 14px",
                      fontSize: "0.82rem",
                    }}
                    onClick={() => setSelectedTestForEnroll(test)}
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
  );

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

  const renderMaterialCard = (m, idx) => {
    const tint = ["orange", "lav", "mint"][idx % 3];
    const iconBg =
      tint === "orange"
        ? "bg-[#ffebdc] text-[#973908]"
        : tint === "lav"
        ? "bg-[#edeaff] text-[#443583]"
        : "bg-[#e0f6e8] text-[#126040]";
    const iconName = m.icon === "video" ? "clock" : m.icon === "book-open" ? "book" : "doc";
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
                {!isUnlocked ? <Lock size={17} /> : <Icon name={iconName} size={18} />}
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
  };

  const getCoursesForCategory = (cat) => {
    if (!cat) return liveCourses;
    const byId = liveCourses.filter(
      (c) => c.courseCategoryId && String(c.courseCategoryId) === String(cat.id)
    );
    if (byId.length > 0) return byId;
    return liveCourses.filter((c) => matchesCourseItem(cat.name, c.title));
  };

  const examSectionNode = (
    <section className={isMobile ? "examsection" : "wrap examsection"}>
      <h2>Choose your exam</h2>
      {catalogueLoading ? (
        <div className="tiles" aria-label="Loading design and architecture exams">
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="tile skeleton-box"
              style={{ minHeight: "136px", borderColor: "var(--line)" }}
              aria-hidden="true"
            />
          ))}
        </div>
      ) : (
        <div className="tiles">
          {EXAM_CHOICES.map((choice) => (
            <button
              key={choice.key}
              type="button"
              className="tile"
              onClick={() => openExamChoice(choice)}
            >
              <img
                src={choice.logo}
                alt={choice.name}
                className="art"
                style={{
                  width: "72px",
                  height: "52px",
                  objectFit: "contain",
                }}
              />
              {choice.name}
              <small>{choice.subtitle}</small>
            </button>
          ))}
        </div>
      )}
    </section>
  );

  const firstHistory = db.history[0];
  const hasActiveDraft = isExamValid && db.draft[examIdx];
  const heroCtaLabel = hasActiveDraft ? "Resume test" : "Take a free test";

  const filteredHomeTests = liveTests.filter((t) => {
    const q = testSearch.trim().toLowerCase();
    return (
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.course.toLowerCase().includes(q)
    );
  });

  const filteredHomeMaterials = liveMaterials.filter((m) => {
    const q = matSearch.trim().toLowerCase();
    return (
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <header>
        <div className="wrap bar">
          <button
            id="logo"
            type="button"
            aria-label="Pahal Test home"
            onClick={() => handleAction("home")}
          >
            <img src="/pahal-logo.png" alt="Discover yourself at PAHAL" />
          </button>

          <nav id="topNav" aria-label="Main">
            <button type="button" onClick={() => handleAction("choose")}>
              Exams <Icon name="down" size={16} />
            </button>
            <button type="button" onClick={() => handleAction("section:0")}>
              Test series
            </button>
            <button type="button" onClick={() => handleAction("section:1")}>
              Study material
            </button>
            <button type="button" onClick={() => handleAction("section:2")}>
              Past papers
            </button>
            <button type="button" onClick={() => handleAction("shop")}>
              Buy papers
            </button>
          </nav>

          <div className="tools">
            <button
              id="search"
              type="button"
              aria-label="Search"
              onClick={openSearch}
            >
              <Icon name="search" size={23} />
            </button>
            <a
              href="https://student.pahaldesign.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{ minHeight: "42px", padding: "8px 14px", fontSize: "0.9rem" }}
            >
              Student Portal
            </a>
            {/* <button
              id="mine"
              type="button"
              className="btn dark"
              onClick={openPrep}
            >
              <Icon name="user" size={18} /> My Prep
            </button> */}
          </div>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        {page === "home" && (
          <>
            <div className="hero">
              <div className="wrap heroInner">
                <div>
                  <div className="kicker">
                    <span className="star" aria-hidden="true">
                      ✳
                    </span>{" "}
                    Pahal Test &nbsp; / &nbsp; 2027
                  </div>
                  <h1>
                    Great design
                    <br />
                    takes{" "}
                    <em>
                      {typedWord || "\u200B"}
                      <span className="typing-caret" aria-hidden="true" />
                      <svg aria-hidden="true" viewBox="0 0 300 18">
                        <path
                          d="M3 14Q92 -2 295 8M74 17Q150 8 225 12"
                          fill="none"
                          stroke="#ff8c48"
                          strokeWidth="4"
                          strokeLinecap="round"
                        />
                      </svg>
                    </em>
                  </h1>
                  <p className="lead">
                    Mock tests, study material and past papers for design,
                    architecture and fine arts entrance exams.
                  </p>
                  <div className="actions">
                    <button
                      type="button"
                      className="btn hot"
                      onClick={() =>
                        handleAction(
                          hasActiveDraft ? `start:${examIdx}` : "free"
                        )
                      }
                    >
                      <Icon name="clock" size={20} />
                      {heroCtaLabel}
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={openShop}
                    >
                      Buy exam papers →
                    </button>
                  </div>
                </div>

                {isMobile && examSectionNode}

                <div className="pad">
                  <svg
                    className="rays"
                    aria-hidden="true"
                    viewBox="0 0 60 65"
                  >
                    <path
                      d="M12 19 44 37M4 51l28 1M44 4l9 21"
                      stroke="#262421"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="paper">
                    <span className="tape" />
                    <div className="spread">
                      <b className="flex">
                        <Icon name="flash" size={20} />
                        Daily challenge
                      </b>
                      <span className="chip">Spatial reasoning</span>
                    </div>
                    <div id="puzzle" className="task" aria-live="polite">
                      <span
                        dangerouslySetInnerHTML={{ __html: towerSvg(daily) }}
                      />
                      {puzzleAns ? (
                        <div className="reply">
                          <h3>
                            {puzzleAns === puzzleAnswer
                              ? "Correct!"
                              : `It’s ${puzzleAnswer} cubes.`}
                          </h3>
                          <p>
                            Count each layer from the base up, including hidden
                            cubes. {puzzleExplain} = {puzzleAnswer}.
                          </p>
                          <button
                            type="button"
                            className="inline"
                            onClick={() => {
                              setDaily((d) => (d + 1) % 3);
                              setPuzzleAns(null);
                            }}
                          >
                            Try another
                          </button>
                        </div>
                      ) : (
                        <div>
                          <h3>How many cubes are in this solid stack?</h3>
                          <div className="choices">
                            {[8, 9, 10, 11].map((x) => (
                              <button
                                key={x}
                                type="button"
                                onClick={() => setPuzzleAns(x)}
                              >
                                {x}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <span dangerouslySetInnerHTML={{ __html: pencilSvg }} />
                </div>
              </div>
            </div>

            {!isMobile && examSectionNode}

            {/* Dynamic Test Series Section (Live from DB) */}
            <section className="choose" style={{ borderTop: "1px solid var(--line)" }}>
              <div className="wrap">
              <div className="spread" style={{ marginBottom: "18px", gap: "16px" }}>
                <div>
                  <span className="chip orange" style={{ marginBottom: "10px" }}>
                    Live Test Series
                  </span>
                  <h2>Online Test Series</h2>
                  <p style={{ marginTop: "6px" }}>
                    Active test series from Pahal Design. Enroll directly to get started.
                  </p>
                </div>
                <div className="actions">
                  <input
                    type="search"
                    value={testSearch}
                    onChange={(e) => setTestSearch(e.target.value)}
                    placeholder="Search test series..."
                    aria-label="Search live test series"
                    style={{ width: "240px", minHeight: "44px", padding: "9px 14px" }}
                  />
                  <Link href="/tests" className="btn">
                    View all →
                  </Link>
                </div>
              </div>

              {filteredHomeTests.length > 0 && (
                <div style={{ marginTop: "18px" }}>
                  {renderTestSeriesTable(filteredHomeTests)}
                </div>
              )}
              {filteredHomeTests.length === 0 && (
                <p className="meta" style={{ marginTop: "16px" }}>
                  No active test series matched your search.
                </p>
              )}
              </div>
            </section>

            {/* Dynamic Study Material Section (Live from DB) */}
            <section className="wrap section">
                <div className="spread" style={{ marginBottom: "18px", gap: "16px" }}>
                  <div>
                    <span className="chip lav" style={{ marginBottom: "10px" }}>
                      Curated Resources
                    </span>
                    <h2>Study Material &amp; Notes</h2>
                    <p style={{ marginTop: "6px" }}>
                      Downloadable PDFs, DPPs, and subject-wise material from Pahal Design.
                    </p>
                  </div>
                  <div className="actions">
                    <input
                      type="search"
                      value={matSearch}
                      onChange={(e) => setMatSearch(e.target.value)}
                      placeholder="Search study material..."
                      aria-label="Search live study material"
                      style={{ width: "240px", minHeight: "44px", padding: "9px 14px" }}
                    />
                    <Link href="/materials" className="btn">
                      View all →
                    </Link>
                  </div>
                </div>

                <div className="cards" style={{ marginTop: "18px" }}>
                  {filteredHomeMaterials
                    .slice(0, 6)
                    .map((m, idx) => renderMaterialCard(m, idx))}
                </div>
                {filteredHomeMaterials.length === 0 && (
                  <p className="meta" style={{ marginTop: "16px" }}>
                    No study material matched your search.
                  </p>
                )}
            </section>
          </>
        )}

        {page === "shop" && (
          <ExamPaperShop
            onBack={() => handleAction("home")}
            onSelectCourse={(examKey, degreeKey) =>
              openCourseRoute(examKey, degreeKey, 0)
            }
          />
        )}

        {page === "select-degree" && (() => {
          const choice =
            EXAM_CHOICES.find((e) => e.key === selectedExamKey) ||
            EXAM_CHOICES[0];
          const prompt = choice.degreePrompt;
          if (!prompt) return null;

          return (
            <section className="wrap section">
              <div
                className="spread"
                style={{ marginBottom: "18px", gap: "12px", flexWrap: "wrap" }}
              >
                <button
                  type="button"
                  className="btn"
                  style={{ minHeight: "44px" }}
                  onClick={() => handleAction("home")}
                >
                  ← All Exams
                </button>
                <span className="meta">
                  Choose a degree so you reach the right course without scrolling
                  past other programmes
                </span>
              </div>

              <div className="course-banner">
                <div>
                  <div className="course-banner-head">
                    <img
                      src={choice.logo}
                      alt={choice.name}
                      className="course-banner-logo"
                    />
                    <span className="chip orange">{prompt.badge}</span>
                  </div>
                  <h1>
                    {prompt.headlineStart}{" "}
                    <em>{prompt.headlineEm}</em>
                  </h1>
                  <p
                    style={{
                      fontSize: "1.02rem",
                      color: "var(--muted)",
                      maxWidth: "520px",
                      marginBottom: "18px",
                    }}
                  >
                    {prompt.copy}
                  </p>
                  <div className="actions">
                    {prompt.degrees.map((deg) => (
                      <button
                        key={deg.key}
                        type="button"
                        className="btn dark"
                        style={{ minHeight: "44px" }}
                        onClick={() => openCourseRoute(choice.key, deg.key, 0)}
                      >
                        {deg.label} →
                      </button>
                    ))}
                  </div>
                </div>

                {!isMobile && (
                  <div className="course-banner-art">
                    <span
                      dangerouslySetInnerHTML={{
                        __html: examArtSvg(choice.artIdx),
                      }}
                    />
                  </div>
                )}
              </div>

              <p className="meta" style={{ marginTop: "14px" }}>
                {prompt.note}
              </p>
            </section>
          );
        })()}

        {page === "hub" && isExamValid && (() => {
          const examKey =
            selectedExamKey ||
            ["nid", "nift", "uceed", "ceed", "nata", "jee", "bfa"][examIdx] ||
            "nid";
          const banner = getCourseBanner(examKey, selectedDegreeKey);
          const shopEdition = getShopEditionById(banner.shopEditionId);
          const activeCourseTitle =
            selectedCourseObj?.title || banner.courseMatch || exams[examIdx];
          const activeCourseSub =
            banner.badge || selectedCourseObj?.category || detail[examIdx];
          const activeArtIdx = banner.artIdx ?? getCourseArtIdx(activeCourseTitle, examIdx);

          const courseTests = liveTests.filter(
            (t) =>
              !isDraftOrFiller(t.title, t.course) &&
              matchesCourseItem(activeCourseTitle, t.course, t.courseName, t.title)
          );
          const courseMaterials = liveMaterials.filter(
            (m) =>
              !isDraftOrFiller(m.title, m.description) &&
              matchesCourseItem(
                activeCourseTitle,
                m.courseName,
                m.batchName,
                m.subject,
                m.title
              )
          );
          const generalNiftMaterials =
            examKey === "nift"
              ? liveMaterials.filter((m) => {
                  if (isDraftOrFiller(m.title, m.description)) return false;
                  const hay = `${m.courseName} ${m.batchName} ${m.subject} ${m.title}`
                    .toLowerCase()
                    .replace(/\./g, "");
                  const isNift = /\bnift\b/.test(hay);
                  const hasSpecificDegree = /\b(bdes|mdes|mfm|bftech|mftech)\b/.test(hay);
                  return isNift && !hasSpecificDegree;
                })
              : [];

          const copyShareableLink = () => {
            if (typeof window === "undefined") return;
            const url = window.location.href;
            if (navigator.clipboard?.writeText) {
              navigator.clipboard.writeText(url).then(
                () => showNote("Shareable course link copied"),
                () => showNote("Share link ready in address bar")
              );
            } else {
              showNote("Share link ready in address bar");
            }
          };

          return (
            <>
              <div className="band">
                <div className="wrap">
                  <div
                    className="spread"
                    style={{ marginBottom: "16px", gap: "12px", flexWrap: "wrap" }}
                  >
                    <div className="flex" style={{ gap: "10px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn"
                        style={{ minHeight: "44px" }}
                        onClick={() => handleAction("home")}
                      >
                        ← All Exams
                      </button>
                      <span className="chip orange">{activeCourseSub}</span>
                    </div>
                    <div className="flex" style={{ gap: "10px", flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn"
                        style={{ minHeight: "44px" }}
                        onClick={copyShareableLink}
                      >
                        Copy course link
                      </button>
                      <button
                        type="button"
                        className="btn"
                        style={{ minHeight: "44px" }}
                        onClick={() => handleAction("switch")}
                      >
                        Switch course <Icon name="down" size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Tailored Course Banner (Pages 4–9) */}
                  <div className="course-banner">
                    <div>
                      <div className="course-banner-head">
                        <img
                          src={banner.logo}
                          alt={banner.badge}
                          className="course-banner-logo"
                        />
                        <span style={{ fontWeight: 700, fontSize: "0.92rem" }}>
                          {banner.badge}
                        </span>
                      </div>
                      <h1>
                        {banner.headlineStart}{" "}
                        <em>{banner.headlineEm}</em>
                      </h1>
                      <p
                        style={{
                          fontSize: "1rem",
                          color: "var(--muted)",
                          maxWidth: "520px",
                          marginBottom: "16px",
                        }}
                      >
                        {banner.copy}
                      </p>
                      <div className="actions">
                        <button
                          type="button"
                          className="btn dark"
                          style={{ minHeight: "44px" }}
                          onClick={() => {
                            if (banner.ctaAction === "tests") {
                              setTab(0);
                              syncUrl(
                                new URLSearchParams({
                                  exam: examKey,
                                  degree: selectedDegreeKey,
                                  tab: "0",
                                }).toString()
                              );
                              document
                                .getElementById("contents")
                                ?.scrollIntoView({ behavior: "smooth" });
                            } else {
                              setTab(0);
                              document
                                .getElementById("practice-first-action")
                                ?.scrollIntoView({ behavior: "smooth" });
                            }
                          }}
                        >
                          {banner.ctaLabel} →
                        </button>
                        {/* <button
                          type="button"
                          className="btn"
                          style={{ minHeight: "44px" }}
                          onClick={() => startTest(activeArtIdx)}
                        >
                          {db.draft[activeArtIdx]
                            ? "Resume 3-Q test"
                            : "Take free 3-Q test"}
                        </button> */}
                      </div>
                    </div>

                    <div className="course-banner-art">
                      <span
                        dangerouslySetInnerHTML={{
                          __html: examArtSvg(activeArtIdx),
                        }}
                      />
                    </div>
                  </div>

                  {/* Matching Printed Edition (Years, Price & Delivery Fee) */}
                  {shopEdition && (
                    <div
                      className="box"
                      style={{
                        marginTop: "16px",
                        padding: "14px 18px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        flexWrap: "wrap",
                        background: "#fff",
                      }}
                    >
                      <div>
                        <span
                          className="meta"
                          style={{ fontSize: "0.78rem", display: "block" }}
                        >
                          PRINTED EDITION · PAID COLLECTION
                        </span>
                        <b>{shopEdition.name}</b> ({shopEdition.years}) •{" "}
                        <b style={{ color: "#c84b14" }}>{shopEdition.price}</b>{" "}
                        <span className="meta">· {shopEdition.delivery}</span>
                      </div>
                      <div className="flex" style={{ gap: "10px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ minHeight: "44px" }}
                          onClick={openShop}
                        >
                          Full paper shop
                        </button>
                        <a
                          href={buildWhatsAppUrl(
                            `Hi Pahal Design, I want to order ${shopEdition.name} (${shopEdition.years}) at ${shopEdition.price} (${shopEdition.delivery}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn hot"
                          style={{ minHeight: "44px" }}
                        >
                          {shopEdition.ctaLabel} on WhatsApp →
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="tabs">
                    {sections.map((sec, n) => (
                      <button
                        key={sec}
                        type="button"
                        aria-pressed={n === tab}
                        aria-label={sec}
                        onClick={() => {
                          setTab(n);
                          setYearFilter(0);
                          syncUrl(
                            new URLSearchParams({
                              exam: examKey,
                              degree: selectedDegreeKey,
                              tab: String(n),
                            }).toString()
                          );
                        }}
                      >
                        <Icon name={symbols[n]} size={19} />
                        {n === 0 ? (
                          <>
                            Test<span className="full">&nbsp;series</span>
                          </>
                        ) : n === 1 ? (
                          <>
                            Study<span className="full">&nbsp;material</span>
                          </>
                        ) : (
                          sec
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <section className="wrap section" id="contents">
                {tab === 0 && (
                  <>
                    {/* <div id="practice-first-action">
                      <CoursePracticeCard
                        banner={banner}
                        onTakeMiniTest={() => startTest(activeArtIdx)}
                      />
                    </div> */}

                    <div className="spread" style={{ marginBottom: "18px", gap: "12px" }}>
                      <div>
                        <h2>{activeCourseTitle} Test Series</h2>
                        <p style={{ marginTop: "6px" }}>
                          Active test series available for {activeCourseTitle}.
                        </p>
                      </div>
                      <Link href="/tests" className="btn">
                        All test series →
                      </Link>
                    </div>

                    {courseTests.length > 0 ? (
                      <div style={{ marginTop: "18px" }}>
                        {renderTestSeriesTable(courseTests)}
                      </div>
                    ) : (
                      <div className="box" style={{ marginTop: "18px" }}>
                        <p style={{ margin: 0 }}>
                          No active full-length test series is currently listed
                          for <b>{activeCourseTitle}</b>. Start with the{" "}
                          <b>{banner.activityTitle}</b> or the{" "}
                          <b>free 3-question mini test</b> above.
                        </p>
                      </div>
                    )}
                  </>
                )}

                {tab === 1 && (
                  <>
                    <div className="spread" style={{ marginBottom: "18px", gap: "12px" }}>
                      <div>
                        <h2>{activeCourseTitle} Study Material</h2>
                        <p style={{ marginTop: "6px" }}>
                          Downloadable study material assigned to {activeCourseTitle} batches.
                        </p>
                      </div>
                      <Link href="/materials" className="btn">
                        All study material →
                      </Link>
                    </div>

                    {courseMaterials.length > 0 ? (
                      <div className="cards" style={{ marginTop: "18px" }}>
                        {courseMaterials.map((m, idx) =>
                          renderMaterialCard(m, idx)
                        )}
                      </div>
                    ) : (
                      <div className="box" style={{ marginTop: "18px" }}>
                        <p style={{ margin: 0 }}>
                          No study material assigned to{" "}
                          <b>{activeCourseTitle}</b> batches yet. You can try
                          the free lesson{" "}
                          <button
                            type="button"
                            className="textlink"
                            onClick={() => openLesson(activeArtIdx)}
                          >
                            “{material[activeArtIdx].lesson.title}”
                          </button>
                          .
                        </p>
                      </div>
                    )}

                    {generalNiftMaterials.length > 0 && (
                      <div style={{ marginTop: "32px" }}>
                        <h3 style={{ marginBottom: "6px" }}>
                          General NIFT Resources (Shared across degrees)
                        </h3>
                        <p className="meta" style={{ marginBottom: "14px" }}>
                          Shared NIFT study material kept separate from{" "}
                          {activeCourseTitle}-specific files.
                        </p>
                        <div className="cards">
                          {generalNiftMaterials.map((m, idx) =>
                            renderMaterialCard(m, idx)
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

              {tab === 2 &&
                (() => {
                  const coursePapers = livePastPapers.filter(
                    (p) =>
                      !isDraftOrFiller(p.title, p.course) &&
                      matchesCourseItem(activeCourseTitle, p.course, p.title)
                  );
                  const years = [
                    ...new Set(
                      coursePapers.map((p) => p.year).filter(Boolean)
                    ),
                  ].sort((a, b) => b - a);
                  const visiblePapers = yearFilter
                    ? coursePapers.filter((p) => p.year === yearFilter)
                    : coursePapers;

                  return (
                    <>
                      <div className="spread">
                        <div>
                          <h2>{activeCourseTitle} Free Past Papers</h2>
                          <p style={{ marginTop: "6px" }}>
                            Free previous-year papers, reconstructions, and
                            sample mocks for {activeCourseTitle} (kept separate
                            from paid printed editions).
                          </p>
                        </div>
                        {years.length > 0 && (
                          <label className="pick">
                            <select
                              id="year"
                              aria-label="Filter by year"
                              value={yearFilter}
                              onChange={(ev) =>
                                setYearFilter(Number(ev.target.value))
                              }
                            >
                              <option value={0}>All years</option>
                              {years.map((y) => (
                                <option key={y} value={y}>
                                  {y}
                                </option>
                              ))}
                            </select>
                            <Icon name="down" size={18} />
                          </label>
                        )}
                      </div>

                      {visiblePapers.length > 0 ? (
                        <div className="mt-5 rounded-[16px] border border-[#dededb] bg-white overflow-hidden">
                          <table className="hidden md:table w-full text-left border-collapse">
                            <thead>
                              <tr className="border-b border-[#dededb] bg-[#fcf9f1] text-[11px] font-bold uppercase tracking-wider text-[#56595e]">
                                <th className="py-3.5 px-5 w-24">Year</th>
                                <th className="py-3.5 px-4">Paper Title</th>
                                <th className="py-3.5 px-4 w-40">Type</th>
                                <th className="py-3.5 px-4 w-28">Price</th>
                                <th className="py-3.5 px-5 text-right w-60">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[#ebe6db]">
                              {visiblePapers.map((p) => {
                                const kind = p.paperKind || classifyPaperKind(p.title);
                                const price = Number(p.price || 0);
                                const isPaid = price > 0;
                                const isUnlocked =
                                  !isPaid || unlockedPapers.includes(String(p.id));
                                return (
                                  <tr
                                    key={p.id}
                                    className="transition-colors hover:bg-[#fcf9f1]/70 align-middle"
                                  >
                                    <td className="py-4 px-5 whitespace-nowrap">
                                      <span
                                        className="chip orange"
                                        style={{ fontSize: "0.78rem", padding: "5px 10px" }}
                                      >
                                        {p.year || "PYQ"}
                                      </span>
                                    </td>
                                    <td className="py-4 px-4">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-[1rem] font-bold text-[#191a1c]">
                                          {p.title}
                                        </span>
                                        {!isUnlocked && (
                                          <span className="inline-flex items-center gap-1 rounded-md bg-[#ffebdc] px-2 py-0.5 text-[11px] font-bold text-[#973908]">
                                            <Lock size={11} /> Locked
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-[#56595e] mt-0.5">
                                        {activeCourseTitle} •{" "}
                                        {isPaid ? "Paid Digital PDF" : "Free Digital PDF"}
                                      </div>
                                    </td>
                                    <td className="py-4 px-4 whitespace-nowrap">
                                      <span
                                        className={`chip ${
                                          kind === "Mock"
                                            ? "lav"
                                            : kind === "Reconstruction"
                                            ? "mint"
                                            : ""
                                        }`}
                                        style={{ fontSize: "0.75rem", padding: "5px 10px" }}
                                      >
                                        {kind}
                                      </span>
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
                                        {!isUnlocked ? (
                                          <button
                                            type="button"
                                            className="btn hot"
                                            style={{
                                              minHeight: "36px",
                                              padding: "7px 14px",
                                              fontSize: "0.82rem",
                                            }}
                                            onClick={() => setSelectedPaperForPay(p)}
                                          >
                                            <Lock size={14} /> Unlock &amp; Pay →
                                          </button>
                                        ) : p.pdf ? (
                                          <a
                                            className="btn hot"
                                            href={p.pdf}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                              minHeight: "36px",
                                              padding: "7px 14px",
                                              fontSize: "0.82rem",
                                            }}
                                          >
                                            Open PDF →
                                          </a>
                                        ) : (
                                          <span className="meta" style={{ fontSize: "0.8rem" }}>
                                            PDF Unavailable
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>

                          <div className="md:hidden divide-y divide-[#ebe6db]">
                            {visiblePapers.map((p) => {
                              const kind = p.paperKind || classifyPaperKind(p.title);
                              const price = Number(p.price || 0);
                              const isPaid = price > 0;
                              const isUnlocked =
                                !isPaid || unlockedPapers.includes(String(p.id));
                              return (
                                <div key={p.id} className="p-4 flex flex-col gap-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className="chip orange"
                                        style={{ fontSize: "0.75rem", padding: "4px 9px" }}
                                      >
                                        {p.year || "PYQ"}
                                      </span>
                                      <span
                                        className={`chip ${
                                          kind === "Mock"
                                            ? "lav"
                                            : kind === "Reconstruction"
                                            ? "mint"
                                            : ""
                                        }`}
                                        style={{ fontSize: "0.72rem", padding: "4px 9px" }}
                                      >
                                        {kind}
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
                                    <div className="text-base font-bold text-[#191a1c]">
                                      {p.title}
                                    </div>
                                    <div className="text-xs text-[#56595e] mt-0.5">
                                      {activeCourseTitle} •{" "}
                                      {isPaid ? "Paid Digital PDF" : "Free Digital PDF"}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    {!isUnlocked ? (
                                      <button
                                        type="button"
                                        className="btn hot flex-1"
                                        style={{ minHeight: "36px", padding: "7px 14px", fontSize: "0.82rem" }}
                                        onClick={() => setSelectedPaperForPay(p)}
                                      >
                                        <Lock size={14} /> Unlock &amp; Pay →
                                      </button>
                                    ) : p.pdf ? (
                                      <a
                                        className="btn hot flex-1"
                                        href={p.pdf}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ minHeight: "36px", padding: "7px 14px", fontSize: "0.82rem" }}
                                      >
                                        Open PDF →
                                      </a>
                                    ) : (
                                      <span className="meta text-xs">PDF Unavailable</span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        <div className="box" style={{ marginTop: "18px" }}>
                          <p style={{ margin: 0 }}>
                            No free digital past papers uploaded for{" "}
                            <b>{activeCourseTitle}</b> yet.{" "}
                            {shopEdition && (
                              <>
                                Printed edition ({shopEdition.years}) is
                                available for <b>{shopEdition.price}</b> in the{" "}
                                <button
                                  type="button"
                                  className="textlink"
                                  onClick={openShop}
                                >
                                  Exam Paper Shop
                                </button>
                                .
                              </>
                            )}
                          </p>
                        </div>
                      )}
                    </>
                  );
                })()}

              </section>
            </>
          );
        })()}

        {page === "lesson" && isExamValid && (
          <div className="narrow section stack">
            <div className="spread">
              <span className="chip orange">
                {exams[examIdx]} · Free lesson
              </span>
              <button
                type="button"
                className="textlink"
                onClick={() => openHub(examIdx, 1)}
              >
                Study material
              </button>
            </div>
            <h1>{material[examIdx].lesson.title}</h1>
            <div className="box">
              <h3>Try this method</h3>
              <ol className="tips">
                {material[examIdx].lesson.steps.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </div>
            <div className="exercise">
              <h3>Your turn</h3>
              {material[examIdx].lesson.exercise}
            </div>
            <div className="actions">
              <button
                type="button"
                className="btn dark"
                onClick={markLessonComplete}
              >
                {db.read.includes(examIdx) ? "Completed" : "Mark as complete"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => startTest(examIdx)}
              >
                {db.draft[examIdx] ? "Resume test" : "Test this skill"}
              </button>
            </div>
          </div>
        )}

        {page === "brief" && isExamValid && (
          <section className="section narrow stack">
            <div className="spread">
              <span className="chip mint">
                {exams[examIdx]} · Drawing practice
              </span>
              <button
                type="button"
                className="textlink"
                onClick={() => openHub(examIdx, 0)}
              >
                All exercises
              </button>
            </div>
            <h1>Sketch on paper</h1>
            <div className="exercise">
              <h3>Your brief</h3>
              {material[examIdx].brief}
            </div>
            <div className="stack box">
              <div>
                <h3>Review your sketch</h3>
                <p>
                  Choose a photo to see it here while you reflect. The photo
                  stays on this device and clears when you leave this screen.
                </p>
              </div>
              <input
                ref={photoInputRef}
                type="file"
                id="photo"
                hidden
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
              />
              <div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => photoInputRef.current?.click()}
                >
                  <Icon name="upload" size={20} /> Choose a photo
                </button>
                {photoUrl && (
                  <img
                    id="gallery"
                    src={photoUrl}
                    alt="Your sketch"
                    className="gallery"
                    onError={() => {
                      setPhotoUrl(null);
                      showNote("Try a JPG, PNG or WebP image.");
                    }}
                  />
                )}
              </div>
              {material[examIdx].rubric.map((label, n) => {
                const checks = db.checks[examIdx] || [false, false, false];
                return (
                  <label key={label} className="label">
                    <input
                      type="checkbox"
                      checked={Boolean(checks[n])}
                      onChange={(ev) => toggleCheck(n, ev.target.checked)}
                    />
                    {label}
                  </label>
                );
              })}
              <p className="meta" id="checkCount" aria-live="polite">
                {(db.checks[examIdx] || [false, false, false]).filter(Boolean)
                  .length}{" "}
                of 3 checks complete. This is a self-review.
              </p>
            </div>
            <div className="actions">
              <button
                type="button"
                className="btn dark"
                onClick={openPrep}
              >
                My Prep
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => openHub(examIdx, 0)}
              >
                Explore Test Series
              </button>
            </div>
          </section>
        )}

        {/* {page === "test" && isExamValid && running && (
          <div className="testbody">
            <div className="narrow section">
              <div className="spread">
                <h2>{exams[examIdx]} mini test</h2>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    pauseTest();
                    openPrep();
                  }}
                >
                  Save &amp; exit
                </button>
              </div>
              <div className="box question">
                <div className="spread">
                  <span className="chip" id="progress">
                    Question {running.at + 1} of 3
                  </span>
                  <span className="chip orange">
                    <Icon name="clock" size={17} />
                    <span id="timer">{formatDuration(timeLeft)}</span>
                  </span>
                </div>
                <div id="test" aria-live="polite">
                  <div className="meter">
                    {[0, 1, 2].map((n) => (
                      <span
                        key={n}
                        className={running.picks[n] !== null ? "fill" : ""}
                      />
                    ))}
                  </div>
                  <h2 ref={qtextRef} tabIndex={-1} id="qtext">
                    {material[examIdx].qs[running.at].q}
                  </h2>
                  <div className="answers">
                    {material[examIdx].qs[running.at].a.map((ans, idx) => (
                      <button
                        key={ans}
                        type="button"
                        className="answer"
                        aria-pressed={running.picks[running.at] === idx}
                        onClick={() => selectAnswer(idx)}
                      >
                        <span className="letter">
                          {String.fromCharCode(65 + idx)}
                        </span>
                        {ans}
                      </button>
                    ))}
                  </div>
                  <div className="spread">
                    <button
                      type="button"
                      className="btn"
                      disabled={running.at === 0}
                      onClick={() => stepQuestion(-1)}
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      className="btn hot"
                      disabled={running.picks[running.at] === null}
                      onClick={() => stepQuestion(1)}
                    >
                      {running.at === 2 ? "Submit test" : "Next question"}
                    </button>
                  </div>
                </div>
              </div>
              <p className="meta" style={{ marginTop: "16px" }}>
                Original practice questions · 1 point per correct answer · No
                penalty for incorrect answers.
              </p>
            </div>
          </div>
        )} */}

        {page === "review" &&
          isExamValid &&
          db.history[reviewIdx] &&
          (() => {
            const h = db.history[reviewIdx];
            const m = material[examIdx];
            const miss = m.qs.findIndex((q, n) => q.correct !== h.picks[n]);
            return (
              <section className="section narrow">
                <div className="score">
                  <div className="spread">
                    <div className="kicker">
                      {exams[examIdx]} ·{" "}
                      {h.expired ? "Time up" : "Test complete"}
                    </div>
                    <b>
                      <Icon name="clock" size={17} /> {formatDuration(h.time)}
                    </b>
                  </div>
                  <h1 style={{ marginTop: "17px" }}>
                    {h.score} out of 3 correct
                  </h1>
                  <p>
                    {miss < 0
                      ? "You got all three right. Put your ideas on paper with the drawing brief."
                      : `Practise ${m.qs[
                          miss
                        ].skill.toLowerCase()} next. ${
                          miss === 0
                            ? `Try the short lesson “${m.lesson.title}”.`
                            : `Start with the explanation for question ${
                                miss + 1
                              }.`
                        }`}
                  </p>
                  <div className="actions">
                    {miss === 0 ? (
                      <button
                        type="button"
                        className="btn dark"
                        onClick={() => openLesson(examIdx)}
                      >
                        Read the lesson
                      </button>
                    ) : miss < 0 ? (
                      <button
                        type="button"
                        className="btn dark"
                        onClick={() => openBrief(examIdx)}
                      >
                        Try a sketch
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn dark"
                        onClick={() =>
                          document
                            .getElementById(`ex${miss}`)
                            ?.scrollIntoView({ block: "center" })
                        }
                      >
                        Review this question
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn"
                      onClick={() => startTest(examIdx)}
                    >
                      {db.draft[examIdx] ? "Resume test" : "Retake test"}
                    </button>
                  </div>
                </div>

                <h2>Answer review</h2>
                <div className="list">
                  {m.qs.map((q, n) => {
                    const right = q.correct === h.picks[n];
                    return (
                      <article key={q.q} className="box review" id={`ex${n}`}>
                        <span
                          className={`chip ${right ? "mint" : "orange"}`}
                        >
                          {n + 1} · {q.skill}
                        </span>
                        <h3>{q.q}</h3>
                        {!right && (
                          <div className="bad">
                            Your answer · {q.a[h.picks[n]] || "Unanswered"}
                          </div>
                        )}
                        <div className="good">
                          <b>
                            {right ? "Correct" : "Correct answer"} ·{" "}
                            {q.a[q.correct]}
                          </b>
                        </div>
                        <p>{q.explanation}</p>
                      </article>
                    );
                  })}
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="btn dark"
                    onClick={openPrep}
                  >
                    My Prep
                  </button>
                  <button
                    type="button"
                    className="btn"
                    onClick={() => handleAction("section:0")}
                  >
                    Explore Test Series
                  </button>
                </div>
              </section>
            );
          })()}

        {page === "prep" && (
          <section className="section narrow stack">
            <div className="spread">
              <h1>My Prep</h1>
              <button
                type="button"
                className="btn hot"
                onClick={() => handleAction("free")}
              >
                Choose a test
              </button>
            </div>
            <p>
              {saved
                ? "This preview keeps your progress in this browser on this device."
                : "Progress is available until you close this preview."}
            </p>

            {(() => {
              const draftKeys = Object.keys(db.draft);
              const recent = db.history.slice(0, 7);
              const hasAny =
                draftKeys.length > 0 ||
                recent.length > 0 ||
                db.marked.length > 0 ||
                db.read.length > 0 ||
                Object.keys(db.checks).length > 0;

              if (!hasAny) {
                return (
                  <div className="exercise">
                    <h3>Start with three questions</h3>
                    Take a free test to see your score here, or save a paper to
                    read later.
                  </div>
                );
              }

              return (
                <>
                  {draftKeys.length > 0 && (
                    <div>
                      <h3>Continue a test</h3>
                      <div className="matches">
                        {draftKeys.map((k) => {
                          const i = Number(k);
                          return (
                            <button
                              key={k}
                              type="button"
                              className={`match${
                                examIdx === i ? " chosen" : ""
                              }`}
                              onClick={() => startTest(i)}
                            >
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: examArtSvg(i),
                                }}
                              />
                              {exams[i]}
                              <span className="meta">
                                {formatDuration(db.draft[k].left)} left · Resume
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {recent.length > 0 && (
                    <div>
                      <h3>Recent results</h3>
                      <div className="matches">
                        {recent.map((h, n) => (
                          <button
                            key={`${h.exam}-${n}`}
                            type="button"
                            className={`match${
                              examIdx === h.exam ? " chosen" : ""
                            }`}
                            onClick={() => openReview(n)}
                          >
                            <span
                              dangerouslySetInnerHTML={{
                                __html: examArtSvg(h.exam),
                              }}
                            />
                            {exams[h.exam]}
                            <span className="meta">
                              {h.score}/3 · {formatDuration(h.time)} · Review
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {db.marked.length > 0 && (
                    <div>
                      <h3>Saved papers</h3>
                      <div className="matches">
                        {db.marked.map((s) => {
                          if (s.startsWith("pp-")) {
                            const ppId = s.slice(3);
                            const paper = livePastPapers.find((p) => p.id === ppId);
                            if (!paper) return null;
                            const artIdx = getCourseArtIdx(paper.course, 0);
                            const matchedCourse = liveCourses.find((c) =>
                              matchesCourseItem(c.title, paper.course, paper.title)
                            );
                            return (
                              <button
                                key={s}
                                type="button"
                                className="match"
                                onClick={() =>
                                  openHub(
                                    artIdx,
                                    2,
                                    paper.year || 0,
                                    matchedCourse || null
                                  )
                                }
                              >
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: examArtSvg(artIdx),
                                  }}
                                />
                                {paper.course || exams[artIdx]}
                                <span className="meta">
                                  {paper.year ? `${paper.year} · ` : ""}
                                  {paper.title}
                                </span>
                              </button>
                            );
                          }
                          const [i, n] = s.split("-").map(Number);
                          const item = papers[i]?.[n];
                          if (!item) return null;
                          const [y, t] = item;
                          return (
                            <button
                              key={s}
                              type="button"
                              className={`match${
                                examIdx === i ? " chosen" : ""
                              }`}
                              onClick={() => openHub(i, 2, y)}
                            >
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: examArtSvg(i),
                                }}
                              />
                              {exams[i]}
                              <span className="meta">
                                {y} · {t}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {db.read.length > 0 && (
                    <div>
                      <h3>Completed lessons</h3>
                      <div className="matches">
                        {db.read.map((i) => (
                          <button
                            key={i}
                            type="button"
                            className={`match${
                              examIdx === i ? " chosen" : ""
                            }`}
                            onClick={() => openLesson(i)}
                          >
                            <span
                              dangerouslySetInnerHTML={{
                                __html: examArtSvg(i),
                              }}
                            />
                            {exams[i]}
                            <span className="meta">
                              {material[i].lesson.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {Object.keys(db.checks).length > 0 && (
                    <div>
                      <h3>Sketch reviews</h3>
                      <div className="matches">
                        {Object.keys(db.checks).map((k) => {
                          const i = Number(k);
                          return (
                            <button
                              key={k}
                              type="button"
                              className={`match${
                                examIdx === i ? " chosen" : ""
                              }`}
                              onClick={() => openBrief(i)}
                            >
                              <span
                                dangerouslySetInnerHTML={{
                                  __html: examArtSvg(i),
                                }}
                              />
                              {exams[i]}
                              <span className="meta">
                                {db.checks[k].filter(Boolean).length} / 3 checks
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}

            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => handleAction("pickpapers")}
              >
                Find past papers
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleAction("pickdraw")}
              >
                Choose a drawing brief
              </button>
            </div>
          </section>
        )}
      </main>

      <footer>
        <div className="wrap foot">
          <div>
            <b>Pahal Test</b> by Pahal Design{" "}
            <span className="meta"> · Interactive concept</span>
          </div>
          <div id="contact">
            <a href="tel:+918800226864">
              <Icon name="phone" size={18} />
              880022-6864
            </a>
            <a href={chatUrl()} target="_blank" rel="noopener noreferrer">
              <Icon name="chat" size={20} /> WhatsApp
            </a>
          </div>
        </div>
      </footer>

      <nav className="mobile" aria-label="Mobile navigation">
        {[
          ["home", "home", "Home"],
          ["section:0", "clock", "Tests"],
          ["section:1", "book", "Study"],
          ["section:2", "doc", "Papers"],
          // ["prep", "user", "My Prep"],
        ].map(([act, ico, label]) => {
          const currentTarget = page === "hub" ? `section:${tab}` : page;
          return (
            <button
              key={act}
              type="button"
              aria-current={act === currentTarget ? "page" : undefined}
              onClick={() => handleAction(act)}
            >
              <Icon name={ico} size={21} />
              {label}
            </button>
          );
        })}
      </nav>

      <dialog
        ref={popRef}
        id="pop"
        aria-labelledby="popTitle"
        onClose={() => setModalState(null)}
        onClick={(ev) => {
          if (ev.target === popRef.current && ev.clientX !== 0) {
            const box = popRef.current.getBoundingClientRect();
            if (
              ev.clientX < box.left ||
              ev.clientX > box.right ||
              ev.clientY < box.top ||
              ev.clientY > box.bottom
            ) {
              closeModal();
            }
          }
        }}
      >
        {modalState && (
          <div className="panel">
            <div className="spread">
              <h2 id="popTitle">
                {modalState.type === "search"
                  ? "Search Pahal Test"
                  : modalState.title}
              </h2>
              <button
                type="button"
                className="close"
                aria-label="Close"
                onClick={closeModal}
              >
                <Icon name="close" size={23} />
              </button>
            </div>

            {modalState.type === "choose" && (
              <div className="matches">
                {EXAM_CHOICES.map((choice) => {
                  const isSelected = selectedExamKey
                    ? selectedExamKey === choice.key
                    : examIdx === choice.artIdx;
                  return (
                    <button
                      key={choice.key}
                      type="button"
                      className={`match${isSelected ? " chosen" : ""}`}
                      onClick={() => {
                        closeModal();
                        if (modalState.mode.startsWith("hub:")) {
                          const targetTab =
                            Number(modalState.mode.split(":")[1]) || 0;
                          openExamChoice(choice, targetTab);
                        } else {
                          handleAction(`${modalState.mode}:${choice.artIdx}`);
                        }
                      }}
                    >
                      <img
                        src={choice.logo}
                        alt={choice.name}
                        className="art"
                        style={{
                          width: "44px",
                          height: "44px",
                          objectFit: "contain",
                        }}
                      />
                      {choice.name}
                      <span className="meta">
                        {choice.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {modalState.type === "search" && (
              <>
                <input
                  ref={searchInputRef}
                  type="search"
                  id="term"
                  aria-label="Search by exam, year or topic"
                  placeholder="Try NIFT, 2025 or perspective"
                  value={searchTerm}
                  onChange={(ev) => setSearchTerm(ev.target.value)}
                />
                <div className="matches" id="hits" aria-live="polite">
                  {(() => {
                    const hits = getSearchHits();
                    if (!hits.length) {
                      return (
                        <p>
                          No match yet. Try an exam name, “drawing” or “2024”.
                        </p>
                      );
                    }
                    return hits.map((h, idx) => (
                      <button
                        key={`${h.act}-${idx}`}
                        type="button"
                        className={`match${
                          examIdx === h.exam ? " chosen" : ""
                        }`}
                        onClick={() => {
                          closeModal();
                          handleAction(h.act);
                        }}
                      >
                        <span
                          dangerouslySetInnerHTML={{
                            __html: examArtSvg(h.exam),
                          }}
                        />
                        {exams[h.exam]}
                        <span className="meta">{h.sub}</span>
                      </button>
                    ));
                  })()}
                </div>
              </>
            )}
          </div>
        )}
      </dialog>

      {selectedTestForEnroll && (
        <RegistrationFormModal
          test={selectedTestForEnroll}
          courses={liveCourses}
          tests={liveTests}
          branches={liveBranches}
          onClose={() => setSelectedTestForEnroll(null)}
        />
      )}

      {selectedMaterialForPay && (
        <MaterialPaymentModal
          material={selectedMaterialForPay}
          itemType="material"
          onUnlocked={handleMaterialUnlocked}
          onClose={() => setSelectedMaterialForPay(null)}
        />
      )}

      {selectedTestForPay && (
        <MaterialPaymentModal
          test={selectedTestForPay}
          itemType="test"
          onUnlocked={handleTestUnlocked}
          onContinueAction={(t) => setSelectedTestForEnroll(t)}
          onClose={() => setSelectedTestForPay(null)}
        />
      )}

      {selectedPaperForPay && (
        <MaterialPaymentModal
          paper={selectedPaperForPay}
          itemType="paper"
          onUnlocked={handlePaperUnlocked}
          onClose={() => setSelectedPaperForPay(null)}
        />
      )}

      <div id="message" role="status">
        {message}
      </div>
    </>
  );
}

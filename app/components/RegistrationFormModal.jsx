"use client";

import { useState } from "react";
import Select from "react-select";
import {
  UserRound,
  Phone,
  Mail,
  MapPin,
  Building2,
  BookOpen,
  ClipboardList,
  LockKeyhole,
  Eye,
  EyeOff,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";

function Field({ label, name, value, onChange, icon: Icon, type = "text", placeholder }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
        {label} <span className="text-[#ed571a]">*</span>
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#56595e]"
          />
        )}
        <input
          required
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full rounded-[10px] border border-[#cfceca] bg-[#fcf9f1]/60 py-2.5 pr-3.5 ${
            Icon ? "pl-10" : "pl-3.5"
          } text-xs sm:text-sm text-[#191a1c] outline-none transition-all placeholder:text-[#56595e]/60 focus:border-[#f96624] focus:bg-white focus:ring-2 focus:ring-[#ff702c]/20`}
        />
      </div>
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  onSelectChange,
  icon: Icon,
  options,
  placeholder,
  isDisabled = false,
}) {
  const selectOptions = options.map((item) => ({ value: item, label: item }));
  const selectedOption = selectOptions.find((opt) => opt.value === value) || null;

  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
        {label} <span className="text-[#ed571a]">*</span>
      </label>
      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 text-[#56595e] pointer-events-none"
          />
        )}
        <Select
          instanceId={`reg-select-${name}`}
          unstyled
          isSearchable
          isDisabled={isDisabled}
          value={selectedOption}
          onChange={(opt) => onSelectChange(name, opt ? opt.value : "")}
          options={selectOptions}
          placeholder={placeholder || `Choose ${label}`}
          menuPortalTarget={typeof document !== "undefined" ? document.body : null}
          styles={{
            menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          }}
          classNames={{
            control: ({ isFocused, isDisabled: disabled }) =>
              `w-full rounded-[10px] border py-1.5 pr-3 ${
                Icon ? "pl-10" : "pl-3.5"
              } text-xs sm:text-sm transition-all ${
                disabled ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
              } ${
                isFocused
                  ? "border-[#f96624] bg-white ring-2 ring-[#ff702c]/20"
                  : "border-[#cfceca] bg-[#fcf9f1]/60"
              }`,
            valueContainer: () => "gap-1 py-0.5",
            singleValue: () => "text-[#191a1c] font-medium",
            placeholder: () => "text-[#56595e]/60",
            input: () => "text-[#191a1c]",
            dropdownIndicator: () => "text-[#56595e] hover:text-[#191a1c]",
            menu: () =>
              "mt-1.5 rounded-[12px] border border-[#dededb] bg-white shadow-xl overflow-hidden py-1",
            menuList: () => "max-h-52 overflow-y-auto",
            option: ({ isFocused, isSelected }) =>
              `px-3.5 py-2 text-xs sm:text-sm cursor-pointer transition-colors ${
                isSelected
                  ? "bg-[#1d1e21] text-white font-semibold"
                  : isFocused
                  ? "bg-[#fff3e5] text-[#191a1c]"
                  : "text-[#191a1c]"
              }`,
            noOptionsMessage: () => "px-3.5 py-2 text-xs text-[#56595e]",
          }}
        />
      </div>
    </div>
  );
}

export default function RegistrationFormModal({
  test = null,
  courses = [],
  branches = [],
  initialTest = "",
  initialCourse = "",
  courseOptions = [],
  tests = [],
  branchOptions = [],
  onClose,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("offline");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successData, setSuccessData] = useState(null);

  const effectiveInitialTest = test?.title || initialTest || "";
  const effectiveInitialCourse = test?.course || initialCourse || "";

  const derivedCourseOptions =
    courseOptions.length > 0
      ? courseOptions
      : courses.length > 0
      ? courses.map((c) => (typeof c === "string" ? c : c.title)).filter(Boolean)
      : ["NID", "NIFT", "UCEED", "CEED", "NATA", "JEE Paper 2", "BFA"];

  const matchedInitialCourse =
    derivedCourseOptions.find(
      (c) =>
        effectiveInitialCourse &&
        (c.toLowerCase() === effectiveInitialCourse.toLowerCase() ||
          effectiveInitialCourse
            .toLowerCase()
            .includes(c.toLowerCase().split(" ")[0]) ||
          c
            .toLowerCase()
            .includes(effectiveInitialCourse.toLowerCase().split(" ")[0]))
    ) || "";

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    email: "",
    address: "",
    center: "",
    course: matchedInitialCourse,
    test: effectiveInitialTest,
    password: "",
  });

  const getTestsForCourse = (selectedCourse) => {
    if (!selectedCourse) return [];
    const courseLower = selectedCourse.toLowerCase();
    const keyword = courseLower.split(/[\s(/-]+/)[0];
    return tests
      .filter((t) => {
        const tCourse = (t.courseName || t.course || "").toLowerCase();
        const tTitle = (t.title || "").toLowerCase();
        return (
          tCourse === courseLower ||
          tCourse.includes(keyword) ||
          tTitle.includes(keyword) ||
          courseLower.includes(tCourse.split(/[\s(/-]+/)[0])
        );
      })
      .map((t) => t.title);
  };

  const filteredTestOptions = form.course ? getTestsForCourse(form.course) : [];
  const resolvedTestOptions =
    filteredTestOptions.length > 0
      ? filteredTestOptions
      : form.course
      ? []
      : effectiveInitialTest
      ? [effectiveInitialTest]
      : [];

  const resolvedBranchOptions =
    branchOptions.length > 0
      ? branchOptions
      : branches.length > 0
      ? branches
      : ["Hauz Khas", "Nirman/Preet Vihar", "Gurgaon", "Lucknow"];

  const update = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSelectChange = (name, value) => {
    if (name === "course") {
      const nextTests = getTestsForCourse(value);
      setForm((prev) => ({
        ...prev,
        course: value,
        test: nextTests.length === 1 ? nextTests[0] : "",
      }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.center) {
      setErrorMsg("Please select a Center / Branch.");
      return;
    }
    if (!form.course) {
      setErrorMsg("Please select a Course.");
      return;
    }
    if (!form.test) {
      setErrorMsg("Please select a Test Series.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, mode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Registration failed. Please try again.");
      } else {
        setSuccessData(data);
      }
    } catch {
      setErrorMsg("Network error while submitting registration.");
    } finally {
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
        className="relative my-4 w-full max-w-2xl overflow-hidden rounded-[20px] border-[1.6px] border-[#191a1c] bg-white shadow-[0_6px_0_-2px_#282119,0_24px_70px_-15px_rgba(25,26,28,0.28)] max-h-[92vh] overflow-y-auto"
      >
        {/* Warm Paper Header */}
        <div
          className="relative overflow-hidden border-b border-[#dededb] bg-[#fcf9f1] px-5 py-4 sm:px-7"
          style={{
            backgroundImage:
              "linear-gradient(#dcd4c455 1px, transparent 1px), linear-gradient(90deg, #dcd4c455 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration modal"
            className="close absolute right-4 top-4 z-20 text-[#191a1c] hover:bg-[#ebe6db]"
          >
            <X size={20} />
          </button>

          <div className="relative flex items-center gap-3.5 pr-10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#191a1c] bg-[#ff702c] text-white shadow-[0_3px_0_#191a1c]">
              <GraduationCap size={22} />
            </div>
            <div>
              <span className="chip orange" style={{ fontSize: "0.7rem", padding: "3px 9px" }}>
                ADMISSION OPEN
              </span>
              <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#191a1c]">
                Let&apos;s get you registered!
              </h2>
            </div>
          </div>
        </div>

        {successData ? (
          <div className="p-7 sm:p-10 text-center bg-white">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#e0f6e8] text-[#126040]">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="text-xl font-bold text-[#191a1c]">
              Registration Complete!
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#56595e]">
              Your Student ID is{" "}
              <strong className="text-[#af3905]">{successData.studentId}</strong>{" "}
              and Attendance ID is{" "}
              <strong className="text-[#af3905]">
                {successData.attendanceId}
              </strong>
              . Our team will activate your test series access shortly.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn hot mt-5"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 bg-white">
            {errorMsg && (
              <div className="mb-4 rounded-[10px] border border-[#f96624] bg-[#ffebdc] px-3.5 py-2.5 text-xs font-semibold text-[#973908]">
                {errorMsg}
              </div>
            )}

            {/* Personal Details */}
            <div className="mb-5">
              <div className="mb-3.5 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ffebdc] text-[#973908]">
                  <UserRound size={16} />
                </div>
                <h3 className="text-sm font-bold text-[#191a1c]">
                  Personal Information
                </h3>
              </div>

              <div className="grid gap-3.5 md:grid-cols-2">
                <Field
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={update}
                  icon={UserRound}
                  placeholder="Enter your full name"
                />
                <Field
                  label="Mobile Number"
                  name="mobile"
                  value={form.mobile}
                  onChange={update}
                  icon={Phone}
                  type="tel"
                  placeholder="Enter mobile number"
                />
                <Field
                  label="Email Address"
                  name="email"
                  value={form.email}
                  onChange={update}
                  icon={Mail}
                  type="email"
                  placeholder="Enter email address"
                />
                <SelectField
                  label="Center / Branch"
                  name="center"
                  value={form.center}
                  onSelectChange={handleSelectChange}
                  icon={Building2}
                  options={resolvedBranchOptions}
                  placeholder="Choose Center / Branch"
                />
                <div className="md:col-span-2">
                  <Field
                    label="Full Address"
                    name="address"
                    value={form.address}
                    onChange={update}
                    icon={MapPin}
                    placeholder="Enter your complete address"
                  />
                </div>
              </div>
            </div>

            <div className="my-5 border-t border-dashed border-[#dededb]" />

            {/* Course Details */}
            <div className="mb-5">
              <div className="mb-3.5 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e0f6e8] text-[#126040]">
                  <BookOpen size={16} />
                </div>
                <h3 className="text-sm font-bold text-[#191a1c]">
                  Academic Information
                </h3>
              </div>

              <div className="grid gap-3.5 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
                    Learning Mode <span className="text-[#ed571a]">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {["online", "offline"].map((item) => (
                      <button
                        type="button"
                        key={item}
                        onClick={() => setMode(item)}
                        className={`rounded-[10px] border py-2.5 text-xs sm:text-sm font-bold capitalize transition-all cursor-pointer ${
                          mode === item
                            ? "border-[#ff702c] bg-[#ff702c] text-white hover:bg-[#ff8448] hover:border-[#ff8448] hover:text-white shadow-sm"
                            : "border-[#cfceca] bg-[#fcf9f1] text-[#191a1c] hover:border-[#f96624] hover:text-[#191a1c]"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <SelectField
                  label="Select Course"
                  name="course"
                  value={form.course}
                  onSelectChange={handleSelectChange}
                  icon={BookOpen}
                  options={derivedCourseOptions}
                  placeholder="Choose Course"
                />

                <div className="md:col-span-2">
                  <SelectField
                    label="Select Test Series"
                    name="test"
                    value={form.test}
                    onSelectChange={handleSelectChange}
                    icon={ClipboardList}
                    options={resolvedTestOptions}
                    isDisabled={!form.course && !effectiveInitialTest}
                    placeholder={
                      !form.course
                        ? "Select a Course first"
                        : resolvedTestOptions.length === 0
                        ? "No test series available for this course"
                        : "Choose Test Series"
                    }
                  />
                </div>
              </div>
            </div>

            <div className="my-5 border-t border-dashed border-[#dededb]" />

            {/* Account Details */}
            <div className="mb-5">
              <div className="mb-3 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#edeaff] text-[#443583]">
                  <LockKeyhole size={16} />
                </div>
                <h3 className="text-sm font-bold text-[#191a1c]">
                  Account Security
                </h3>
              </div>

              <label className="mb-1.5 block text-xs font-bold text-[#191a1c]">
                Password <span className="text-[#ed571a]">*</span>
              </label>
              <div className="relative">
                <LockKeyhole
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#56595e]"
                />
                <input
                  required
                  minLength={8}
                  name="password"
                  value={form.password}
                  onChange={update}
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password (min 8 chars)"
                  className="w-full rounded-[10px] border border-[#cfceca] bg-[#fcf9f1]/60 py-2.5 pl-10 pr-11 text-xs sm:text-sm text-[#191a1c] outline-none transition-all placeholder:text-[#56595e]/60 focus:border-[#f96624] focus:bg-white focus:ring-2 focus:ring-[#ff702c]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#56595e] hover:text-[#191a1c] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn hot group flex w-full items-center justify-center gap-2.5 py-3.5 text-sm font-bold disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Create My Account"}
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </button>

            <p className="mt-3 text-center text-[11px] text-[#56595e]">
              Your information will be kept secure and confidential.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

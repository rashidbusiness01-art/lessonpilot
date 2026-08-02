"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";
import { supabase } from "../lib/supabase";
import PptxGenJS from "pptxgenjs";

type LessonPlan = {
  title: string;
  learningObjectives: string[];
  materials: string[];
  warmUp: string;
  mainActivity: string;
  guidedPractice: string;
  independentPractice: string;
  assessment: string;
  homework: string;
  differentiation: string;
  reflection: string;
};

type FormState = {
  subject: string;
  grade: string;
  topic: string;
  curriculum: string;
  duration: string;
  language: string;
};

type ToastState = {
  message: string;
  type: "success" | "error";
} | null;

const emptyForm: FormState = {
  subject: "",
  grade: "7",
  topic: "",
  curriculum: "Cambridge",
  duration: "45",
  language: "English",
};

export default function TeacherPage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);
  const [userName, setUserName] = useState("Teacher");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserName(
        user.user_metadata?.full_name ||
          user.email?.split("@")[0] ||
          "Teacher"
      );
    }

    loadUser();
  }, [router]);

  function updateField(field: keyof FormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });

    window.setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  async function generateLessonPlan() {
    if (!form.subject.trim() || !form.topic.trim()) {
      showToast("Please enter a subject and topic.", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          type: "lesson_plan",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Lesson generation failed.");
      }

      setLessonPlan(data.result);
      showToast("Lesson plan created successfully.", "success");
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Something went wrong while generating.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyLessonPlan() {
    if (!lessonPlan) return;

    await navigator.clipboard.writeText(formatLessonAsText(lessonPlan));
    showToast("Lesson plan copied.", "success");
  }

  function downloadPdf() {
    if (!lessonPlan) return;

    const pdf = new jsPDF({
      unit: "mm",
      format: "a4",
    });

    const margin = 18;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const contentWidth = pageWidth - margin * 2;
    let y = 20;

    function addText(
      text: string,
      options?: {
        size?: number;
        bold?: boolean;
        spacing?: number;
      }
    ) {
      const size = options?.size || 11;
      const spacing = options?.spacing || 6;

      pdf.setFontSize(size);
      pdf.setFont("helvetica", options?.bold ? "bold" : "normal");

      const lines = pdf.splitTextToSize(text, contentWidth);

      if (y + lines.length * spacing > 280) {
        pdf.addPage();
        y = 20;
      }

      pdf.text(lines, margin, y);
      y += lines.length * spacing + 3;
    }

    addText(lessonPlan.title, {
      size: 18,
      bold: true,
      spacing: 8,
    });

    addText(`Subject: ${form.subject}`);
    addText(`Grade: ${form.grade}`);
    addText(`Curriculum: ${form.curriculum}`);
    addText(`Duration: ${form.duration} minutes`);
    addText(`Language: ${form.language}`);

    const sections: Array<[string, string | string[]]> = [
      ["Learning Objectives", lessonPlan.learningObjectives],
      ["Materials", lessonPlan.materials],
      ["Warm-up", lessonPlan.warmUp],
      ["Main Activity", lessonPlan.mainActivity],
      ["Guided Practice", lessonPlan.guidedPractice],
      ["Independent Practice", lessonPlan.independentPractice],
      ["Assessment", lessonPlan.assessment],
      ["Homework", lessonPlan.homework],
      ["Differentiation", lessonPlan.differentiation],
      ["Reflection", lessonPlan.reflection],
    ];

    sections.forEach(([title, content]) => {
      addText(title, {
        size: 14,
        bold: true,
        spacing: 7,
      });

      const text = Array.isArray(content)
        ? content.map((item) => `• ${item}`).join("\n")
        : content;

      addText(text);
    });

    const filename = `${form.subject}-${form.topic}-lesson-plan`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    pdf.save(`${filename}.pdf`);
    showToast("PDF downloaded.", "success");
  }
async function downloadPowerPoint() {
  showToast("Creating PowerPoint...", "success");
}
  async function saveLessonPlan() {
    if (!lessonPlan) return;

    setSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please sign in before saving.");
      }

      const { error } = await supabase.from("lesson_plans").insert({
        user_id: user.id,
        subject: form.subject,
        grade: form.grade,
        topic: form.topic,
        curriculum: form.curriculum,
        duration: Number(form.duration),
        language: form.language,
        lesson_json: lessonPlan,
      });

      if (error) {
        throw error;
      }

      showToast("Lesson plan saved to your library.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Saving failed.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute left-[-150px] top-[-150px] h-[420px] w-[420px] rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-[-180px] right-[-120px] h-[420px] w-[420px] rounded-full bg-blue-600/20 blur-[120px]" />

      {toast && (
        <div
          className={`fixed right-5 top-5 z-50 rounded-2xl border px-5 py-4 shadow-2xl ${
            toast.type === "success"
              ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
              : "border-red-400/30 bg-red-500/15 text-red-200"
          }`}
        >
          {toast.message}
        </div>
      )}

      <header className="relative z-10 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xl font-bold">LessonPilot</p>
            <p className="text-sm text-slate-400">Teacher Workspace</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{userName}</p>
              <p className="text-xs text-slate-400">Teacher</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-blue-500 font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>

            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[420px_1fr]">
        <section className="h-fit rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl backdrop-blur-xl">
          <p className="text-sm font-semibold text-violet-300">
            AI Lesson Generator
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Create a lesson plan
          </h1>

          <p className="mt-3 leading-7 text-slate-400">
            Enter the lesson information and LessonPilot will build a
            structured, curriculum-aware plan.
          </p>

          <div className="mt-8 space-y-5">
            <FormInput
              label="Subject"
              placeholder="Biology"
              value={form.subject}
              disabled={loading}
              onChange={(value) => updateField("subject", value)}
            />

            <FormSelect
              label="Grade"
              value={form.grade}
              disabled={loading}
              options={[
                "Kindergarten",
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8",
                "9",
                "10",
                "11",
                "12",
              ]}
              onChange={(value) => updateField("grade", value)}
            />

            <FormInput
              label="Topic"
              placeholder="Photosynthesis"
              value={form.topic}
              disabled={loading}
              onChange={(value) => updateField("topic", value)}
            />

            <FormSelect
              label="Curriculum"
              value={form.curriculum}
              disabled={loading}
              options={[
                "Azerbaijan",
                "Cambridge",
                "IB",
                "US Common Core",
                "British",
                "Custom",
              ]}
              onChange={(value) => updateField("curriculum", value)}
            />

            <FormSelect
              label="Lesson duration"
              value={form.duration}
              disabled={loading}
              options={["30", "45", "60", "90"]}
              formatOption={(value) => `${value} minutes`}
              onChange={(value) => updateField("duration", value)}
            />

            <FormSelect
              label="Language"
              value={form.language}
              disabled={loading}
              options={[
                "English",
                "Azerbaijani",
                "Russian",
                "Turkish",
              ]}
              onChange={(value) => updateField("language", value)}
            />

            <button
              type="button"
              onClick={generateLessonPlan}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-4 text-lg font-semibold shadow-lg shadow-violet-900/30 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}

              {loading
                ? "AI is creating your lesson plan..."
                : "Generate Lesson Plan"}
            </button>
          </div>
        </section>

        <section className="min-h-[700px] rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          {!lessonPlan && !loading && (
            <div className="flex min-h-[620px] flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-500/15 text-4xl">
                ✨
              </div>

              <h2 className="mt-6 text-2xl font-bold">
                Your lesson plan will appear here
              </h2>

              <p className="mt-3 max-w-md leading-7 text-slate-400">
                Complete the form and generate a professional lesson plan
                tailored to your selected grade and curriculum.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex min-h-[620px] flex-col items-center justify-center text-center">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-400" />

              <h2 className="mt-7 text-2xl font-bold">
                AI is creating your lesson plan...
              </h2>

              <p className="mt-3 text-slate-400">
                Building objectives, activities and assessment.
              </p>
            </div>
          )}

          {lessonPlan && !loading && (
            <div>
              <div className="flex flex-col gap-5 border-b border-white/10 pb-6 xl:flex-row xl:items-center xl:justify-between">
                <div>
                  <p className="text-sm font-semibold text-violet-300">
                    Generated Lesson Plan
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">
                    {lessonPlan.title}
                  </h2>

                  <p className="mt-2 text-sm text-slate-400">
                    {form.subject} · Grade {form.grade} ·{" "}
                    {form.duration} minutes · {form.curriculum}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <ActionButton label="Copy" onClick={copyLessonPlan} />

                  <ActionButton
                    label="Download PDF"
                    onClick={downloadPdf}
                  />
<ActionButton
  label="Download PPTX"
  onClick={downloadPowerPoint}
/>
                  <ActionButton
                    label="Regenerate"
                    onClick={generateLessonPlan}
                  />

                  <button
                    type="button"
                    onClick={saveLessonPlan}
                    disabled={saving}
                    className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>

              <div className="mt-7 space-y-5">
                <LessonSection
                  title="Learning Objectives"
                  content={lessonPlan.learningObjectives}
                />

                <LessonSection
                  title="Materials"
                  content={lessonPlan.materials}
                />

                <LessonSection
                  title="Warm-up"
                  content={lessonPlan.warmUp}
                />

                <LessonSection
                  title="Main Activity"
                  content={lessonPlan.mainActivity}
                />

                <LessonSection
                  title="Guided Practice"
                  content={lessonPlan.guidedPractice}
                />

                <LessonSection
                  title="Independent Practice"
                  content={lessonPlan.independentPractice}
                />

                <LessonSection
                  title="Assessment"
                  content={lessonPlan.assessment}
                />

                <LessonSection
                  title="Homework"
                  content={lessonPlan.homework}
                />

                <LessonSection
                  title="Differentiation"
                  content={lessonPlan.differentiation}
                />

                <LessonSection
                  title="Reflection"
                  content={lessonPlan.reflection}
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function FormInput({
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>

      <input
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-violet-500 disabled:opacity-60"
      />
    </label>
  );
}

function FormSelect({
  label,
  value,
  options,
  disabled,
  onChange,
  formatOption,
}: {
  label: string;
  value: string;
  options: string[];
  disabled: boolean;
  onChange: (value: string) => void;
  formatOption?: (value: string) => string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>

      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 outline-none transition focus:border-violet-500 disabled:opacity-60"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {formatOption ? formatOption(option) : option}
          </option>
        ))}
      </select>
    </label>
  );
}

function ActionButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
    >
      {label}
    </button>
  );
}

function LessonSection({
  title,
  content,
}: {
  title: string;
  content: string | string[];
}) {
  return (
    <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
      <h3 className="text-lg font-bold text-violet-200">{title}</h3>

      {Array.isArray(content) ? (
        <ul className="mt-3 space-y-2 text-slate-300">
          {content.map((item, index) => (
            <li key={`${item}-${index}`} className="flex gap-3">
              <span className="text-violet-400">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-300">
          {content}
        </p>
      )}
    </article>
  );
}

function formatLessonAsText(lesson: LessonPlan) {
  return `
${lesson.title}

LEARNING OBJECTIVES
${lesson.learningObjectives.map((item) => `- ${item}`).join("\n")}

MATERIALS
${lesson.materials.map((item) => `- ${item}`).join("\n")}

WARM-UP
${lesson.warmUp}

MAIN ACTIVITY
${lesson.mainActivity}

GUIDED PRACTICE
${lesson.guidedPractice}

INDEPENDENT PRACTICE
${lesson.independentPractice}

ASSESSMENT
${lesson.assessment}

HOMEWORK
${lesson.homework}

DIFFERENTIATION
${lesson.differentiation}

REFLECTION
${lesson.reflection}
`.trim();
}
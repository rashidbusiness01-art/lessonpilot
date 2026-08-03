"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

type LessonPlanContent = {
  title?: string;
  learningObjectives?: string[];
  materials?: string[];
  warmUp?: string;
  mainActivity?: string;
  guidedPractice?: string;
  independentPractice?: string;
  assessment?: string;
  homework?: string;
  differentiation?: string;
  reflection?: string;
};

type SavedLesson = {
  id: string;
  user_id: string;
  subject: string;
  grade: string;
  topic: string;
  curriculum: string;
  duration: number;
  language: string;
  lesson_json: LessonPlanContent;
  created_at: string;
};

export default function MyLessonsPage() {
  const router = useRouter();

  const [lessons, setLessons] = useState<SavedLesson[]>([]);
  const [filteredLessons, setFilteredLessons] = useState<SavedLesson[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] =
    useState<SavedLesson | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadLessons();
  }, []);

  useEffect(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      setFilteredLessons(lessons);
      return;
    }

    setFilteredLessons(
      lessons.filter((lesson) =>
        [
          lesson.subject,
          lesson.topic,
          lesson.grade,
          lesson.curriculum,
          lesson.language,
          lesson.lesson_json?.title,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query))
      )
    );
  }, [search, lessons]);

  async function loadLessons() {
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { data, error } = await supabase
      .from("lesson_plans")
      .select(
        "id,user_id,subject,grade,topic,curriculum,duration,language,lesson_json,created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    const lessonData = (data ?? []) as SavedLesson[];

    setLessons(lessonData);
    setFilteredLessons(lessonData);
    setLoading(false);
  }

  async function deleteLesson(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lesson plan?"
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    const { error } = await supabase
      .from("lesson_plans")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      setDeletingId(null);
      return;
    }

    setLessons((current) =>
      current.filter((lesson) => lesson.id !== id)
    );

    if (selectedLesson?.id === id) {
      setSelectedLesson(null);
    }

    setDeletingId(null);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute left-[-160px] top-[-160px] h-[430px] w-[430px] rounded-full bg-violet-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-[-180px] right-[-100px] h-[430px] w-[430px] rounded-full bg-blue-600/20 blur-[130px]" />

      <header className="relative z-10 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xl font-bold">LessonPilot</p>
            <p className="text-sm text-slate-400">My Lessons</p>
          </div>

          <div className="flex gap-3">
            <Link
  href="/teacher/dashboard"
  className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
>
  ← Teacher Dashboard
</Link>
            <Link
              href="/teacher"
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Create lesson
            </Link>

            <button
              type="button"
              onClick={loadLessons}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold text-violet-300">
              Lesson Library
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Your saved lesson plans
            </h1>

            <p className="mt-3 max-w-2xl text-slate-400">
              Search, review and manage all materials saved in your
              LessonPilot account.
            </p>
          </div>

          <div className="w-full md:max-w-sm">
            <label className="mb-2 block text-sm text-slate-400">
              Search lessons
            </label>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search subject, topic or curriculum..."
              className="w-full rounded-2xl border border-slate-700 bg-slate-900/80 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-violet-500"
            />
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
            {error}
          </div>
        )}

        {loading && (
          <div className="mt-10 flex min-h-[420px] items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04]">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-400" />

              <p className="mt-5 text-slate-300">
                Loading your lessons...
              </p>
            </div>
          </div>
        )}

        {!loading && filteredLessons.length === 0 && (
          <div className="mt-10 flex min-h-[420px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] text-center">
            <div className="text-5xl">📚</div>

            <h2 className="mt-5 text-2xl font-bold">
              No lessons found
            </h2>

            <p className="mt-3 max-w-md text-slate-400">
              Create and save your first lesson plan. It will appear in
              this library.
            </p>

            <Link
              href="/teacher"
              className="mt-7 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 px-6 py-3 font-semibold"
            >
              Create lesson plan
            </Link>
          </div>
        )}

        {!loading && filteredLessons.length > 0 && (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredLessons.map((lesson) => (
              <article
                key={lesson.id}
                className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-violet-500/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-violet-300">
                      {lesson.subject}
                    </p>

                    <h2 className="mt-2 text-xl font-bold">
                      {lesson.lesson_json?.title || lesson.topic}
                    </h2>
                  </div>

                  <span className="rounded-full border border-white/10 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                    Grade {lesson.grade}
                  </span>
                </div>

                <div className="mt-5 space-y-2 text-sm text-slate-400">
                  <p>
                    <span className="text-slate-300">Topic:</span>{" "}
                    {lesson.topic}
                  </p>

                  <p>
                    <span className="text-slate-300">Curriculum:</span>{" "}
                    {lesson.curriculum}
                  </p>

                  <p>
                    <span className="text-slate-300">Duration:</span>{" "}
                    {lesson.duration} minutes
                  </p>

                  <p>
                    <span className="text-slate-300">Language:</span>{" "}
                    {lesson.language}
                  </p>

                  <p>
                    <span className="text-slate-300">Created:</span>{" "}
                    {new Date(lesson.created_at).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedLesson(lesson)}
                    className="flex-1 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500"
                  >
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteLesson(lesson.id)}
                    disabled={deletingId === lesson.id}
                    className="rounded-xl border border-red-500/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                  >
                    {deletingId === lesson.id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedLesson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-5 border-b border-white/10 pb-5">
              <div>
                <p className="text-sm font-semibold text-violet-300">
                  Saved Lesson Plan
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  {selectedLesson.lesson_json?.title ||
                    selectedLesson.topic}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLesson(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-sm"
              >
                Close
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <LessonSection
                title="Learning Objectives"
                content={
                  selectedLesson.lesson_json?.learningObjectives
                }
              />

              <LessonSection
                title="Materials"
                content={selectedLesson.lesson_json?.materials}
              />

              <LessonSection
                title="Warm-up"
                content={selectedLesson.lesson_json?.warmUp}
              />

              <LessonSection
                title="Main Activity"
                content={selectedLesson.lesson_json?.mainActivity}
              />

              <LessonSection
                title="Guided Practice"
                content={selectedLesson.lesson_json?.guidedPractice}
              />

              <LessonSection
                title="Independent Practice"
                content={
                  selectedLesson.lesson_json?.independentPractice
                }
              />

              <LessonSection
                title="Assessment"
                content={selectedLesson.lesson_json?.assessment}
              />

              <LessonSection
                title="Homework"
                content={selectedLesson.lesson_json?.homework}
              />

              <LessonSection
                title="Differentiation"
                content={selectedLesson.lesson_json?.differentiation}
              />

              <LessonSection
                title="Reflection"
                content={selectedLesson.lesson_json?.reflection}
              />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function LessonSection({
  title,
  content,
}: {
  title: string;
  content?: string | string[];
}) {
  if (!content || (Array.isArray(content) && content.length === 0)) {
    return null;
  }

  return (
    <article className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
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
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type QuizAttempt = {
  id: string;
  subject: string;
  grade: string;
  topic: string;
  difficulty: string;
  language: string;
  score: number;
  total_questions: number;
  percentage: number;
  created_at: string;
};

export default function StudentProgressPage() {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProgress();
  }, []);

  async function loadProgress() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please sign in to view your progress.");
      }

      const { data, error: fetchError } = await supabase
        .from("quiz_attempts")
        .select(
          "id, subject, grade, topic, difficulty, language, score, total_questions, percentage, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setAttempts((data ?? []) as QuizAttempt[]);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Progress could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  const averageScore = useMemo(() => {
    if (attempts.length === 0) return 0;

    const total = attempts.reduce(
      (sum, attempt) => sum + attempt.percentage,
      0
    );

    return Math.round(total / attempts.length);
  }, [attempts]);

  const bestScore = useMemo(() => {
    if (attempts.length === 0) return 0;

    return Math.max(...attempts.map((attempt) => attempt.percentage));
  }, [attempts]);

  const weakestTopic = useMemo(() => {
    if (attempts.length === 0) return "No data yet";

    const sorted = [...attempts].sort(
      (a, b) => a.percentage - b.percentage
    );

    return sorted[0].topic;
  }, [attempts]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">My Progress</p>
          </div>

          <Link
            href="/student"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Student Workspace
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div>
          <p className="text-sm font-semibold text-cyan-300">
            Learning analytics
          </p>

          <h2 className="mt-2 text-4xl font-bold">
            Track your learning progress
          </h2>

          <p className="mt-3 max-w-2xl text-slate-400">
            Review your quiz results, average performance and topics that need
            more practice.
          </p>
        </div>

        {loading && (
          <div className="flex min-h-[500px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />
              <p className="mt-4 text-slate-400">Loading progress...</p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Quizzes completed"
                value={String(attempts.length)}
                description="Total submitted quizzes"
              />

              <StatCard
                label="Average score"
                value={`${averageScore}%`}
                description="Across all attempts"
              />

              <StatCard
                label="Best score"
                value={`${bestScore}%`}
                description="Highest quiz result"
              />

              <StatCard
                label="Needs more practice"
                value={weakestTopic}
                description="Lowest-scoring topic"
              />
            </div>

            <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-bold">Recent quiz attempts</h3>
                  <p className="mt-2 text-slate-400">
                    Your latest quiz scores and subjects.
                  </p>
                </div>

                <Link
                  href="/student/quiz"
                  className="rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3 font-semibold transition hover:opacity-90"
                >
                  Take another quiz
                </Link>
              </div>

              {attempts.length === 0 ? (
                <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
                  <div className="text-6xl">📊</div>

                  <h4 className="mt-5 text-2xl font-bold">
                    No quiz results yet
                  </h4>

                  <p className="mt-3 max-w-md text-slate-400">
                    Complete your first practice quiz and your results will
                    appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {attempts.map((attempt) => (
                    <article
                      key={attempt.id}
                      className="grid gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5 md:grid-cols-[1fr_auto]"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                            {attempt.subject}
                          </span>

                          <span className="rounded-full bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-300">
                            Grade {attempt.grade}
                          </span>

                          <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-400">
                            {attempt.difficulty}
                          </span>
                        </div>

                        <h4 className="mt-3 text-xl font-bold">
                          {attempt.topic}
                        </h4>

                        <p className="mt-2 text-sm text-slate-400">
                          {new Date(attempt.created_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 md:text-right">
                        <div>
                          <p className="text-sm text-slate-400">Score</p>
                          <p className="text-2xl font-bold">
                            {attempt.score}/{attempt.total_questions}
                          </p>
                        </div>

                        <div
                          className={`flex h-16 w-16 items-center justify-center rounded-full border text-lg font-bold ${
                            attempt.percentage >= 80
                              ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
                              : attempt.percentage >= 60
                              ? "border-amber-400/40 bg-amber-400/10 text-amber-300"
                              : "border-red-400/40 bg-red-400/10 text-red-300"
                          }`}
                        >
                          {attempt.percentage}%
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
      <p className="text-sm font-semibold text-cyan-300">{label}</p>
      <p className="mt-3 break-words text-3xl font-bold">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </article>
  );
}
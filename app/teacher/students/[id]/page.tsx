"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type StudentProfile = {
  id: string;
  full_name: string | null;
  role: string;
  created_at: string;
};

type QuizAttempt = {
  id: string;
  subject: string;
  topic: string;
  difficulty: string;
  score: number;
  total_questions: number;
  percentage: number;
  created_at: string;
};

export default function StudentDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const studentId = params.id;
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadStudent();
  }, [studentId]);

  async function loadStudent() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please sign in as a teacher.");
      }

      const { data: connection, error: connectionError } = await supabase
        .from("teacher_students")
        .select("student_id")
        .eq("teacher_id", user.id)
        .eq("student_id", studentId)
        .maybeSingle();

      if (connectionError) {
        throw connectionError;
      }

      if (!connection) {
        throw new Error("You do not have access to this student.");
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role, created_at")
        .eq("id", studentId)
        .single();

      if (profileError) {
        throw profileError;
      }

      const { data: attempts, error: attemptsError } = await supabase
        .from("quiz_attempts")
        .select(
          "id, subject, topic, difficulty, score, total_questions, percentage, created_at"
        )
        .eq("user_id", studentId)
        .order("created_at", { ascending: false });

      if (attemptsError) {
        throw attemptsError;
      }

      setStudent(profile as StudentProfile);
      setQuizAttempts((attempts ?? []) as QuizAttempt[]);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Student details could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  const averageScore = useMemo(() => {
    if (quizAttempts.length === 0) return 0;

    const total = quizAttempts.reduce(
      (sum, attempt) => sum + attempt.percentage,
      0
    );

    return Math.round(total / quizAttempts.length);
  }, [quizAttempts]);

  const bestScore = useMemo(() => {
    if (quizAttempts.length === 0) return 0;

    return Math.max(...quizAttempts.map((attempt) => attempt.percentage));
  }, [quizAttempts]);

  const weakestTopic = useMemo(() => {
    if (quizAttempts.length === 0) return "No data yet";

    return [...quizAttempts].sort(
      (a, b) => a.percentage - b.percentage
    )[0].topic;
  }, [quizAttempts]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">Student Profile</p>
          </div>

          <Link
            href="/teacher/students"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Students
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        {loading && (
          <div className="flex min-h-[520px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />
              <p className="mt-4 text-slate-400">
                Loading student profile...
              </p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200">
            {error}
          </div>
        )}

        {student && !loading && !error && (
          <>
            <div className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 text-3xl font-bold">
                  {(student.full_name || "S").charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-sm font-semibold text-cyan-300">
                    Connected student
                  </p>

                  <h2 className="mt-2 text-4xl font-bold">
                    {student.full_name || "Unnamed student"}
                  </h2>

                  <p className="mt-2 text-slate-400">
                    Role: {student.role}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Profile created:{" "}
                    {new Date(student.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Quizzes completed"
                value={String(quizAttempts.length)}
                description="Total submitted attempts"
              />

              <StatCard
                label="Average score"
                value={`${averageScore}%`}
                description="Across all quizzes"
              />

              <StatCard
                label="Best score"
                value={`${bestScore}%`}
                description="Highest quiz result"
              />

              <StatCard
                label="Needs practice"
                value={weakestTopic}
                description="Lowest-scoring topic"
              />
            </div>

            <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <div>
                <h3 className="text-2xl font-bold">Recent quiz activity</h3>
                <p className="mt-2 text-slate-400">
                  Review the student&apos;s latest results and weak areas.
                </p>
              </div>

              {quizAttempts.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                  <div className="text-6xl">📊</div>

                  <h4 className="mt-5 text-2xl font-bold">
                    No quiz activity yet
                  </h4>

                  <p className="mt-3 max-w-md text-slate-400">
                    Quiz results will appear here after the student submits
                    an attempt.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {quizAttempts.map((attempt) => (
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
                        
<div className="mt-4 flex justify-end">
  <button
    className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-600"
    onClick={() => router.push(`/teacher/quiz/${attempt.id}`)}
  >
    View Result
  </button>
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
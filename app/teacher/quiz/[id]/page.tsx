"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../../lib/supabase";

type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
};

type QuizData = {
  title?: string;
  questions: QuizQuestion[];
};

type QuizAttempt = {
  id: string;
  user_id: string;
  subject: string;
  grade: string;
  topic: string;
  difficulty: string;
  language: string;
  score: number;
  total_questions: number;
  percentage: number;
  answers: Record<string, number>;
  quiz_json: QuizData;
  created_at: string;
};

type StudentProfile = {
  id: string;
  full_name: string | null;
  role: string;
};

export default function TeacherQuizResultPage() {
  const params = useParams<{ id: string }>();
  const attemptId = params.id;

  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (attemptId) {
      void loadQuizResult();
    }
  }, [attemptId]);

  async function loadQuizResult() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        throw new Error("Please sign in as a teacher.");
      }

      const { data: quizAttempt, error: attemptError } = await supabase
        .from("quiz_attempts")
        .select(
          `
          id,
          user_id,
          subject,
          grade,
          topic,
          difficulty,
          language,
          score,
          total_questions,
          percentage,
          answers,
          quiz_json,
          created_at
        `
        )
        .eq("id", attemptId)
        .single();

      if (attemptError) {
        throw attemptError;
      }

     if (!quizAttempt) {
  setError("Quiz result was not found.");
  setLoading(false);
  return;
}

      const typedAttempt = quizAttempt as QuizAttempt;

      const { data: connection, error: connectionError } = await supabase
        .from("teacher_students")
        .select("student_id")
        .eq("teacher_id", user.id)
        .eq("student_id", typedAttempt.user_id)
        .maybeSingle();

      if (connectionError) {
        throw connectionError;
      }

      if (!connection) {
        throw new Error(
          "You do not have permission to view this student's quiz."
        );
      }

      const { data: studentProfile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", typedAttempt.user_id)
        .single();

      if (profileError) {
        throw profileError;
      }

      setAttempt(typedAttempt);
      setStudent(studentProfile as StudentProfile);
    } catch (loadError: unknown) {
      console.error("QUIZ RESULT ERROR:", loadError);

      const message =
        typeof loadError === "object" &&
        loadError !== null &&
        "message" in loadError &&
        typeof loadError.message === "string"
          ? loadError.message
          : "Quiz result could not be loaded.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  const questions = useMemo(() => {
    return attempt?.quiz_json?.questions ?? [];
  }, [attempt]);

  const correctCount = useMemo(() => {
    if (!attempt) return 0;

    return questions.reduce((total, question) => {
      const selectedAnswer = attempt.answers?.[String(question.id)];

      return total + (selectedAnswer === question.correctAnswer ? 1 : 0);
    }, 0);
  }, [attempt, questions]);

  const incorrectCount = Math.max(questions.length - correctCount, 0);

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-cyan-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-violet-600/15 blur-[140px]" />

      <header className="relative z-10 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">Quiz Result</p>
          </div>

          <Link
            href={
              attempt
                ? `/teacher/students/${attempt.user_id}`
                : "/teacher/students"
            }
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Back to student
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        {loading && (
          <div className="flex min-h-[550px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />
              <p className="mt-4 text-slate-400">
                Loading quiz result...
              </p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-3xl border border-red-500/30 bg-red-500/10 p-6">
            <h2 className="text-xl font-bold text-red-200">
              Quiz result could not be opened
            </h2>

            <p className="mt-3 text-red-200">{error}</p>

            <button
              type="button"
              onClick={loadQuizResult}
              className="mt-5 rounded-xl bg-red-500/20 px-5 py-3 font-semibold text-red-100 transition hover:bg-red-500/30"
            >
              Try again
            </button>
          </div>
        )}

        {attempt && !loading && !error && (
          <>
            <section className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <p className="text-sm font-semibold text-cyan-300">
                    Student quiz attempt
                  </p>

                  <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                    {attempt.quiz_json?.title ||
                      `${attempt.topic} Quiz`}
                  </h2>

                  <p className="mt-3 text-lg text-slate-300">
                    {student?.full_name || "Unnamed student"}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Badge text={attempt.subject} />
                    <Badge text={`Grade ${attempt.grade}`} />
                    <Badge text={attempt.difficulty} />
                    <Badge text={attempt.language} />
                  </div>

                  <p className="mt-5 text-sm text-slate-500">
                    Submitted:{" "}
                    {new Date(attempt.created_at).toLocaleString()}
                  </p>
                </div>

                <div
                  className={`flex h-32 w-32 shrink-0 flex-col items-center justify-center rounded-full border-4 ${
                    attempt.percentage >= 80
                      ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
                      : attempt.percentage >= 60
                        ? "border-amber-400/50 bg-amber-400/10 text-amber-300"
                        : "border-red-400/50 bg-red-400/10 text-red-300"
                  }`}
                >
                  <span className="text-3xl font-bold">
                    {attempt.percentage}%
                  </span>
                  <span className="mt-1 text-sm">
                    {attempt.score}/{attempt.total_questions}
                  </span>
                </div>
              </div>
            </section>

            <section className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Total questions"
                value={String(questions.length)}
              />

              <StatCard
                label="Correct answers"
                value={String(correctCount)}
                valueClassName="text-emerald-300"
              />

              <StatCard
                label="Incorrect answers"
                value={String(incorrectCount)}
                valueClassName="text-red-300"
              />

              <StatCard
                label="Final score"
                value={`${attempt.percentage}%`}
              />
            </section>

            <section className="mt-8">
              <div>
                <p className="text-sm font-semibold text-cyan-300">
                  Detailed review
                </p>

                <h3 className="mt-2 text-3xl font-bold">
                  Questions and answers
                </h3>

                <p className="mt-3 text-slate-400">
                  Compare the student&apos;s answers with the correct
                  answers and explanations.
                </p>
              </div>

              {questions.length === 0 ? (
                <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
                  <p className="text-slate-400">
                    No question data was saved for this quiz.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {questions.map((question, index) => {
                    const selectedAnswer =
                      attempt.answers?.[String(question.id)];

                    const isCorrect =
                      selectedAnswer === question.correctAnswer;

                    const selectedText =
                      typeof selectedAnswer === "number"
                        ? question.options?.[selectedAnswer]
                        : undefined;

                    const correctText =
                      question.options?.[question.correctAnswer];

                    return (
                      <article
                        key={`${question.id}-${index}`}
                        className={`rounded-3xl border p-6 ${
                          isCorrect
                            ? "border-emerald-400/30 bg-emerald-400/[0.07]"
                            : "border-red-400/30 bg-red-400/[0.06]"
                        }`}
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-violet-300">
                              Question {index + 1}
                            </p>

                            <h4 className="mt-2 text-xl font-bold leading-8">
                              {question.question}
                            </h4>
                          </div>

                          <span
                            className={`w-fit rounded-full px-3 py-1 text-sm font-semibold ${
                              isCorrect
                                ? "bg-emerald-400/15 text-emerald-300"
                                : "bg-red-400/15 text-red-300"
                            }`}
                          >
                            {isCorrect ? "✓ Correct" : "✕ Incorrect"}
                          </span>
                        </div>

                        <div className="mt-6 grid gap-4 lg:grid-cols-2">
                          <AnswerBox
                            title="Student answer"
                            value={
                              selectedText ||
                              "No answer was submitted"
                            }
                            correct={isCorrect}
                          />

                          <AnswerBox
                            title="Correct answer"
                            value={
                              correctText ||
                              "Correct answer unavailable"
                            }
                            correct
                          />
                        </div>

                        <div className="mt-5 grid gap-3">
                          {question.options?.map(
                            (option, optionIndex) => {
                              const isSelected =
                                selectedAnswer === optionIndex;

                              const isCorrectOption =
                                question.correctAnswer === optionIndex;

                              let optionClass =
                                "border-white/10 bg-slate-900/60 text-slate-300";

                              if (isCorrectOption) {
                                optionClass =
                                  "border-emerald-400/40 bg-emerald-400/10 text-emerald-200";
                              } else if (isSelected) {
                                optionClass =
                                  "border-red-400/40 bg-red-400/10 text-red-200";
                              }

                              return (
                                <div
                                  key={`${question.id}-${optionIndex}`}
                                  className={`flex items-start gap-3 rounded-2xl border p-4 ${optionClass}`}
                                >
                                  <span className="font-bold">
                                    {String.fromCharCode(
                                      65 + optionIndex
                                    )}
                                    .
                                  </span>

                                  <span className="flex-1">
                                    {option}
                                  </span>

                                  {isCorrectOption && (
                                    <span className="text-sm font-semibold text-emerald-300">
                                      Correct
                                    </span>
                                  )}

                                  {isSelected &&
                                    !isCorrectOption && (
                                      <span className="text-sm font-semibold text-red-300">
                                        Selected
                                      </span>
                                    )}
                                </div>
                              );
                            }
                          )}
                        </div>

                        {question.explanation && (
                          <div className="mt-5 rounded-2xl border border-violet-400/20 bg-violet-400/[0.07] p-5">
                            <p className="text-sm font-semibold text-violet-300">
                              Explanation
                            </p>

                            <p className="mt-2 leading-7 text-slate-300">
                              {question.explanation}
                            </p>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}
      </section>
    </main>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-slate-300">
      {text}
    </span>
  );
}

function StatCard({
  label,
  value,
  valueClassName = "text-white",
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
      <p className="text-sm font-semibold text-cyan-300">
        {label}
      </p>

      <p className={`mt-3 text-3xl font-bold ${valueClassName}`}>
        {value}
      </p>
    </article>
  );
}

function AnswerBox({
  title,
  value,
  correct,
}: {
  title: string;
  value: string;
  correct: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border p-5 ${
        correct
          ? "border-emerald-400/30 bg-emerald-400/10"
          : "border-red-400/30 bg-red-400/10"
      }`}
    >
      <p className="text-sm font-semibold text-slate-400">
        {title}
      </p>

      <p className="mt-2 leading-7 text-white">{value}</p>
    </div>
  );
}
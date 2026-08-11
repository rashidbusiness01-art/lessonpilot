"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../../../lib/supabase";

type Quiz = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
};

type Question = {
  id: string;
  quiz_id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
};

export default function QuizViewPage() {
  const params = useParams<{ id: string }>();
  const quizId = params.id;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (quizId) {
      void loadQuiz();
    }
  }, [quizId]);

  async function loadQuiz() {
    setLoading(true);
    setError("");

    try {
      const { data: quizData, error: quizError } = await supabase
        .from("quizzes")
        .select("id, title, description, created_at")
        .eq("id", quizId)
        .single();

      if (quizError) {
        throw quizError;
      }

      const { data: questionData, error: questionError } =
        await supabase
          .from("quiz_questions")
          .select(
            "id, quiz_id, question, option_a, option_b, option_c, option_d, correct_answer"
          )
          .eq("quiz_id", quizId)
          .order("created_at", { ascending: true });

      if (questionError) {
        throw questionError;
      }

      setQuiz(quizData);
      setQuestions(questionData ?? []);
    } catch (err: unknown) {
      console.error("QUIZ VIEW ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Quiz could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-slate-400">Loading quiz...</p>
      </main>
    );
  }

  if (error || !quiz) {
    return (
      <main className="min-h-screen bg-slate-950 p-8 text-white">
        <div className="mx-auto max-w-5xl rounded-3xl border border-red-500/30 bg-red-500/10 p-6">
          <h1 className="text-xl font-bold text-red-200">
            Quiz could not be opened
          </h1>

          <p className="mt-3 text-red-200">
            {error || "Quiz not found."}
          </p>

          <Link
            href="/teacher/quiz"
            className="mt-5 inline-block rounded-xl border border-white/15 px-4 py-2"
          >
            ← Back to quizzes
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8">
          <Link
            href="/teacher/quiz"
            className="text-sm font-semibold text-cyan-300"
          >
            ← Back to quizzes
          </Link>

          <p className="mt-8 text-sm font-semibold text-cyan-300">
            Teacher Quiz
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            {quiz.title}
          </h1>

          <p className="mt-3 text-slate-400">
            {quiz.description || "No description"}
          </p>

          <div className="mt-5 flex gap-3 text-sm">
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {questions.length} questions
            </span>

            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-slate-400">
              {new Date(quiz.created_at).toLocaleString()}
            </span>
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-10 text-center">
            <p className="text-slate-400">
              No questions found for this quiz.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {questions.map((question, index) => {
              const options = [
                { letter: "A", text: question.option_a },
                { letter: "B", text: question.option_b },
                { letter: "C", text: question.option_c },
                { letter: "D", text: question.option_d },
              ];

              return (
                <article
                  key={question.id}
                  className="rounded-3xl border border-white/10 bg-white/[0.05] p-6"
                >
                  <p className="text-sm font-semibold text-violet-300">
                    Question {index + 1}
                  </p>

                  <h2 className="mt-2 text-xl font-bold leading-8">
                    {question.question}
                  </h2>

                  <div className="mt-5 grid gap-3">
                    {options.map((option) => {
                      const isCorrect =
                        question.correct_answer
                          ?.trim()
                          .toUpperCase() === option.letter;

                      return (
                        <div
                          key={option.letter}
                          className={`rounded-2xl border p-4 ${
                            isCorrect
                              ? "border-emerald-400/40 bg-emerald-400/10"
                              : "border-white/10 bg-slate-900/60"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <p>
                              <span className="mr-3 font-bold">
                                {option.letter}.
                              </span>

                              {option.text}
                            </p>

                            {isCorrect && (
                              <span className="rounded-full border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                                ✓ Correct
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";

type Quiz = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
};

type AnswerLetter = "A" | "B" | "C" | "D";

type QuizQuestion = {
  id: string;
  quiz_id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: AnswerLetter;
  created_at: string;
};

export default function StudentTeacherQuizPage() {
  const params = useParams<{ id: string }>();
  const quizId = params.id;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, AnswerLetter>>({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [score, setScore] = useState(0);
  const [percentage, setPercentage] = useState(0);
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

      if (!quizData) {
        throw new Error("Quiz was not found.");
      }

      const { data: questionData, error: questionError } = await supabase
        .from("quiz_questions")
        .select(`
          id,
          quiz_id,
          question,
          option_a,
          option_b,
          option_c,
          option_d,
          correct_answer,
          created_at
        `)
        .eq("quiz_id", quizId)
        .order("created_at", { ascending: true });

      if (questionError) {
        throw questionError;
      }

      setQuiz(quizData as Quiz);
      setQuestions((questionData ?? []) as QuizQuestion[]);
    } catch (loadError: unknown) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Quiz could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(questionId: string, answer: AnswerLetter) {
    if (submitted || submitting) {
      return;
    }

    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: answer,
    }));

    setError("");
  }

  async function submitQuiz() {
    if (!quiz || questions.length === 0 || submitting) {
      return;
    }

    if (Object.keys(answers).length !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    setSubmitting(true);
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
        throw new Error("Please sign in before submitting the quiz.");
      }

      const calculatedScore = questions.reduce((total, question) => {
        return total + (answers[question.id] === question.correct_answer ? 1 : 0);
      }, 0);

      const calculatedPercentage = Math.round(
        (calculatedScore / questions.length) * 100
      );

      /*
       * quiz_attempts cədvəlində subject, grade, topic,
       * difficulty və language hazırda NOT NULL-dır.
       * Teacher quiz üçün müvəqqəti uyğun dəyərlər yazılır.
       */
      const { error: saveError } = await supabase
        .from("quiz_attempts")
        .insert({
          user_id: user.id,
          quiz_id: quiz.id,
          subject: "Teacher Quiz",
          grade: "Not specified",
          topic: quiz.title,
          difficulty: "Teacher assigned",
          language: "English",
          score: calculatedScore,
          total_questions: questions.length,
          percentage: calculatedPercentage,
          answers,
          quiz_json: {
            quiz,
            questions,
          },
        });

      if (saveError) {
        throw saveError;
      }

      setScore(calculatedScore);
      setPercentage(calculatedPercentage);
      setSubmitted(true);
    } catch (submitError: unknown) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Quiz result could not be saved."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function getOptions(question: QuizQuestion) {
    return [
      { letter: "A" as const, text: question.option_a },
      { letter: "B" as const, text: question.option_b },
      { letter: "C" as const, text: question.option_c },
      { letter: "D" as const, text: question.option_d },
    ];
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />

          <p className="mt-5 text-lg text-slate-300">Loading quiz...</p>
        </div>
      </main>
    );
  }

  if (error && !quiz) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/student/quiz/library"
            className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
          >
            ← Back to available quizzes
          </Link>

          <div className="mt-8 rounded-3xl border border-red-500/30 bg-red-500/10 p-7">
            <h1 className="text-2xl font-bold text-red-200">
              Quiz could not be opened
            </h1>

            <p className="mt-3 text-red-100">{error}</p>

            <button
              type="button"
              onClick={() => void loadQuiz()}
              className="mt-6 rounded-xl bg-red-500 px-5 py-3 font-semibold transition hover:bg-red-400"
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">Assigned Quiz</p>
          </div>

          <Link
            href="/student/quiz/library"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Quiz Library
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-8">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 md:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
            Teacher quiz
          </p>

          <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
            <div>
              <h2 className="text-3xl font-bold md:text-4xl">
                {quiz?.title}
              </h2>

              {quiz?.description && (
                <p className="mt-3 max-w-3xl leading-7 text-slate-400">
                  {quiz.description}
                </p>
              )}

              <p className="mt-4 text-sm text-slate-500">
                {questions.length}{" "}
                {questions.length === 1 ? "question" : "questions"}
              </p>
            </div>

            {submitted && (
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-6 py-4 text-center">
                <p className="text-sm text-cyan-200">Your result</p>

                <p className="mt-1 text-3xl font-bold">
                  {score}/{questions.length}
                </p>

                <p className="mt-1 font-semibold text-cyan-200">
                  {percentage}%
                </p>
              </div>
            )}
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6">
            <h2 className="text-xl font-bold text-amber-200">
              This quiz has no questions
            </h2>

            <p className="mt-2 text-amber-100">
              Ask the teacher to add questions to this quiz.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-6">
              {questions.map((question, questionIndex) => {
                const selectedAnswer = answers[question.id];
                const answeredCorrectly =
                  selectedAnswer === question.correct_answer;

                return (
                  <article
                    key={question.id}
                    className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <p className="text-sm font-semibold text-violet-300">
                      Question {questionIndex + 1}
                    </p>

                    <h3 className="mt-3 text-xl font-bold leading-8">
                      {question.question}
                    </h3>

                    <div className="mt-6 grid gap-3">
                      {getOptions(question).map((option) => {
                        const isSelected = selectedAnswer === option.letter;
                        const isCorrect =
                          question.correct_answer === option.letter;

                        let optionClasses =
                          "border-white/10 bg-white/[0.03] hover:border-cyan-400/50 hover:bg-white/[0.06]";

                        if (!submitted && isSelected) {
                          optionClasses =
                            "border-cyan-400 bg-cyan-400/10";
                        }

                        if (submitted && isCorrect) {
                          optionClasses =
                            "border-emerald-400 bg-emerald-400/10";
                        }

                        if (submitted && isSelected && !isCorrect) {
                          optionClasses =
                            "border-red-400 bg-red-400/10";
                        }

                        return (
                          <button
                            key={option.letter}
                            type="button"
                            disabled={submitted || submitting}
                            onClick={() =>
                              selectAnswer(question.id, option.letter)
                            }
                            className={`rounded-2xl border p-4 text-left transition disabled:cursor-default ${optionClasses}`}
                          >
                            <span className="mr-3 font-bold text-cyan-300">
                              {option.letter}.
                            </span>

                            {option.text}
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div
                        className={`mt-5 rounded-2xl border p-4 ${
                          answeredCorrectly
                            ? "border-emerald-400/30 bg-emerald-400/10"
                            : "border-amber-400/30 bg-amber-400/10"
                        }`}
                      >
                        <p className="font-semibold">
                          {answeredCorrectly
                            ? "Correct"
                            : `Correct answer: ${question.correct_answer}`}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            {error && (
              <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
                {error}
              </div>
            )}

            <div className="mt-7 flex flex-wrap gap-3">
              {!submitted ? (
                <button
                  type="button"
                  onClick={() => void submitQuiz()}
                  disabled={submitting}
                  className="rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-7 py-3 font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Submitting..." : "Submit Quiz"}
                </button>
              ) : (
                <Link
                  href="/student/quiz/library"
                  className="rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-7 py-3 font-bold transition hover:opacity-90"
                >
                  Back to Quiz Library
                </Link>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
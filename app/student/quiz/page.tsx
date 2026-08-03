"use client";

import { supabase } from "../../lib/supabase";
import Link from "next/link";
import { FormEvent, useState } from "react";

type QuizQuestion = {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
};

type Quiz = {
  title: string;
  questions: QuizQuestion[];
};

export default function StudentQuizPage() {
  const [subject, setSubject] = useState("Biology");
  const [grade, setGrade] = useState("7");
  const [topic, setTopic] = useState("");
  const [questionCount, setQuestionCount] = useState("5");
  const [difficulty, setDifficulty] = useState("Medium");
  const [language, setLanguage] = useState("English");

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!topic.trim() || loading) return;

    setLoading(true);
    setError("");
    setQuiz(null);
    setAnswers({});
    setSubmitted(false);

    try {
      const response = await fetch("/api/quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          grade,
          topic: topic.trim(),
          questionCount: Number(questionCount),
          difficulty,
          language,
        }),
      });

      const data = (await response.json()) as {
        quiz?: Quiz;
        error?: string;
      };

      if (!response.ok || !data.quiz) {
        throw new Error(data.error || "Quiz could not be generated.");
      }

      setQuiz(data.quiz);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function selectAnswer(questionId: number, optionIndex: number) {
    if (submitted) return;

    setAnswers((current) => ({
      ...current,
      [questionId]: optionIndex,
    }));
  }

  async function submitQuiz() {
  if (!quiz) return;

  if (Object.keys(answers).length !== quiz.questions.length) {
    setError("Please answer all questions before submitting.");
    return;
  }

  setError("");

  const calculatedScore = quiz.questions.reduce((total, question) => {
    return (
      total +
      (answers[question.id] === question.correctAnswer ? 1 : 0)
    );
  }, 0);

  const percentage = Math.round(
    (calculatedScore / quiz.questions.length) * 100
  );

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("Please sign in before submitting the quiz.");
    }

    const { error: saveError } = await supabase
      .from("quiz_attempts")
      .insert({
        user_id: user.id,
        subject,
        grade,
        topic,
        difficulty,
        language,
        score: calculatedScore,
        total_questions: quiz.questions.length,
        percentage,
        answers,
        quiz_json: quiz,
      });

    if (saveError) {
      throw saveError;
    }

    setSubmitted(true);
  } catch (submitError) {
    setError(
      submitError instanceof Error
        ? submitError.message
        : "Quiz result could not be saved."
    );
  }
}
  const score =
    quiz?.questions.reduce((total, question) => {
      return total + (answers[question.id] === question.correctAnswer ? 1 : 0);
    }, 0) ?? 0;

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">Practice Quiz</p>
          </div>

          <Link
            href="/student"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Student Workspace
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[340px_1fr]">
        <form
          onSubmit={generateQuiz}
          className="h-fit rounded-3xl border border-white/10 bg-white/[0.05] p-6"
        >
          <h2 className="text-2xl font-bold">Create a practice quiz</h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Choose your learning settings and let AI create a quiz for you.
          </p>

          <div className="mt-6 space-y-5">
            <FieldLabel label="Subject">
              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              />
            </FieldLabel>

            <FieldLabel label="Grade">
              <select
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (item) => (
                    <option key={item} value={item}>
                      Grade {item}
                    </option>
                  )
                )}
              </select>
            </FieldLabel>

            <FieldLabel label="Topic">
              <input
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Example: Photosynthesis"
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400 disabled:opacity-60"
              />
            </FieldLabel>

            <FieldLabel label="Number of questions">
              <select
                value={questionCount}
                onChange={(event) => setQuestionCount(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                <option value="5">5 questions</option>
                <option value="10">10 questions</option>
                <option value="15">15 questions</option>
                <option value="20">20 questions</option>
              </select>
            </FieldLabel>

            <FieldLabel label="Difficulty">
              <select
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                <option>Easy</option>
                <option>Medium</option>
                <option>Hard</option>
              </select>
            </FieldLabel>

            <FieldLabel label="Language">
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                <option>English</option>
                <option>Azerbaijani</option>
                <option>Russian</option>
                <option>Turkish</option>
              </select>
            </FieldLabel>
          </div>

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-4 font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating quiz..." : "Generate Quiz"}
          </button>
        </form>

        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          {!quiz && !loading && (
            <div className="flex min-h-[650px] flex-col items-center justify-center text-center">
              <div className="text-7xl">📝</div>

              <h2 className="mt-5 text-3xl font-bold">
                Your practice quiz will appear here
              </h2>

              <p className="mt-3 max-w-xl text-slate-400">
                Enter a topic, choose the difficulty and generate a personalised
                quiz.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex min-h-[650px] flex-col items-center justify-center text-center">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />

              <h2 className="mt-6 text-2xl font-bold">
                AI is creating your quiz...
              </h2>

              <p className="mt-2 text-slate-400">
                Preparing questions, answers and explanations.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
              {error}
            </div>
          )}

          {quiz && !loading && (
            <div>
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <p className="text-sm font-semibold text-cyan-300">
                    AI-generated practice quiz
                  </p>

                  <h2 className="mt-2 text-3xl font-bold">{quiz.title}</h2>

                  <p className="mt-2 text-slate-400">
                    {subject} · Grade {grade} · {difficulty} · {language}
                  </p>
                </div>

                {submitted && (
                  <div className="rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-5 py-3 text-center">
                    <p className="text-sm text-cyan-200">Your score</p>
                    <p className="text-2xl font-bold">
                      {score}/{quiz.questions.length}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 space-y-6">
                {quiz.questions.map((question, questionIndex) => {
                  const selectedAnswer = answers[question.id];
                  const isCorrect =
                    selectedAnswer === question.correctAnswer;

                  return (
                    <article
                      key={question.id}
                      className="rounded-3xl border border-white/10 bg-slate-900/70 p-6"
                    >
                      <p className="text-sm font-semibold text-violet-300">
                        Question {questionIndex + 1}
                      </p>

                      <h3 className="mt-2 text-xl font-bold leading-8">
                        {question.question}
                      </h3>

                      <div className="mt-5 grid gap-3">
                        {question.options.map((option, optionIndex) => {
                          const isSelected = selectedAnswer === optionIndex;
                          const isCorrectOption =
                            optionIndex === question.correctAnswer;

                          let optionClass =
                            "border-white/10 bg-white/[0.03] hover:border-cyan-400/40 hover:bg-white/[0.06]";

                          if (isSelected && !submitted) {
                            optionClass =
                              "border-cyan-400 bg-cyan-400/10";
                          }

                          if (submitted && isCorrectOption) {
                            optionClass =
                              "border-emerald-400 bg-emerald-400/10";
                          }

                          if (
                            submitted &&
                            isSelected &&
                            !isCorrectOption
                          ) {
                            optionClass =
                              "border-red-400 bg-red-400/10";
                          }

                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() =>
                                selectAnswer(question.id, optionIndex)
                              }
                              disabled={submitted}
                              className={`rounded-2xl border p-4 text-left transition ${optionClass}`}
                            >
                              <span className="mr-3 font-bold text-cyan-300">
                                {String.fromCharCode(65 + optionIndex)}.
                              </span>

                              {option}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <div
                          className={`mt-5 rounded-2xl border p-4 ${
                            isCorrect
                              ? "border-emerald-400/30 bg-emerald-400/10"
                              : "border-amber-400/30 bg-amber-400/10"
                          }`}
                        >
                          <p className="font-semibold">
                            {isCorrect
                              ? "Correct answer"
                              : "Review this question"}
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

              <div className="mt-6 flex flex-wrap gap-3">
                {!submitted ? (
                  <button
                    type="button"
                    onClick={submitQuiz}
                    className="rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 font-bold transition hover:opacity-90"
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                      setError("");
                    }}
                    className="rounded-2xl border border-white/15 px-6 py-3 font-bold transition hover:bg-white/10"
                  >
                    Try Again
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setQuiz(null);
                    setAnswers({});
                    setSubmitted(false);
                    setError("");
                  }}
                  className="rounded-2xl border border-white/15 px-6 py-3 font-bold transition hover:bg-white/10"
                >
                  Create New Quiz
                </button>
              </div>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function FieldLabel({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-400">{label}</span>
      {children}
    </label>
  );
}
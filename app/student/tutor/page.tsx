"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type Message = {
  id: number;
  role: "student" | "assistant";
  content: string;
};

export default function TutorPage() {
  const [question, setQuestion] = useState("");
  const [subject, setSubject] = useState("General");
  const [grade, setGrade] = useState("7");
  const [language, setLanguage] = useState("English");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askTutor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanQuestion = question.trim();

    if (!cleanQuestion || loading) return;

    const studentMessage: Message = {
      id: Date.now(),
      role: "student",
      content: cleanQuestion,
    };

    setMessages((current) => [...current, studentMessage]);
    setQuestion("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: cleanQuestion,
          subject,
          grade,
          language,
        }),
      });

      const data = (await response.json()) as {
        answer?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "AI Tutor could not respond.");
      }

      const assistantMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.answer || "No answer was returned.",
      };

      setMessages((current) => [...current, assistantMessage]);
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

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">AI Tutor</p>
          </div>

          <Link
            href="/student"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Student Workspace
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[300px_1fr]">
        <aside className="h-fit rounded-3xl border border-white/10 bg-white/[0.05] p-5">
          <h2 className="text-lg font-bold">Learning settings</h2>

          <div className="mt-5 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Subject
              </span>

              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Grade
              </span>

              <select
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400"
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (item) => (
                    <option key={item} value={item}>
                      Grade {item}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Answer language
              </span>

              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400"
              >
                <option>English</option>
                <option>Azerbaijani</option>
                <option>Russian</option>
                <option>Turkish</option>
              </select>
            </label>
          </div>
        </aside>

        <section className="flex min-h-[650px] flex-col rounded-3xl border border-white/10 bg-white/[0.04]">
          <div className="border-b border-white/10 p-6">
            <p className="text-sm font-semibold text-cyan-300">
              Personal learning assistant
            </p>

            <h2 className="mt-2 text-3xl font-bold">
              What do you need help with?
            </h2>

            <p className="mt-2 text-slate-400">
              Ask a question and receive a clear, step-by-step explanation.
            </p>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {messages.length === 0 && (
              <div className="flex min-h-[330px] flex-col items-center justify-center text-center">
                <div className="text-6xl">🤖</div>

                <h3 className="mt-5 text-2xl font-bold">
                  Your AI Tutor is ready
                </h3>

                <p className="mt-3 max-w-md text-slate-400">
                  Try asking: “Explain photosynthesis in simple language.”
                </p>
              </div>
            )}

            {messages.map((message) => (
              <article
                key={message.id}
                className={`max-w-[85%] rounded-2xl p-4 ${
                  message.role === "student"
                    ? "ml-auto bg-gradient-to-r from-cyan-600 to-blue-600"
                    : "border border-white/10 bg-slate-900"
                }`}
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/60">
                  {message.role === "student" ? "You" : "LessonPilot AI"}
                </p>

                <p className="whitespace-pre-wrap leading-7">
                  {message.content}
                </p>
              </article>
            ))}

            {loading && (
              <article className="max-w-[85%] rounded-2xl border border-white/10 bg-slate-900 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
                  <span className="text-slate-300">
                    AI Tutor is thinking...
                  </span>
                </div>
              </article>
            )}

            {error && (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
                {error}
              </div>
            )}
          </div>

          <form
            onSubmit={askTutor}
            className="border-t border-white/10 p-5"
          >
            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask your question..."
              rows={3}
              disabled={loading}
              className="w-full resize-none rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400 disabled:opacity-60"
            />

            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="mt-3 w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Thinking..." : "Ask AI Tutor"}
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}
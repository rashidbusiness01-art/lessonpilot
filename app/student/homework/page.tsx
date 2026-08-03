"use client";

import { useState, FormEvent } from "react";

export default function StudentHomeworkPage() {
  const [subject, setSubject] = useState("General");
  const [grade, setGrade] = useState("Grade 7");
  const [language, setLanguage] = useState("English");
  const [question, setQuestion] = useState("");

  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function askHomework(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setAnswer("");

    try {
      const response = await fetch("/api/homework", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          grade,
          language,
          question,
          helpMode: "Step-by-step guidance",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setAnswer(data.answer);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-3xl font-bold">Homework Helper</h1>

      <form onSubmit={askHomework} className="mt-8 space-y-4">

        <input
          value={subject}
          onChange={(e)=>setSubject(e.target.value)}
          placeholder="Subject"
          className="w-full rounded-xl bg-slate-900 p-3"
        />

        <input
          value={grade}
          onChange={(e)=>setGrade(e.target.value)}
          placeholder="Grade"
          className="w-full rounded-xl bg-slate-900 p-3"
        />

        <textarea
          rows={8}
          value={question}
          onChange={(e)=>setQuestion(e.target.value)}
          placeholder="Paste your homework here..."
          className="w-full rounded-xl bg-slate-900 p-3"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-cyan-600 px-6 py-3"
        >
          {loading ? "Thinking..." : "Help Me"}
        </button>

      </form>

      {error && (
        <p className="mt-6 text-red-400">{error}</p>
      )}

      {answer && (
        <div className="mt-8 whitespace-pre-wrap rounded-2xl bg-slate-900 p-6">
          {answer}
        </div>
      )}
    </main>
  );
}
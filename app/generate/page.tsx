"use client";

import { useState } from "react";

export default function GeneratePage() {
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [topic, setTopic] = useState("");
  const [country, setCountry] = useState("Azerbaijan");
  const [materialType, setMaterialType] = useState("Lesson Plan");

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateMaterial() {
    if (!subject || !grade || !topic) {
      setError("Please complete Subject, Grade and Topic.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          grade,
          topic,
          country,
          materialType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Generation failed.");
      }

      setResult(data.result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-white">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <p className="text-sm font-semibold text-violet-300">
            LessonPilot AI
          </p>

          <h1 className="mt-2 text-3xl font-bold">
            Generate teaching material
          </h1>

          <div className="mt-8 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Subject
              </span>

              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Biology"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Grade
              </span>

              <input
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                placeholder="7"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Topic
              </span>

              <input
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Photosynthesis"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-violet-500"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Country / curriculum
              </span>

              <select
                value={country}
                onChange={(event) => setCountry(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
              >
                <option>Azerbaijan</option>
                <option>United States</option>
                <option>United Kingdom</option>
                <option>Turkey</option>
                <option>Australia</option>
                <option>Cambridge</option>
                <option>IB</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Material type
              </span>

              <select
                value={materialType}
                onChange={(event) => setMaterialType(event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3"
              >
                <option>Lesson Plan</option>
                <option>Quiz</option>
                <option>Worksheet</option>
                <option>Homework</option>
                <option>Exam</option>
              </select>
            </label>

            <button
              type="button"
              onClick={generateMaterial}
              disabled={loading}
              className="w-full rounded-xl bg-violet-500 px-5 py-4 font-semibold hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Generating..." : "Generate with AI"}
            </button>

            {error && (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">
          <h2 className="text-2xl font-bold">Generated material</h2>

          <div className="mt-6 min-h-[500px] whitespace-pre-wrap rounded-2xl bg-slate-950 p-6 leading-7 text-slate-200">
            {result || "Your generated material will appear here."}
          </div>
        </section>
      </div>
    </main>
  );
}
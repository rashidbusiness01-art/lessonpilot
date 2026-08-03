"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type Flashcard = {
  id: number;
  front: string;
  back: string;
};

type FlashcardSet = {
  title: string;
  cards: Flashcard[];
};

export default function StudentFlashcardsPage() {
  const [subject, setSubject] = useState("Biology");
  const [grade, setGrade] = useState("Grade 7");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("Medium");
  const [language, setLanguage] = useState("English");
  const [cardCount, setCardCount] = useState(10);

  const [flashcards, setFlashcards] = useState<FlashcardSet | null>(null);

  const [currentCard, setCurrentCard] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateFlashcards(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
console.log("Generate Flashcards clicked");
    if (!topic.trim()) {
      setError("Please enter a topic.");
      return;
    }

    setLoading(true);
    setError("");
    setFlashcards(null);
    setCurrentCard(0);
    setFlipped(false);

    try {
      const response = await fetch("/api/flashcards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          grade,
          topic,
          difficulty,
          language,
          cardCount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setFlashcards(data.flashcards);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Flashcards could not be generated."
      );
    } finally {
      setLoading(false);
    }
  }
    function nextCard() {
    if (!flashcards) return;

    setFlipped(false);

    setCurrentCard((current) =>
      current === flashcards.cards.length - 1 ? current : current + 1
    );
  }

  function previousCard() {
    if (!flashcards) return;

    setFlipped(false);

    setCurrentCard((current) => (current === 0 ? 0 : current - 1));
  }

  const card = flashcards?.cards[currentCard];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 p-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">LessonPilot</h1>
          <p className="text-cyan-300">AI Flashcards</p>
        </div>

        <Link
          href="/student"
          className="px-4 py-2 rounded-xl border border-white/20 hover:bg-white/10"
        >
          ← Student Workspace
        </Link>
      </header>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-[340px_1fr] gap-6 p-6"></div>
              <form
          onSubmit={generateFlashcards}
          className="h-fit rounded-3xl border border-white/10 bg-white/[0.05] p-6"
        >
          <h2 className="text-2xl font-bold">Create flashcards</h2>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Choose a topic and let AI create a personalised study set.
          </p>

          <div className="mt-6 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Subject
              </span>

              <input
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Grade
              </span>

              <select
                value={grade}
                onChange={(event) => setGrade(event.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                {Array.from({ length: 12 }, (_, index) => index + 1).map(
                  (item) => (
                    <option key={item} value={`Grade ${item}`}>
                      Grade {item}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Topic
              </span>

              <input
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                placeholder="Example: Photosynthesis"
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400 disabled:opacity-60"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Number of cards
              </span>

              <select
                value={cardCount}
                onChange={(event) => setCardCount(Number(event.target.value))}
                disabled={loading}
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
              >
                <option value={5}>5 cards</option>
                <option value={10}>10 cards</option>
                <option value={15}>15 cards</option>
                <option value={20}>20 cards</option>
                <option value={30}>30 cards</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Difficulty
              </span>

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
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-400">
                Language
              </span>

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
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            className="mt-6 w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-4 font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating flashcards..." : "Generate Flashcards"}
          </button>
        </form>

        <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          {!flashcards && !loading && (
            <div className="flex min-h-[650px] flex-col items-center justify-center text-center">
              <div className="text-7xl">🧠</div>

              <h2 className="mt-5 text-3xl font-bold">
                Your flashcards will appear here
              </h2>

              <p className="mt-3 max-w-xl text-slate-400">
                Enter a topic and generate a personalised study set.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex min-h-[650px] flex-col items-center justify-center text-center">
              <div className="h-14 w-14 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />

              <h2 className="mt-6 text-2xl font-bold">
                AI is creating your flashcards...
              </h2>

              <p className="mt-2 text-slate-400">
                Preparing key concepts, definitions and examples.
              </p>
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
              {error}
            </div>
          )}

          {flashcards && card && !loading && (
            <div>
              <div className="border-b border-white/10 pb-6">
                <p className="text-sm font-semibold text-cyan-300">
                  AI-generated flashcard set
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  {flashcards.title}
                </h2>

                <p className="mt-2 text-slate-400">
                  {subject} · {grade} · {difficulty} · {language}
                </p>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setFlipped((current) => !current)}
                  className="flex min-h-[380px] w-full flex-col items-center justify-center rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-center shadow-2xl transition hover:border-cyan-400/50"
                >
                  <p className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
                    {flipped ? "Answer" : "Question"}
                  </p>

                  <p className="mt-6 max-w-2xl text-3xl font-bold leading-relaxed">
                    {flipped ? card.back : card.front}
                  </p>

                  <p className="mt-8 text-sm text-slate-500">
                    Click the card to flip
                  </p>
                </button>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={previousCard}
                    disabled={currentCard === 0}
                    className="rounded-2xl border border-white/15 px-5 py-3 font-semibold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Previous
                  </button>

                  <div className="text-center">
                    <p className="text-sm text-slate-400">Card</p>
                    <p className="text-xl font-bold">
                      {currentCard + 1}/{flashcards.cards.length}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={nextCard}
                    disabled={currentCard === flashcards.cards.length - 1}
                    className="rounded-2xl border border-white/15 px-5 py-3 font-semibold transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next →
                  </button>
                </div>

                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setFlashcards(null);
                      setCurrentCard(0);
                      setFlipped(false);
                      setError("");
                    }}
                    className="rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 font-bold transition hover:opacity-90"
                  >
                    Create New Set
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
    
    </main>
  );
}
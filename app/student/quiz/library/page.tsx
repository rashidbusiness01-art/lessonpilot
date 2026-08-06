"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

type Quiz = {
  id: string;
  title: string;
  description: string | null;
  question_count: number;
  created_at: string;
};

export default function StudentQuizLibraryPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadQuizzes();
  }, []);

  async function loadQuizzes() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("quizzes")
      .select(`
        id,
        title,
        description,
        created_at
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setQuizzes((data ?? []) as Quiz[]);
    setLoading(false);
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-6">
        Available Quizzes
      </h1>

      {loading && (
        <p>Loading...</p>
      )}

      {error && (
        <p className="text-red-500">{error}</p>
      )}

      {!loading && quizzes.length === 0 && (
        <p>No quizzes available.</p>
      )}

      <div className="space-y-4">
        {quizzes.map((quiz) => (
          <div
            key={quiz.id}
            className="rounded-xl border border-gray-700 p-5"
          >
            <h2 className="text-2xl font-semibold">
              {quiz.title}
            </h2>

            {quiz.description && (
              <p className="text-gray-400 mt-2">
                {quiz.description}
              </p>
            )}


            <Link
              href={`/student/quiz/${quiz.id}`}
              className="inline-block mt-4 px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white"
            >
              Start Quiz
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
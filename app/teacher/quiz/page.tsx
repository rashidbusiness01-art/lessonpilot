"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Quiz = {
  id: string;
  title: string;
  description: string | null;
  created_at: string;
  question_count: number;
};

export default function TeacherQuizPage() {
  const router = useRouter();

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuizzes();
  }, []);

  async function loadQuizzes() {
    setLoading(true);

    const { data, error } = await supabase
      .from("quizzes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    const result: Quiz[] = [];

    for (const quiz of data ?? []) {
      const { count } = await supabase
        .from("quiz_questions")
        .select("*", {
          count: "exact",
          head: true,
        })
        .eq("quiz_id", quiz.id);

      result.push({
        ...quiz,
        question_count: count ?? 0,
      });
    }

    setQuizzes(result);
    setLoading(false);
  }

  async function deleteQuiz(id: string) {
    const ok = confirm(
      "Delete this quiz permanently?"
    );

    if (!ok) return;

    await supabase
      .from("quiz_questions")
      .delete()
      .eq("quiz_id", id);

    await supabase
      .from("quizzes")
      .delete()
      .eq("id", id);

    loadQuizzes();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-8">

      <div className="mx-auto max-w-6xl">

        <div className="flex items-center justify-between mb-10">

          <div>

            <p className="text-cyan-400">
              Teacher
            </p>

            <h1 className="text-4xl font-bold">
              My Quizzes
            </h1>

          </div>

          <Link
            href="/teacher/quiz/create"
            className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-black"
          >
            + Create Quiz
          </Link>

        </div>
                {quizzes.length === 0 ? (

          <div className="rounded-2xl border border-slate-800 p-10 text-center">

            <h2 className="text-2xl font-bold">
              No quizzes yet
            </h2>

            <p className="mt-2 text-slate-400">
              Create your first quiz.
            </p>

          </div>

        ) : (

          <div className="grid gap-6">

            {quizzes.map((quiz) => (

              <div
                key={quiz.id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >

                <div className="flex items-start justify-between">

                  <div>

                    <h2 className="text-2xl font-bold">
                      {quiz.title}
                    </h2>

                    <p className="mt-2 text-slate-400">
                      {quiz.description || "No description"}
                    </p>

                    <p className="mt-4 text-sm text-cyan-400">
                      Questions: {quiz.question_count}
                    </p>

                    <p className="text-sm text-slate-500">
                      {new Date(
                        quiz.created_at
                      ).toLocaleString()}
                    </p>

                  </div>

                  <div className="flex gap-3">
<button
  onClick={() =>
    router.push(`/teacher/quiz/${quiz.id}/assign`)
  }
  className="rounded-lg bg-violet-500 px-4 py-2 font-semibold text-white"
>
  Assign
</button>
                    <button
                      onClick={() =>
                        router.push(`/teacher/quiz/${quiz.id}/view`)
                      }
                      className="rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-black"
                    >
                      Open
                    </button>

                    <button
                      onClick={() =>
                        deleteQuiz(quiz.id)
                      }
                      className="rounded-lg bg-red-600 px-4 py-2 font-semibold"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              </div>

            ))}

          </div>

        )}
              </div>
    </main>
  );
}
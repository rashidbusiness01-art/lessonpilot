"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Assignment = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
};

type QuizAssignment = {
  id: string;
  quiz_id: string;
  teacher_id: string;
  student_id: string;
  status: string;
  assigned_at: string;
};

type Quiz = {
  id: string;
  title: string;
  description: string | null;
};

type AssignedQuiz = QuizAssignment & {
  quiz: Quiz | null;
};

export default function StudentHomeworkPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [quizAssignments, setQuizAssignments] = useState<AssignedQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadHomework();
  }, []);

  async function loadHomework() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in as a student.");
      }

      const { data: regularAssignments, error: assignmentError } =
        await supabase
          .from("assignments")
          .select("*")
          .order("created_at", { ascending: false });

      if (assignmentError) throw assignmentError;

      setAssignments(regularAssignments ?? []);

      const { data: quizAssignmentData, error: quizAssignmentError } =
        await supabase
          .from("quiz_assignments")
          .select(
            "id, quiz_id, teacher_id, student_id, status, assigned_at"
          )
          .eq("student_id", user.id)
          .order("assigned_at", { ascending: false });
console.log("CURRENT STUDENT ID:", user.id);
console.log("QUIZ ASSIGNMENTS:", quizAssignmentData);
console.log("QUIZ ASSIGNMENT ERROR:", quizAssignmentError);
      if (quizAssignmentError) throw quizAssignmentError;

      const results: AssignedQuiz[] = [];

      for (const item of quizAssignmentData ?? []) {
        const { data: quiz, error: quizError } = await supabase
          .from("quizzes")
          .select("id, title, description")
          .eq("id", item.quiz_id)
          .single();

        if (quizError) {
          console.error("QUIZ LOAD ERROR:", quizError);
        }

        results.push({
          ...item,
          quiz: quiz ?? null,
        });
      }

      setQuizAssignments(results);
    } catch (loadError) {
      console.error("HOMEWORK ERROR:", loadError);

      setError(
        loadError instanceof Error
          ? loadError.message
          : "Homework could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold">Homework</h1>

        <p className="mt-2 text-slate-400">
          Your assignments and teacher-assigned quizzes.
        </p>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
            {error}
          </div>
        )}

        <section className="mt-8">
          <h2 className="text-2xl font-bold">Assigned Quizzes</h2>

          {quizAssignments.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-slate-400">
              No assigned quizzes.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {quizAssignments.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.06] p-5"
                >
                  <h3 className="text-xl font-bold">
                    {item.quiz?.title || "Quiz"}
                  </h3>

                  <p className="mt-2 text-slate-400">
                    {item.quiz?.description || "Teacher assigned quiz"}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-violet-300">
                      {item.status}
                    </span>

                    <Link
                      href={`/student/quiz/${item.quiz_id}`}
                      className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3 font-bold"
                    >
                      Start Quiz
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold">Regular Assignments</h2>

          {assignments.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 text-slate-400">
              No regular assignments.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {assignments.map((assignment) => (
                <Link
                  key={assignment.id}
                  href={`/student/homework/${assignment.id}`}
                  className="block rounded-xl bg-slate-800 p-5 transition hover:bg-slate-700"
                >
                  <h3 className="text-xl font-semibold">
                    {assignment.title}
                  </h3>

                  <p className="mt-2 text-gray-400">
                    {assignment.description || "No description"}
                  </p>

                  <p className="mt-3 text-sm text-cyan-400">
                    {assignment.status}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
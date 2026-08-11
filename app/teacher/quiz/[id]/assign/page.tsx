"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../../lib/supabase";

type Student = {
  id: string;
  full_name: string | null;
  role: string;
};

export default function AssignQuizPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const quizId = params.id;

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void loadStudents();
  }, []);

  async function loadStudents() {
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("role", "student")
      .order("full_name");

    if (error) {
      console.error("LOAD STUDENTS ERROR:", error);
      setMessage(error.message);
      setLoading(false);
      return;
    }

    setStudents((data ?? []) as Student[]);
    setLoading(false);
  }

  async function assignQuiz(studentId: string) {
    setAssigningId(studentId);
    setMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error("Please sign in as a teacher.");
      }

      const { error } = await supabase
        .from("quiz_assignments")
        .insert({
          quiz_id: quizId,
          teacher_id: user.id,
          student_id: studentId,
          status: "assigned",
        });

      if (error) throw error;

      setMessage("Quiz assigned successfully.");
    } catch (error) {
      console.error("ASSIGN QUIZ ERROR:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Quiz could not be assigned."
      );
    } finally {
      setAssigningId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => router.push("/teacher/quiz")}
          className="mb-8 text-sm font-semibold text-cyan-300"
        >
          ← Back to quizzes
        </button>

        <p className="text-sm font-semibold text-violet-300">
          Teacher
        </p>

        <h1 className="mt-2 text-4xl font-bold">
          Assign Quiz
        </h1>

        <p className="mt-3 text-slate-400">
          Choose a student to receive this quiz.
        </p>

        {message && (
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
            {message}
          </div>
        )}

        {loading ? (
          <p className="mt-10 text-slate-400">
            Loading students...
          </p>
        ) : students.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-white/10 p-8">
            <p className="text-slate-400">
              No students found.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {students.map((student) => (
              <div
                key={student.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900 p-5"
              >
                <div>
                  <h2 className="font-bold">
                    {student.full_name || "Unnamed student"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Student
                  </p>
                </div>

                <button
                  type="button"
                  disabled={assigningId === student.id}
                  onClick={() => assignQuiz(student.id)}
                  className="rounded-xl bg-violet-500 px-5 py-2 font-semibold disabled:opacity-50"
                >
                  {assigningId === student.id
                    ? "Assigning..."
                    : "Assign"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
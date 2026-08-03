"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";

type StudentRow = {
  id: string;
  full_name: string | null;
  role: string;
  created_at: string;
};

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadStudents();
  }, []);

  async function loadStudents() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
console.log("CURRENT USER ID:", user?.id);
      if (!user) {
        throw new Error("Please sign in as a teacher.");
      }

     const { data: connections, error: connectionError } = await supabase
  .from("teacher_students")
  .select("student_id")
  .eq("teacher_id", user.id);

console.log("CONNECTIONS:", connections);
console.log("CONNECTION ERROR:", connectionError);

if (connectionError) {
  throw connectionError;
}

const studentIds = (connections ?? []).map(
  (item: { student_id: string }) => item.student_id
);

if (studentIds.length === 0) {
  setStudents([]);
  return;
}
const { data: profiles, error: profileError } = await supabase
  .from("profiles")
  .select("id, full_name, role, created_at")
  .in("id", studentIds);

if (profileError) {
  throw profileError;
}

      setStudents((profiles ?? []) as StudentRow[]);
    } catch (error) {
  console.error("LOAD STUDENTS ERROR:", error);
  setError(
    error instanceof Error
      ? error.message
      : JSON.stringify(error)
  );
  } finally {
  setLoading(false);
}
}

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return students;

    return students.filter((student) =>
      (student.full_name || "Unnamed student")
        .toLowerCase()
        .includes(query)
    );
  }, [search, students]);

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">Students</p>
          </div>

          <Link
            href="/teacher/dashboard"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Teacher Dashboard
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-sm font-semibold text-cyan-300">
              Classroom management
            </p>

            <h2 className="mt-2 text-4xl font-bold">Your students</h2>

            <p className="mt-3 text-slate-400">
              View students connected to your teacher account.
            </p>
          </div>

          <div className="w-full max-w-md">
            <label className="mb-2 block text-sm text-slate-400">
              Search students
            </label>

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name..."
              className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400"
            />
          </div>
        </div>

        {loading && (
          <div className="flex min-h-[420px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />
              <p className="mt-4 text-slate-400">Loading students...</p>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="mt-8 rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-200">
            {error}
          </div>
        )}

        {!loading && !error && filteredStudents.length === 0 && (
          <div className="mt-8 flex min-h-[360px] flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.04] text-center">
            <div className="text-6xl">👨‍🎓</div>

            <h3 className="mt-5 text-2xl font-bold">No students connected</h3>

            <p className="mt-3 max-w-md text-slate-400">
              The student list will appear here after students are linked to
              your teacher account.
            </p>
          </div>
        )}

        {!loading && !error && filteredStudents.length > 0 && (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredStudents.map((student) => (
              <article
                key={student.id}
                className="rounded-3xl border border-white/10 bg-white/[0.05] p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 text-xl font-bold">
                    {(student.full_name || "S").charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <h3 className="text-xl font-bold">
                      {student.full_name || "Unnamed student"}
                    </h3>

                    <p className="text-sm text-slate-400">
                      Role: {student.role}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-sm text-slate-400">
                  Connected profile ID:
                </p>

                <p className="mt-1 break-all text-sm text-slate-300">
                  {student.id}
                </p>

                <Link
                  href={`/teacher/students/${student.id}`}
                  className="mt-6 block rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3 text-center font-semibold transition hover:opacity-90"
                >
                  View student
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
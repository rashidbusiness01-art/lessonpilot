"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Student = {
  id: string;
  full_name: string | null;
};

type Assignment = {
  id: string;
  teacher_id: string;
  student_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

type AssignmentWithStudent = Assignment & {
  student_name: string;
};

type FormState = {
  studentId: string;
  title: string;
  description: string;
  dueDate: string;
};

const initialForm: FormState = {
  studentId: "",
  title: "",
  description: "",
  dueDate: "",
};

export default function TeacherAssignmentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<
    AssignmentWithStudent[]
  >([]);

  const [form, setForm] = useState<FormState>(initialForm);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    void loadAssignmentsPage();
  }, []);

  async function loadAssignmentsPage() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: connections, error: connectionError } =
        await supabase
          .from("teacher_students")
          .select("student_id")
          .eq("teacher_id", user.id);

      if (connectionError) {
        throw connectionError;
      }

      const studentIds = (connections ?? []).map(
        (connection: { student_id: string }) =>
          connection.student_id
      );

      let loadedStudents: Student[] = [];

      if (studentIds.length > 0) {
        const { data: studentProfiles, error: profilesError } =
          await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", studentIds)
            .order("full_name", { ascending: true });

        if (profilesError) {
          throw profilesError;
        }

        loadedStudents = (studentProfiles ?? []) as Student[];
      }

      setStudents(loadedStudents);

      const { data: assignmentRows, error: assignmentsError } =
        await supabase
          .from("assignments")
          .select(
            `
            id,
            teacher_id,
            student_id,
            title,
            description,
            due_date,
            status,
            created_at,
            updated_at
          `
          )
          .eq("teacher_id", user.id)
          .order("created_at", { ascending: false });

      if (assignmentsError) {
        throw assignmentsError;
      }

      const studentNameMap = new Map(
        loadedStudents.map((student) => [
          student.id,
          student.full_name || "Unnamed student",
        ])
      );

      const formattedAssignments = (
        (assignmentRows ?? []) as Assignment[]
      ).map((assignment) => ({
        ...assignment,
        student_name:
          studentNameMap.get(assignment.student_id) ||
          "Unknown student",
      }));

      setAssignments(formattedAssignments);
    } catch (loadError: unknown) {
      console.error("LOAD ASSIGNMENTS ERROR:", loadError);
      setError(
        getErrorMessage(
          loadError,
          "Assignments could not be loaded."
        )
      );
    } finally {
      setLoading(false);
    }
  }

  async function createAssignment(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!form.studentId) {
      setError("Please select a student.");
      return;
    }

    if (!form.title.trim()) {
      setError("Please enter an assignment title.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        throw new Error("Please sign in as a teacher.");
      }

      const dueDate = form.dueDate
        ? new Date(form.dueDate).toISOString()
        : null;

      const { data, error: insertError } = await supabase
        .from("assignments")
        .insert({
          teacher_id: user.id,
          student_id: form.studentId,
          title: form.title.trim(),
          description: form.description.trim() || null,
          due_date: dueDate,
          status: "pending",
        })
        .select(
          `
          id,
          teacher_id,
          student_id,
          title,
          description,
          due_date,
          status,
          created_at,
          updated_at
        `
        )
        .single();

      if (insertError) {
        throw insertError;
      }

      const selectedStudent = students.find(
        (student) => student.id === form.studentId
      );

      const newAssignment: AssignmentWithStudent = {
        ...(data as Assignment),
        student_name:
          selectedStudent?.full_name || "Unnamed student",
      };

      setAssignments((current) => [
        newAssignment,
        ...current,
      ]);

      setForm(initialForm);
      setSuccess("Assignment created successfully.");
    } catch (createError: unknown) {
      console.error("CREATE ASSIGNMENT ERROR:", createError);
      setError(
        getErrorMessage(
          createError,
          "Assignment could not be created."
        )
      );
    } finally {
      setCreating(false);
    }
  }

  async function deleteAssignment(assignmentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(assignmentId);
    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("assignments")
        .delete()
        .eq("id", assignmentId);

      if (deleteError) {
        throw deleteError;
      }

      setAssignments((current) =>
        current.filter(
          (assignment) => assignment.id !== assignmentId
        )
      );

      setSuccess("Assignment deleted.");
    } catch (deleteError: unknown) {
      console.error("DELETE ASSIGNMENT ERROR:", deleteError);
      setError(
        getErrorMessage(
          deleteError,
          "Assignment could not be deleted."
        )
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return assignments.filter((assignment) => {
      const matchesSearch =
        !query ||
        assignment.title.toLowerCase().includes(query) ||
        assignment.student_name
          .toLowerCase()
          .includes(query) ||
        assignment.description
          ?.toLowerCase()
          .includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        assignment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [assignments, search, statusFilter]);

  const pendingCount = assignments.filter(
    (assignment) => assignment.status === "pending"
  ).length;

  const submittedCount = assignments.filter(
    (assignment) => assignment.status === "submitted"
  ).length;

  const reviewedCount = assignments.filter(
    (assignment) => assignment.status === "reviewed"
  ).length;

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-cyan-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-violet-600/15 blur-[140px]" />

      <header className="relative z-10 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">
              Teacher Assignments
            </p>
          </div>

          <Link
            href="/teacher/dashboard"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
          >
            ← Teacher Dashboard
          </Link>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold text-cyan-300">
          Classroom workflow
        </p>

        <h2 className="mt-2 text-4xl font-bold">
          Create and manage assignments
        </h2>

        <p className="mt-3 max-w-2xl text-slate-400">
          Send homework to connected students and monitor
          their submission status.
        </p>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-200">
            {success}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[500px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />

              <p className="mt-4 text-slate-400">
                Loading assignments...
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total"
                value={assignments.length}
              />

              <StatCard
                label="Pending"
                value={pendingCount}
              />

              <StatCard
                label="Submitted"
                value={submittedCount}
              />

              <StatCard
                label="Reviewed"
                value={reviewedCount}
              />
            </div>

            <div className="mt-8 grid gap-6 xl:grid-cols-[380px_1fr]">
              <form
                onSubmit={createAssignment}
                className="h-fit rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-xl backdrop-blur-xl"
              >
                <h3 className="text-2xl font-bold">
                  New assignment
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Create homework for one connected student.
                </p>

                <div className="mt-6 space-y-5">
                  <Field label="Student">
                    <select
                      value={form.studentId}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          studentId: event.target.value,
                        }))
                      }
                      disabled={creating}
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
                    >
                      <option value="">
                        Select a student
                      </option>

                      {students.map((student) => (
                        <option
                          key={student.id}
                          value={student.id}
                        >
                          {student.full_name ||
                            "Unnamed student"}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Title">
                    <input
                      value={form.title}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          title: event.target.value,
                        }))
                      }
                      placeholder="Example: Photosynthesis Homework"
                      disabled={creating}
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400 disabled:opacity-60"
                    />
                  </Field>

                  <Field label="Instructions">
                    <textarea
                      value={form.description}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                      rows={6}
                      placeholder="Write the assignment instructions..."
                      disabled={creating}
                      className="w-full resize-none rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400 disabled:opacity-60"
                    />
                  </Field>

                  <Field label="Deadline">
                    <input
                      type="datetime-local"
                      value={form.dueDate}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          dueDate: event.target.value,
                        }))
                      }
                      disabled={creating}
                      className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400 disabled:opacity-60"
                    />
                  </Field>
                </div>

                <button
                  type="submit"
                  disabled={
                    creating ||
                    students.length === 0 ||
                    !form.studentId ||
                    !form.title.trim()
                  }
                  className="mt-6 w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-4 font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating
                    ? "Creating..."
                    : "Create Assignment"}
                </button>

                {students.length === 0 && (
                  <p className="mt-4 text-sm text-amber-300">
                    You must connect a student before creating
                    an assignment.
                  </p>
                )}
              </form>

              <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <h3 className="text-2xl font-bold">
                      Assignment list
                    </h3>

                    <p className="mt-2 text-slate-400">
                      Review homework sent to your students.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      value={search}
                      onChange={(event) =>
                        setSearch(event.target.value)
                      }
                      placeholder="Search..."
                      className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none placeholder:text-slate-600 focus:border-cyan-400"
                    />

                    <select
                      value={statusFilter}
                      onChange={(event) =>
                        setStatusFilter(event.target.value)
                      }
                      className="rounded-xl border border-white/10 bg-slate-900 px-4 py-3 outline-none focus:border-cyan-400"
                    >
                      <option value="All">All</option>
                      <option value="pending">
                        Pending
                      </option>
                      <option value="submitted">
                        Submitted
                      </option>
                      <option value="reviewed">
                        Reviewed
                      </option>
                    </select>
                  </div>
                </div>

                {filteredAssignments.length === 0 ? (
                  <div className="flex min-h-[430px] flex-col items-center justify-center text-center">
                    <div className="text-6xl">📚</div>

                    <h4 className="mt-5 text-2xl font-bold">
                      No assignments found
                    </h4>

                    <p className="mt-3 max-w-md text-slate-400">
                      Create the first assignment using the
                      form.
                    </p>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {filteredAssignments.map(
                      (assignment) => (
                        <article
                          key={assignment.id}
                          className="rounded-3xl border border-white/10 bg-slate-900/70 p-5"
                        >
                          <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                            <div>
                              <StatusBadge
                                status={assignment.status}
                              />

                              <h4 className="mt-4 text-xl font-bold">
                                {assignment.title}
                              </h4>

                              <p className="mt-2 text-sm font-semibold text-cyan-300">
                                Student:{" "}
                                {assignment.student_name}
                              </p>

                              {assignment.description && (
                                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-400">
                                  {assignment.description}
                                </p>
                              )}

                              <p className="mt-4 text-sm text-slate-500">
                                Created:{" "}
                                {new Date(
                                  assignment.created_at
                                ).toLocaleString()}
                              </p>

                              <p className="mt-1 text-sm text-slate-500">
                                Deadline:{" "}
                                {assignment.due_date
                                  ? new Date(
                                      assignment.due_date
                                    ).toLocaleString()
                                  : "No deadline"}
                              </p>
                            </div>

                            <div className="flex shrink-0 flex-wrap gap-2">
                              <Link
                                href={`/teacher/assignments/${assignment.id}`}
                                className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                              >
                                Open
                              </Link>

                              <button
                                type="button"
                                onClick={() =>
                                  deleteAssignment(
                                    assignment.id
                                  )
                                }
                                disabled={
                                  deletingId === assignment.id
                                }
                                className="rounded-xl border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-50"
                              >
                                {deletingId ===
                                assignment.id
                                  ? "Deleting..."
                                  : "Delete"}
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    )}
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-slate-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function StatusBadge({ status }: { status: string }) {
  const className =
    status === "reviewed"
      ? "bg-emerald-400/10 text-emerald-300"
      : status === "submitted"
        ? "bg-violet-400/10 text-violet-300"
        : "bg-amber-400/10 text-amber-300";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {status}
    </span>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
      <p className="text-sm font-semibold text-cyan-300">
        {label}
      </p>

      <p className="mt-3 text-4xl font-bold">{value}</p>
    </article>
  );
}

function getErrorMessage(
  error: unknown,
  fallback: string
) {
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}
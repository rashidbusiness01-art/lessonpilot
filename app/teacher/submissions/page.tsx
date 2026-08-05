"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

type Submission = {
  id: string;
  assignment_id: string;
  student_id: string;
  submission_text: string | null;
  status: string;
  submitted_at: string | null;
  grade: number | null;
  feedback: string | null;
};

type SubmissionCard = Submission & {
  assignment_title: string;
  student_name: string;
};

export default function TeacherSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadSubmissions();
  }, []);

  async function loadSubmissions() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please sign in as a teacher.");

      const { data: assignments, error: assignmentsError } =
        await supabase
          .from("assignments")
          .select("id, title")
          .eq("teacher_id", user.id);

      if (assignmentsError) throw assignmentsError;

      const assignmentRows = assignments ?? [];
      const assignmentIds = assignmentRows.map(
        (assignment) => assignment.id
      );

      if (assignmentIds.length === 0) {
        setSubmissions([]);
        return;
      }

      const { data: submissionRows, error: submissionsError } =
        await supabase
          .from("assignment_submissions")
          .select(
            `
            id,
            assignment_id,
            student_id,
            submission_text,
            status,
            submitted_at,
            grade,
            feedback
          `
          )
          .in("assignment_id", assignmentIds)
          .order("submitted_at", { ascending: false });

      if (submissionsError) throw submissionsError;

      const studentIds = [
        ...new Set(
          (submissionRows ?? []).map(
            (submission) => submission.student_id
          )
        ),
      ];

      let studentProfiles: {
        id: string;
        full_name: string | null;
      }[] = [];

      if (studentIds.length > 0) {
        const { data: profiles, error: profilesError } =
          await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", studentIds);

        if (profilesError) throw profilesError;

        studentProfiles = profiles ?? [];
      }

      const assignmentMap = new Map(
        assignmentRows.map((assignment) => [
          assignment.id,
          assignment.title,
        ])
      );

      const studentMap = new Map(
        studentProfiles.map((student) => [
          student.id,
          student.full_name || "Unnamed student",
        ])
      );

      const formattedSubmissions = (
        (submissionRows ?? []) as Submission[]
      ).map((submission) => ({
        ...submission,
        assignment_title:
          assignmentMap.get(submission.assignment_id) ||
          "Unknown assignment",
        student_name:
          studentMap.get(submission.student_id) ||
          "Unknown student",
      }));

      setSubmissions(formattedSubmissions);
    } catch (loadError: unknown) {
      console.error("LOAD SUBMISSIONS ERROR:", loadError);
alert(JSON.stringify(loadError, null, 2));
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Submissions could not be loaded.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-cyan-300">
              Teacher review
            </p>

            <h1 className="mt-2 text-4xl font-bold">
              Homework submissions
            </h1>
          </div>

          <Link
            href="/teacher/dashboard"
            className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/10"
          >
            ← Dashboard
          </Link>
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <p className="text-slate-400">
              Loading submissions...
            </p>
          </div>
        ) : submissions.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] p-12 text-center">
            <div className="text-6xl">📨</div>

            <h2 className="mt-5 text-2xl font-bold">
              No submissions yet
            </h2>

            <p className="mt-3 text-slate-400">
              Student homework submissions will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {submissions.map((submission) => (
              <article
                key={submission.id}
                className="rounded-3xl border border-white/10 bg-slate-900/70 p-6"
              >
                <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                  <div>
                    <span className="inline-flex rounded-full bg-violet-400/10 px-3 py-1 text-xs font-semibold text-violet-300">
                      {submission.status}
                    </span>

                    <h2 className="mt-4 text-2xl font-bold">
                      {submission.assignment_title}
                    </h2>

                    <p className="mt-2 text-cyan-300">
                      Student: {submission.student_name}
                    </p>

                    <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-300">
                      {submission.submission_text ||
                        "No written answer"}
                    </p>

                    <p className="mt-4 text-sm text-slate-500">
                      Submitted:{" "}
                      {submission.submitted_at
                        ? new Date(
                            submission.submitted_at
                          ).toLocaleString()
                        : "Unknown time"}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      href={`/teacher/submissions/${submission.id}`}
                      className="inline-flex rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
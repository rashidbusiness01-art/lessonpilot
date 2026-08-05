"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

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

export default function TeacherSubmissionDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [assignmentTitle, setAssignmentTitle] = useState("");
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState("");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void loadSubmission();
  }, [id]);

  async function loadSubmission() {
    setLoading(true);
    setError("");

    try {
      const { data, error: submissionError } = await supabase
        .from("assignment_submissions")
        .select("*")
        .eq("id", id)
        .single();

      if (submissionError) throw submissionError;

      setSubmission(data);
      setGrade(data.grade !== null ? String(data.grade) : "");
      setFeedback(data.feedback || "");

      const { data: assignment } = await supabase
        .from("assignments")
        .select("title")
        .eq("id", data.assignment_id)
        .single();

      setAssignmentTitle(assignment?.title || "Unknown assignment");

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", data.student_id)
        .single();

      setStudentName(profile?.full_name || "Unknown student");
    } catch (loadError: unknown) {
      console.error("LOAD SUBMISSION ERROR:", loadError);

      setError(
        loadError instanceof Error
          ? loadError.message
          : "Submission could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveReview() {
    const numericGrade = Number(grade);

    if (!grade || Number.isNaN(numericGrade)) {
      alert("Please enter a valid grade.");
      return;
    }

    if (numericGrade < 0 || numericGrade > 100) {
      alert("Grade must be between 0 and 100.");
      return;
    }

    setSaving(true);

    const { error: updateError } = await supabase
      .from("assignment_submissions")
      .update({
        grade: numericGrade,
        feedback: feedback.trim(),
        status: "graded",
        graded_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateError) {
      alert(updateError.message);
    } else {
      alert("Review saved successfully.");
      await loadSubmission();
    }

    setSaving(false);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        Loading submission...
      </main>
    );
  }

  if (error || !submission) {
    return (
      <main className="min-h-screen bg-slate-950 p-6 text-white">
        <p className="text-red-400">
          {error || "Submission not found."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/teacher/submissions"
          className="text-sm font-semibold text-cyan-300"
        >
          ← Back to submissions
        </Link>

        <h1 className="mt-6 text-4xl font-bold">
          Review Homework
        </h1>

        <div className="mt-8 rounded-3xl border border-white/10 bg-slate-900 p-6">
          <p className="text-sm text-slate-400">Assignment</p>
          <h2 className="mt-1 text-2xl font-bold">
            {assignmentTitle}
          </h2>

          <p className="mt-5 text-sm text-slate-400">Student</p>
          <p className="mt-1 text-cyan-300">{studentName}</p>

          <p className="mt-5 text-sm text-slate-400">
            Submitted answer
          </p>

          <div className="mt-2 whitespace-pre-wrap rounded-2xl bg-slate-950 p-4 text-slate-200">
            {submission.submission_text || "No written answer"}
          </div>

          <p className="mt-5 text-sm text-slate-400">Status</p>
          <p className="mt-1">{submission.status}</p>
        </div>

        <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900 p-6">
          <label className="block text-sm text-slate-400">
            Grade
          </label>

          <input
            type="number"
            min="0"
            max="100"
            value={grade}
            onChange={(event) => setGrade(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
            placeholder="0–100"
          />

          <label className="mt-5 block text-sm text-slate-400">
            Feedback
          </label>

          <textarea
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
            rows={6}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
            placeholder="Write feedback..."
          />

          <button
            type="button"
            onClick={saveReview}
            disabled={saving}
            className="mt-5 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Review"}
          </button>
        </div>
      </div>
    </main>
  );
}
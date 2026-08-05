"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type Assignment = {
  id: string;
  title: string;
  description: string | null;
  status: string;
};

export default function StudentHomeworkDetailPage() {
  const params = useParams();
  const id = params.id as string;
const [submission, setSubmission] = useState<any>(null);

  const [assignment, setAssignment] = useState<Assignment | null>(null);
const [answer, setAnswer] = useState("");
const [submitting, setSubmitting] = useState(false);
  useEffect(() => {
    loadAssignment();
  }, []);
async function submitHomework() {
  if (!answer.trim()) {
    alert("Please write your answer.");
    return;
  }

  setSubmitting(true);

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please sign in first.");

    const { error: submissionError } = await supabase
      .from("assignment_submissions")
      .upsert(
        {
          assignment_id: id,
          student_id: user.id,
          submission_text: answer.trim(),
          status: "submitted",
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: "assignment_id,student_id",
        }
      );

   if (submissionError) {
  console.error("SUBMISSION ERROR:", submissionError);
  alert(
    `${submissionError.message}\n\nCode: ${submissionError.code}\nDetails: ${
      submissionError.details || "No details"
    }`
  );
  throw new Error(submissionError.message);
}

    setAssignment((current) =>
      current
        ? {
            ...current,
            status: "submitted",
          }
        : current
    );

    alert("Homework submitted successfully.");
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : "Homework could not be submitted.";

    alert(message);
  } finally {
    setSubmitting(false);
  }
}
  async function loadAssignment() {
    const { data } = await supabase
      .from("assignments")
      .select("*")
      .eq("id", id)
      .single();

    setAssignment(data);
    const {
  data: { user },
} = await supabase.auth.getUser();

if (user) {
  const { data: submission } = await supabase
    .from("assignment_submissions")
    .select("*")
    .eq("assignment_id", id)
    .eq("student_id", user.id)
    .maybeSingle();

  if (submission) {
    setSubmission(submission);
    setAnswer(submission.submission_text ?? "");
  }
}
  }

  if (!assignment) {
    return (
      <div className="p-6 text-white">
        Loading...
      </div>
    );
  }
return (
  <div className="min-h-screen bg-slate-950 p-6 text-white">
    <h1 className="text-3xl font-bold">
      {assignment.title}
    </h1>

    <div className="mt-6 rounded-xl bg-slate-800 p-6">
      <p className="text-gray-400">Instructions</p>

      <p className="mt-2">
        {assignment.description || "No description"}
      </p>

      <div className="mt-6">
        <p className="text-cyan-400">
          Status: {assignment.status}
        </p>
      </div>

      <div className="mt-8">
        <p className="mb-2 text-gray-400">Your Answer</p>

        <textarea
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          rows={8}
          className="w-full rounded-lg border border-slate-700 bg-slate-900 p-4 text-white"
          placeholder="Write your homework here..."
        />
{submission?.grade !== null && submission?.grade !== undefined && (
  <div className="mt-6 rounded-lg border p-4">
    <h3 className="text-lg font-semibold">Teacher Review</h3>

    <p className="mt-2">
      <strong>Grade:</strong> {submission.grade}/100
    </p>

    <p className="mt-2">
      <strong>Feedback:</strong> {submission.feedback || "No feedback"}
    </p>
  </div>
)}
        <button
          type="button"
          onClick={submitHomework}
          disabled={submitting}
          className="mt-4 rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Homework"}
        </button>
      </div>
    </div>
  </div>
);
}
  
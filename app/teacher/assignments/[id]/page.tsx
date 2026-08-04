"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";

export default function AssignmentDetailPage() {
  const { id } = useParams();

  const [assignment, setAssignment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssignment();
  }, []);

  async function loadAssignment() {
    const { data, error } = await supabase
      .from("assignments")
      .select("*")
      .eq("id", id)
      .single();

    if (!error) {
      setAssignment(data);
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <div className="p-8 text-white">
        Loading...
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="p-8 text-red-500">
        Assignment not found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      <h1 className="text-3xl font-bold mb-8">
        Assignment Details
      </h1>

      <div className="rounded-xl bg-slate-900 p-6 space-y-4">

        <div>
          <p className="text-gray-400">Title</p>
          <h2 className="text-xl font-bold">
            {assignment.title}
          </h2>
        </div>

        <div>
          <p className="text-gray-400">Instructions</p>
          <p>
            {assignment.description || "No instructions"}
          </p>
        </div>

        <div>
          <p className="text-gray-400">Deadline</p>
          <p>
            {assignment.due_date
  ? new Date(assignment.due_date).toLocaleString()
  : "No deadline"}
          </p>
        </div>

        <div>
          <p className="text-gray-400">Status</p>
          <p>
            {assignment.status}
          </p>
        </div>

      </div>

    </div>
  );
}
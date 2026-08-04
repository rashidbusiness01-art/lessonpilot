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

export default function StudentHomeworkPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAssignments();
  }, []);

  async function loadAssignments() {
    const { data } = await supabase
      .from("assignments")
      .select("*")
      .order("created_at", { ascending: false });

    setAssignments(data || []);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="p-6 text-white">
        Loading...
      </div>
    );
  }

  return (
    <div className="p-6 text-white">
      <h1 className="text-3xl font-bold mb-6">Homework</h1>

      <div className="space-y-4">
        {assignments.map((assignment) => (
          <Link
            key={assignment.id}
            href={`/student/homework/${assignment.id}`}
            className="block rounded-xl bg-slate-800 p-5 hover:bg-slate-700"
          >
            <h2 className="text-xl font-semibold">
              {assignment.title}
            </h2>

            <p className="text-gray-400 mt-2">
             {assignment.description || "No description"}
            </p>

            <p className="mt-3 text-sm text-cyan-400">
              {assignment.status}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
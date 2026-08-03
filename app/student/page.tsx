"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";

type StudentUser = {
  fullName: string;
  email: string;
};

const tools = [
  {
    title: "AI Tutor",
    description: "Ask questions and receive simple, step-by-step explanations.",
    icon: "🤖",
    href: "/student/tutor",
  },
  {
    title: "Explain a Topic",
    description: "Learn any topic at your own grade and knowledge level.",
    icon: "📘",
    href: "/student/tutor",
  },
  {
    title: "Practice Quiz",
    description: "Generate practice questions and check your understanding.",
    icon: "📝",
    href: "/student/quiz",
  },
  {
    title: "Homework Help",
    description: "Receive guidance without directly copying the final answer.",
    icon: "🎯",
    href: "/student/homework",
  },
  {
    title: "Flashcards",
    description: "Create quick flashcards for revision and memorization.",
    icon: "🧠",
    href: "/student/flashcards",
  },
  {
    title: "My Progress",
    description: "Review completed lessons, scores and weak topics.",
    icon: "📊",
    href: "/student/progress",
  },
];

export default function StudentPage() {
  const router = useRouter();

  const [user, setUser] = useState<StudentUser | null>(null);
  const [loading, setLoading] = useState(true);
const [teacherCode, setTeacherCode] = useState("");
const [joiningTeacher, setJoiningTeacher] = useState(false);
const [joinMessage, setJoinMessage] = useState("");
const [joinError, setJoinError] = useState("");
  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    setUser({
      fullName: user.user_metadata?.full_name || "Student",
      email: user.email || "",
    });

    setLoading(false);
  }
async function joinTeacher() {
  const code = teacherCode.trim();

  if (!code) {
    setJoinError("Please enter your teacher code.");
    return;
  }

  setJoiningTeacher(true);
  setJoinError("");
  setJoinMessage("");

  try {
    const { data, error } = await supabase.rpc(
      "join_teacher_by_code",
      {
        input_code: code,
      }
    );

    if (error) {
      throw error;
    }

    const result = data as {
      success: boolean;
      teacher_name: string;
    };

    setJoinMessage(
      `Successfully connected to ${result.teacher_name}.`
    );

    setTeacherCode("");
 } catch (error: unknown) {
  console.error("JOIN TEACHER ERROR:", error);

  const message =
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
      ? error.message
      : "Could not connect to the teacher.";

  setJoinError(message);
} finally {
  setJoiningTeacher(false);
}
  }
  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-500/20 border-t-cyan-400" />
          <p className="mt-4 text-slate-300">Opening student workspace...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-blue-600/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-violet-600/20 blur-[140px]" />

      <header className="relative z-10 border-b border-white/10 bg-slate-950/70 backdrop-blur-xl">
  <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
    <div>
      <h1 className="text-xl font-bold">LessonPilot</h1>
      <p className="text-sm text-cyan-300">Student Workspace</p>
    </div>

    <div className="flex items-center gap-4">
      ...
    </div>
  </div>
</header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-12">
        <p className="text-sm font-semibold text-cyan-300">
          Welcome back, {user?.fullName}
        </p>

        <h2 className="mt-3 max-w-4xl text-4xl font-bold leading-tight sm:text-5xl">
          What would you like to learn today?
        </h2>

        <p className="mt-4 max-w-2xl text-lg text-slate-400">
          Learn difficult topics, practise questions and improve your weak
          areas with your personal AI tutor.
        </p>
<div className="mt-8 rounded-2xl border border-cyan-500/30 bg-slate-900/60 p-6">
  <h3 className="text-xl font-bold text-white">
    Join your teacher
  </h3>

  <div className="mt-4 flex gap-3">
    <input
      type="text"
      value={teacherCode}
      onChange={(e) => setTeacherCode(e.target.value.toUpperCase())}
      placeholder="Teacher Code"
      className="flex-1 rounded-xl bg-slate-800 px-4 py-3 text-white"
    />

    <button
      onClick={joinTeacher}
      disabled={joiningTeacher}
      className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-black"
    >
      {joiningTeacher ? "Joining..." : "Join"}
    </button>
  </div>

  {joinMessage && (
    <p className="mt-3 text-green-400">{joinMessage}</p>
  )}

  {joinError && (
    <p className="mt-3 text-red-400">{joinError}</p>
  )}
</div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
  {tools.map((tool) => (
    <Link
      key={tool.title}
      href={tool.href}
      className="group rounded-3xl border border-white/10 bg-white/[0.05] p-6 text-left shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-white/[0.08]"
    >
      <div className="text-4xl">{tool.icon}</div>

      <h3 className="mt-5 text-xl font-bold">
        {tool.title}
      </h3>

      <p className="mt-3 leading-7 text-slate-400">
        {tool.description}
      </p>

      <p className="mt-6 text-sm font-semibold text-cyan-300">
        Open module →
      </p>
    </Link>
  ))}
</div>
               
        <div className="mt-10 grid gap-5 lg:grid-cols-3">
          <article className="rounded-3xl border border-white/10 bg-white/[0.05] p-6 lg:col-span-2">
            <p className="text-sm font-semibold text-violet-300">
              Continue Learning
            </p>

            <h3 className="mt-3 text-2xl font-bold">
              No active lesson yet
            </h3>

            <p className="mt-3 max-w-xl text-slate-400">
              Start a topic with the AI Tutor. Your recent lessons and
              unfinished activities will appear here.
            </p>

            <button
              type="button"
              className="mt-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 font-semibold transition hover:opacity-90"
            >
              Start learning
            </button>
          </article>

          <article className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
            <p className="text-sm font-semibold text-cyan-300">
              Weekly Progress
            </p>

            <div className="mt-6 space-y-5">
              <ProgressItem label="Lessons completed" value="0" />
              <ProgressItem label="Questions answered" value="0" />
              <ProgressItem label="Current streak" value="0 days" />
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}

function ProgressItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/10 pb-4">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="font-bold text-white">{value}</span>
    </div>
  );
}
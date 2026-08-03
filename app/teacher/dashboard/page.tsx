"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type TeacherUser = {
  fullName: string;
  email: string;
};

const dashboardTools = [
  {
    title: "Create Lesson",
    description: "Generate curriculum-aware lesson plans with AI.",
    icon: "📝",
    href: "/teacher",
  },
  {
    title: "My Lessons",
    description: "Review, download and manage saved lesson plans.",
    icon: "📚",
    href: "/my-lessons",
  },
  {
    title: "Students",
    description: "Manage students and review their learning activity.",
    icon: "👨‍🎓",
    href: "/teacher/students",
  },
  {
    title: "Assignments",
    description: "Create and send homework or classroom activities.",
    icon: "📌",
    href: "/teacher/assignments",
  },
  {
    title: "Quiz Results",
    description: "Review student quiz attempts, scores and weak topics.",
    icon: "📊",
    href: "/teacher/results",
  },
  {
    title: "Analytics",
    description: "Track classroom performance and engagement.",
    icon: "📈",
    href: "/teacher/analytics",
  },
];

export default function TeacherDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<TeacherUser | null>(null);
  const [loading, setLoading] = useState(true);
const [lessonCount, setLessonCount] = useState(0);
  useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      setUser({
        fullName: user.user_metadata?.full_name || "Teacher",
        email: user.email || "",
      });
const { count } = await supabase
  .from("lesson_plans")
  .select("*", {
    count: "exact",
    head: true,
  })
  .eq("user_id", user.id);

setLessonCount(count ?? 0);
      setLoading(false);
    }

    void loadUser();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-cyan-400/20 border-t-cyan-400" />
          <p className="mt-4 text-slate-400">Opening teacher dashboard...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-blue-600/20 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[130px]" />

      <header className="relative z-10 border-b border-white/10 bg-slate-950/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-xl font-bold">LessonPilot</h1>
            <p className="text-sm text-cyan-300">Teacher Dashboard</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 font-bold">
              {user?.fullName.charAt(0).toUpperCase()}
            </div>

            <button
              type="button"
              onClick={logout}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold transition hover:bg-white/10"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 py-12">
        <p className="text-sm font-semibold text-cyan-300">
          Welcome back, {user?.fullName}
        </p>

        <h2 className="mt-3 text-4xl font-bold sm:text-5xl">
          Manage your teaching workspace
        </h2>

        <p className="mt-4 max-w-2xl text-lg text-slate-400">
          Create learning materials, manage students and track classroom
          performance from one place.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {dashboardTools.map((tool) => (
            <Link
              key={tool.title}
              href={tool.href}
              className="group rounded-3xl border border-white/10 bg-white/[0.05] p-6 shadow-xl backdrop-blur-xl transition hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-white/[0.08]"
            >
              <div className="text-4xl">{tool.icon}</div>

              <h3 className="mt-5 text-xl font-bold">{tool.title}</h3>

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
          <StatCard
  label="Saved lessons"
  value={lessonCount.toString()}
  description="Lesson plans saved in Supabase"
/>

          <StatCard
            label="Students"
            value="0"
            description="No students connected yet"
          />

          <StatCard
            label="Assignments"
            value="0"
            description="No active assignments yet"
          />
        </div>
      </section>
    </main>
  );
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.05] p-6">
      <p className="text-sm font-semibold text-cyan-300">{label}</p>
      <p className="mt-3 text-4xl font-bold">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
    </article>
  );
}
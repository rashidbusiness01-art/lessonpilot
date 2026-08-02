"use client";

import { useRouter } from "next/navigation";

const roles = [
  {
    title: "Teacher",
    description: "Create lessons, quizzes, exams and track student progress.",
    path: "/teacher",
  },
  {
    title: "Student",
    description: "Learn with an AI tutor, practise and improve weak topics.",
    path: "/student",
  },
  {
    title: "Parent",
    description: "Follow your child’s learning progress and weekly reports.",
    path: "/parent",
  },
  {
    title: "School",
    description: "Manage teachers, students, reports and school analytics.",
    path: "/school",
  },
];

export default function RolePage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <p className="text-sm font-semibold text-violet-300">
            Welcome to LessonPilot
          </p>

          <h1 className="mt-3 text-4xl font-bold sm:text-6xl">
            Choose how you will use LessonPilot
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">
            Select your role to open the workspace designed for you.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {roles.map((role) => (
            <button
              key={role.title}
              type="button"
              onClick={() => router.push(role.path)}
              className="rounded-3xl border border-slate-800 bg-slate-900 p-8 text-left transition hover:-translate-y-1 hover:border-violet-500 hover:bg-slate-900/80"
            >
              <h2 className="text-2xl font-bold">{role.title}</h2>

              <p className="mt-3 leading-7 text-slate-400">
                {role.description}
              </p>

              <span className="mt-6 inline-block font-semibold text-violet-300">
                Continue →
              </span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="text-2xl font-bold">LessonPilot</div>

        <div className="flex gap-3">
          <button className="rounded-xl px-4 py-2 text-sm text-slate-300 hover:text-white">
            Log in
          </button>

          <button className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-950">
            Get started
          </button>
        </div>
      </nav>

      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 pb-24 pt-24 text-center">
        <div className="mb-6 rounded-full border border-violet-400/30 bg-violet-400/10 px-4 py-2 text-sm text-violet-200">
          AI workspace for modern teachers
        </div>

        <h1 className="max-w-4xl text-5xl font-bold leading-tight sm:text-7xl">
          Create complete teaching materials in minutes
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
          Generate lesson plans, quizzes, worksheets, exams and answer keys
          aligned with grade, subject and curriculum.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <button className="rounded-2xl bg-violet-500 px-7 py-4 font-semibold hover:bg-violet-400">
            Start creating
          </button>

          <button className="rounded-2xl border border-slate-700 px-7 py-4 font-semibold hover:bg-slate-900">
            View demo
          </button>
        </div>

        <div className="mt-20 grid w-full gap-5 md:grid-cols-3">
          {[
            ["Lesson Plans", "Build structured lessons for any topic."],
            ["Quizzes & Exams", "Generate questions and answer keys instantly."],
            ["Worksheets", "Create printable activities for every grade."],
          ].map(([title, description]) => (
            <article
              key={title}
              className="rounded-3xl border border-slate-800 bg-slate-900/70 p-7 text-left"
            >
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="mt-3 leading-7 text-slate-400">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";

type CorrectAnswer = "A" | "B" | "C" | "D";

type QuestionForm = {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: CorrectAnswer;
};

const emptyQuestion: QuestionForm = {
  question: "",
  optionA: "",
  optionB: "",
  optionC: "",
  optionD: "",
  correctAnswer: "A",
};

export default function CreateQuizPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState<QuestionForm[]>([
    { ...emptyQuestion },
  ]);
  const [saving, setSaving] = useState(false);
const [aiOpen, setAiOpen] = useState(false);
const [aiLoading, setAiLoading] = useState(false);

const [aiSubject, setAiSubject] = useState("");
const [aiGrade, setAiGrade] = useState("");
const [aiTopic, setAiTopic] = useState("");
const [aiDifficulty, setAiDifficulty] = useState("Medium");
const [aiQuestionCount, setAiQuestionCount] = useState(5);
const [aiLanguage, setAiLanguage] = useState("English");

async function generateQuizWithAI() {
  if (!aiSubject.trim() || !aiGrade.trim() || !aiTopic.trim()) {
    alert("Please enter Subject, Grade and Topic.");
    return;
  }

  try {
    setAiLoading(true);

    const response = await fetch("/api/quiz", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        subject: aiSubject.trim(),
        grade: aiGrade.trim(),
        topic: aiTopic.trim(),
        difficulty: aiDifficulty,
        questionCount: aiQuestionCount,
        language: aiLanguage,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data?.error || "Quiz generation failed.");
    }

    const generatedQuiz = data.quiz;

    if (!generatedQuiz || !Array.isArray(generatedQuiz.questions)) {
      throw new Error("Invalid quiz data received.");
    }

    if (generatedQuiz.title) {
      setTitle(generatedQuiz.title);
    }

    const generatedQuestions: QuestionForm[] =
      generatedQuiz.questions.map((item: any) => {
        const options = Array.isArray(item.options) ? item.options : [];

        const correctIndex = Number(item.correctAnswer ?? 0);

        const letters: CorrectAnswer[] = ["A", "B", "C", "D"];

        return {
          question: item.question ?? "",
          optionA: options[0] ?? "",
          optionB: options[1] ?? "",
          optionC: options[2] ?? "",
          optionD: options[3] ?? "",
          correctAnswer: letters[correctIndex] ?? "A",
        };
      });

    setQuestions(generatedQuestions);
    setAiOpen(false);
  } catch (error) {
    console.error("AI QUIZ GENERATION ERROR:", error);

    alert(
      error instanceof Error
        ? error.message
        : "Quiz could not be generated."
    );
  } finally {
    setAiLoading(false);
  }
}
  function updateQuestion(
    index: number,
    field: keyof QuestionForm,
    value: string
  ) {
    setQuestions((current) =>
      current.map((question, questionIndex) =>
        questionIndex === index
          ? {
              ...question,
              [field]: value,
            }
          : question
      )
    );
  }

  function addQuestion() {
    setQuestions((current) => [...current, { ...emptyQuestion }]);
  }

  function removeQuestion(index: number) {
    if (questions.length === 1) {
      alert("Quiz must contain at least one question.");
      return;
    }

    setQuestions((current) =>
      current.filter((_, questionIndex) => questionIndex !== index)
    );
  }

  function validateForm() {
    if (!title.trim()) {
      alert("Please enter a quiz title.");
      return false;
    }

    if (questions.length === 0) {
      alert("Please add at least one question.");
      return false;
    }

    for (let index = 0; index < questions.length; index += 1) {
      const question = questions[index];

      if (!question.question.trim()) {
        alert(`Question ${index + 1}: question text is required.`);
        return false;
      }

      if (
        !question.optionA.trim() ||
        !question.optionB.trim() ||
        !question.optionC.trim() ||
        !question.optionD.trim()
      ) {
        alert(`Question ${index + 1}: all four options are required.`);
        return false;
      }
    }

    return true;
  }

  async function saveQuiz() {
    if (!validateForm()) return;

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Please sign in as a teacher.");

      const { data: quiz, error: quizError } = await supabase
        .from("quizzes")
        .insert({
          teacher_id: user.id,
          title: title.trim(),
          description: description.trim() || null,
        })
        .select("id")
        .single();

      if (quizError) throw quizError;

      const questionRows = questions.map((question) => ({
        quiz_id: quiz.id,
        question: question.question.trim(),
        option_a: question.optionA.trim(),
        option_b: question.optionB.trim(),
        option_c: question.optionC.trim(),
        option_d: question.optionD.trim(),
        correct_answer: question.correctAnswer,
      }));

      const { error: questionsError } = await supabase
        .from("quiz_questions")
        .insert(questionRows);

      if (questionsError) throw questionsError;

      alert("Quiz created successfully.");
      router.push("/teacher/quiz");
    } catch (error: unknown) {
      console.error("CREATE QUIZ ERROR:", error);

      const message =
        error instanceof Error
          ? error.message
          : typeof error === "object" &&
              error !== null &&
              "message" in error
            ? String(error.message)
            : "Quiz could not be created.";

      alert(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-5xl">
        <div>
          <p className="text-sm font-semibold text-cyan-300">
            Teacher quiz builder
          </p>

          <h1 className="mt-2 text-4xl font-bold">
            Create Quiz
          </h1>

          <p className="mt-3 text-slate-400">
            Add questions, answer options and the correct answer.
          </p>
        </div>
{/* AI Quiz Generator */}
<section className="mt-8 rounded-3xl border border-cyan-400/20 bg-slate-900 p-6">
  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="text-sm font-semibold text-cyan-300">
        ✨ AI Quiz Generator
      </p>

      <p className="mt-1 text-sm text-slate-400">
        Generate a complete quiz with AI in seconds.
      </p>
    </div>

    <button
      type="button"
      onClick={() => setAiOpen((current) => !current)}
      className="rounded-xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-300"
    >
      {aiOpen ? "Close" : "Generate with AI"}
    </button>
  </div>
  {aiOpen && (
  <div className="mt-6 grid gap-4 md:grid-cols-2">
    <input
      type="text"
      placeholder="Subject — e.g. Biology"
      value={aiSubject}
      onChange={(e) => setAiSubject(e.target.value)}
      className="rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none focus:border-cyan-400"
    />

    <input
      type="text"
      placeholder="Grade — e.g. Grade 8"
      value={aiGrade}
      onChange={(e) => setAiGrade(e.target.value)}
      className="rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none focus:border-cyan-400"
    />

    <input
      type="text"
      placeholder="Topic — e.g. Photosynthesis"
      value={aiTopic}
      onChange={(e) => setAiTopic(e.target.value)}
      className="rounded-xl border border-white/10 bg-slate-950 p-3 text-white outline-none focus:border-cyan-400"
    />

    <select
      value={aiDifficulty}
      onChange={(e) => setAiDifficulty(e.target.value)}
      className="rounded-xl border border-white/10 bg-slate-950 p-3 text-white"
    >
      <option value="Easy">Easy</option>
      <option value="Medium">Medium</option>
      <option value="Hard">Hard</option>
    </select>

    <select
      value={aiQuestionCount}
      onChange={(e) => setAiQuestionCount(Number(e.target.value))}
      className="rounded-xl border border-white/10 bg-slate-950 p-3 text-white"
    >
      <option value={3}>3 Questions</option>
      <option value={5}>5 Questions</option>
      <option value={10}>10 Questions</option>
    </select>

    <select
      value={aiLanguage}
      onChange={(e) => setAiLanguage(e.target.value)}
      className="rounded-xl border border-white/10 bg-slate-950 p-3 text-white"
    >
      <option value="English">English</option>
      <option value="Azerbaijani">Azerbaijani</option>
      <option value="Russian">Russian</option>
      <option value="Turkish">Turkish</option>
    </select>

    <button
      type="button"
      onClick={generateQuizWithAI}
      disabled={aiLoading}
      className="rounded-xl bg-cyan-400 px-5 py-3 font-bold text-slate-950 disabled:opacity-50 md:col-span-2"
    >
      {aiLoading ? "Generating Quiz..." : "✨ Generate Quiz"}
    </button>
  </div>
)}
</section>
        <section className="mt-8 rounded-3xl border border-white/10 bg-slate-900 p-6">
          <label className="block text-sm text-slate-400">
            Quiz title
          </label>

          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
            placeholder="Example: Photosynthesis Quiz"
          />

          <label className="mt-5 block text-sm text-slate-400">
            Description
          </label>

          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
            placeholder="Optional quiz description..."
          />
        </section>

        <div className="mt-8 space-y-6">
          {questions.map((question, index) => (
            <section
              key={index}
              className="rounded-3xl border border-white/10 bg-slate-900 p-6"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold">
                  Question {index + 1}
                </h2>

                <button
                  type="button"
                  onClick={() => removeQuestion(index)}
                  className="rounded-xl border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/10"
                >
                  Remove
                </button>
              </div>

              <label className="mt-5 block text-sm text-slate-400">
                Question text
              </label>

              <textarea
                value={question.question}
                onChange={(event) =>
                  updateQuestion(index, "question", event.target.value)
                }
                rows={3}
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
                placeholder="Write the question..."
              />

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <OptionInput
                  label="Option A"
                  value={question.optionA}
                  onChange={(value) =>
                    updateQuestion(index, "optionA", value)
                  }
                />

                <OptionInput
                  label="Option B"
                  value={question.optionB}
                  onChange={(value) =>
                    updateQuestion(index, "optionB", value)
                  }
                />

                <OptionInput
                  label="Option C"
                  value={question.optionC}
                  onChange={(value) =>
                    updateQuestion(index, "optionC", value)
                  }
                />

                <OptionInput
                  label="Option D"
                  value={question.optionD}
                  onChange={(value) =>
                    updateQuestion(index, "optionD", value)
                  }
                />
              </div>

              <label className="mt-5 block text-sm text-slate-400">
                Correct answer
              </label>

              <select
                value={question.correctAnswer}
                onChange={(event) =>
                  updateQuestion(
                    index,
                    "correctAnswer",
                    event.target.value
                  )
                }
                className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </section>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            onClick={addQuestion}
            className="rounded-xl border border-cyan-400/30 px-5 py-3 font-semibold text-cyan-300 hover:bg-cyan-400/10"
          >
            + Add Question
          </button>

          <button
            type="button"
            onClick={saveQuiz}
            disabled={saving}
            className="rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Create Quiz"}
          </button>
        </div>
      </div>
    </main>
  );
}

type OptionInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function OptionInput({
  label,
  value,
  onChange,
}: OptionInputProps) {
  return (
    <div>
      <label className="block text-sm text-slate-400">
        {label}
      </label>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white"
        placeholder={label}
      />
    </div>
  );
}
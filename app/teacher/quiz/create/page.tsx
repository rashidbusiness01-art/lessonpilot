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
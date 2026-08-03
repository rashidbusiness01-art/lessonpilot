import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type QuizRequest = {
  subject?: string;
  grade?: string;
  topic?: string;
  questionCount?: number;
  difficulty?: string;
  language?: string;
};

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured." },
        { status: 500 }
      );
    }

    const body = (await request.json()) as QuizRequest;

    const subject = body.subject?.trim();
    const grade = body.grade?.trim();
    const topic = body.topic?.trim();
    const questionCount = Number(body.questionCount) || 5;
    const difficulty = body.difficulty?.trim() || "Medium";
    const language = body.language?.trim() || "English";

    if (!subject || !grade || !topic) {
      return NextResponse.json(
        { error: "Subject, grade and topic are required." },
        { status: 400 }
      );
    }

    if (questionCount < 3 || questionCount > 20) {
      return NextResponse.json(
        { error: "Question count must be between 3 and 20." },
        { status: 400 }
      );
    }

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      instructions: `
You are LessonPilot Quiz Generator.

Create a student practice quiz.

Subject: ${subject}
Grade: ${grade}
Topic: ${topic}
Difficulty: ${difficulty}
Language: ${language}
Number of questions: ${questionCount}

Return valid JSON only.

Required JSON structure:

{
  "title": "Quiz title",
  "questions": [
    {
      "id": 1,
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Short explanation"
    }
  ]
}

Rules:
- Create exactly ${questionCount} questions.
- Every question must have exactly 4 options.
- correctAnswer must be an index from 0 to 3.
- Only one option must be correct.
- Adapt questions to the specified grade.
- Avoid ambiguous questions.
- Do not add markdown or text outside the JSON.
      `.trim(),
      input: `Generate a ${difficulty.toLowerCase()} quiz about ${topic}.`,
    });

    const rawText = response.output_text.trim();

    const cleanedText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "");

    const quiz = JSON.parse(cleanedText);

    return NextResponse.json({ quiz });
  } catch (error) {
    console.error("Quiz generation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Quiz could not be generated.",
      },
      { status: 500 }
    );
  }
}
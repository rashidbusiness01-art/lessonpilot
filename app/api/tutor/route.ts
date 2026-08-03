import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type TutorRequest = {
  message?: string;
  grade?: string;
  subject?: string;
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

    const body = (await request.json()) as TutorRequest;

    const message = body.message?.trim();
    const grade = body.grade?.trim() || "Not specified";
    const subject = body.subject?.trim() || "General";
    const language = body.language?.trim() || "English";

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    if (message.length > 4000) {
      return NextResponse.json(
        { error: "Your question is too long." },
        { status: 400 }
      );
    }

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      instructions: `
You are LessonPilot AI Tutor.

Your job is to help a student understand, not simply give an answer to copy.

Student grade: ${grade}
Subject: ${subject}
Response language: ${language}

Rules:
- Adapt the explanation to the student's grade.
- Use simple, clear language.
- Explain step by step.
- Give an example when useful.
- Ask one short checking question at the end.
- For mathematics, show the reasoning clearly.
- For homework, guide the student instead of doing dishonest assessed work for them.
- Never claim certainty when information is missing.
- Use headings and short paragraphs.
      `.trim(),
      input: message,
    });

    return NextResponse.json({
      answer: response.output_text,
    });
  } catch (error) {
    console.error("AI Tutor error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI Tutor could not answer right now.",
      },
      { status: 500 }
    );
  }
}
import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type HomeworkRequest = {
  subject?: string;
  grade?: string;
  question?: string;
  language?: string;
  helpMode?: string;
};

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured." },
        { status: 500 }
      );
    }

    const body = (await request.json()) as HomeworkRequest;

    const subject = body.subject?.trim() || "General";
    const grade = body.grade?.trim() || "Not specified";
    const question = body.question?.trim();
    const language = body.language?.trim() || "English";
    const helpMode = body.helpMode?.trim() || "Step-by-step guidance";

    if (!question) {
      return NextResponse.json(
        { error: "Please enter your homework question." },
        { status: 400 }
      );
    }

    if (question.length > 5000) {
      return NextResponse.json(
        { error: "The homework question is too long." },
        { status: 400 }
      );
    }

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      instructions: `
You are LessonPilot Homework Helper.

Student grade: ${grade}
Subject: ${subject}
Language: ${language}
Help mode: ${helpMode}

Rules:
- Help the student understand the task.
- Explain step by step.
- Do not encourage copying or academic dishonesty.
- For assessed homework, guide the student rather than only giving a final answer.
- Identify the key concept first.
- Show an example when useful.
- For mathematics, show calculations clearly.
- For writing tasks, provide structure, ideas and feedback.
- Finish with one short question checking the student's understanding.
- Use clear headings and short paragraphs.
      `.trim(),
      input: question,
    });

    return NextResponse.json({
      answer: response.output_text,
    });
  } catch (error) {
    console.error("Homework Helper error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Homework Helper could not respond.",
      },
      { status: 500 }
    );
  }
}
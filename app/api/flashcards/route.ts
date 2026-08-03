import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type FlashcardsRequest = {
  subject?: string;
  grade?: string;
  topic?: string;
  cardCount?: number;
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

    const body = (await request.json()) as FlashcardsRequest;

    const subject = body.subject?.trim();
    const grade = body.grade?.trim();
    const topic = body.topic?.trim();
    const cardCount = Number(body.cardCount) || 10;
    const difficulty = body.difficulty?.trim() || "Medium";
    const language = body.language?.trim() || "English";

    if (!subject || !grade || !topic) {
      return NextResponse.json(
        { error: "Subject, grade and topic are required." },
        { status: 400 }
      );
    }

    if (cardCount < 5 || cardCount > 30) {
      return NextResponse.json(
        { error: "Card count must be between 5 and 30." },
        { status: 400 }
      );
    }

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      instructions: `
You are LessonPilot Flashcard Generator.

Create study flashcards for a student.

Subject: ${subject}
Grade: ${grade}
Topic: ${topic}
Difficulty: ${difficulty}
Language: ${language}
Number of cards: ${cardCount}

Return valid JSON only.

Required structure:

{
  "title": "Flashcard set title",
  "cards": [
    {
      "id": 1,
      "front": "Question, term or concept",
      "back": "Clear answer or explanation"
    }
  ]
}

Rules:
- Create exactly ${cardCount} cards.
- Adapt the language and complexity to the student's grade.
- Keep the front concise.
- Keep the back clear and educational.
- Avoid duplicate cards.
- Include important definitions, concepts and examples.
- Do not include markdown.
- Do not include any text outside the JSON.
      `.trim(),
      input: `Create flashcards about ${topic}.`,
    });

    const rawText = response.output_text.trim();

    const cleanedText = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "");

    const flashcards = JSON.parse(cleanedText);

    return NextResponse.json({ flashcards });
  } catch (error) {
    console.error("Flashcard generation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Flashcards could not be generated.",
      },
      { status: 500 }
    );
  }
}
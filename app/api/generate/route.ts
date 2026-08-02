import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type GenerateRequest = {
  subject?: string;
  grade?: string;
  topic?: string;
  curriculum?: string;
  duration?: string;
  language?: string;
  type?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateRequest;

    const subject = body.subject?.trim();
    const grade = body.grade?.trim();
    const topic = body.topic?.trim();
    const curriculum = body.curriculum?.trim();
    const duration = body.duration?.trim();
    const language = body.language?.trim();

    if (
      !subject ||
      !grade ||
      !topic ||
      !curriculum ||
      !duration ||
      !language
    ) {
      return Response.json(
        {
          error: "Please complete all required fields.",
        },
        {
          status: 400,
        }
      );
    }

    const prompt = `
Create a complete professional lesson plan.

Subject: ${subject}
Grade: ${grade}
Topic: ${topic}
Curriculum: ${curriculum}
Duration: ${duration} minutes
Output language: ${language}

Requirements:
- Make the content developmentally appropriate for the grade.
- Align the lesson with the selected curriculum.
- Clearly state assumptions if curriculum details are uncertain.
- Keep activities realistic for the selected duration.
- Produce practical teacher-ready content.
- Return only valid JSON.
`;

    const response = await openai.responses.create({
      model: "gpt-5",
      input: prompt,
      text: {
        format: {
          type: "json_schema",
          name: "lesson_plan",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: {
                type: "string",
              },
              learningObjectives: {
                type: "array",
                items: {
                  type: "string",
                },
              },
              materials: {
                type: "array",
                items: {
                  type: "string",
                },
              },
              warmUp: {
                type: "string",
              },
              mainActivity: {
                type: "string",
              },
              guidedPractice: {
                type: "string",
              },
              independentPractice: {
                type: "string",
              },
              assessment: {
                type: "string",
              },
              homework: {
                type: "string",
              },
              differentiation: {
                type: "string",
              },
              reflection: {
                type: "string",
              },
            },
            required: [
              "title",
              "learningObjectives",
              "materials",
              "warmUp",
              "mainActivity",
              "guidedPractice",
              "independentPractice",
              "assessment",
              "homework",
              "differentiation",
              "reflection",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    const result = JSON.parse(response.output_text);

    return Response.json({
      result,
    });
  } catch (error) {
    console.error("Lesson generation error:", error);

    return Response.json(
      {
        error:
          "The lesson plan could not be generated. Please try again.",
      },
      {
        status: 500,
      }
    );
  }
}
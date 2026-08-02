import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type GenerateRequest = {
  subject?: string;
  grade?: string;
  topic?: string;
  country?: string;
  materialType?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GenerateRequest;

    const subject = body.subject?.trim();
    const grade = body.grade?.trim();
    const topic = body.topic?.trim();
    const country = body.country?.trim();
    const materialType = body.materialType?.trim();

    if (!subject || !grade || !topic || !country || !materialType) {
      return Response.json(
        { error: "Required information is missing." },
        { status: 400 }
      );
    }

    const prompt = `
Create a high-quality ${materialType} for a teacher.

Subject: ${subject}
Grade: ${grade}
Topic: ${topic}
Country or curriculum: ${country}

Requirements:
- Make it appropriate for the specified grade.
- Align it as closely as possible with the selected country or curriculum.
- Use clear headings and structured sections.
- Include learning objectives.
- Include teacher instructions.
- Include student activities.
- Include assessment or answer guidance where appropriate.
- Clearly state any curriculum assumptions.
- Write the material in English.
`;

    const response = await openai.responses.create({
      model: "gpt-5",
      input: prompt,
    });

    return Response.json({
      result: response.output_text,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "The material could not be generated." },
      { status: 500 }
    );
  }
}
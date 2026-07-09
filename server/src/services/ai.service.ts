import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface AnalysisResult {
  overallScore: number;
  atsScore: number;
  toneScore: number;
  contentScore: number;
  structureScore: number;
  skillsScore: number;
  feedback: {
    ats: { tips: string[] };
    tone: { tips: string[] };
    content: { tips: string[] };
    structure: { tips: string[] };
    skills: { tips: string[] };
  };
}

const SYSTEM_PROMPT = `You are an expert ATS (Applicant Tracking System) and resume reviewer.
You will be shown an image of a resume and a job description.
Score the resume against the job description on a scale of 0-100 for each category:
- atsScore: how well it would parse/rank in an ATS
- toneScore: professionalism and clarity of writing
- contentScore: relevance and strength of bullet points/achievements
- structureScore: layout, formatting, readability
- skillsScore: how well listed skills match the job requirements

Also compute an overallScore (0-100) as a weighted summary.

Respond with ONLY valid JSON, no markdown fences, no preamble, matching this exact shape:
{
  "overallScore": number,
  "atsScore": number,
  "toneScore": number,
  "contentScore": number,
  "structureScore": number,
  "skillsScore": number,
  "feedback": {
    "ats": { "tips": string[] },
    "tone": { "tips": string[] },
    "content": { "tips": string[] },
    "structure": { "tips": string[] },
    "skills": { "tips": string[] }
  }
}
Each tips array should have 2-4 short, specific, actionable suggestions.`;

/**
 * Sends the resume image (base64) + job description to Claude and
 * parses the structured JSON feedback it returns.
 */
export async function analyzeResume(
  imageBase64: string,
  jobTitle: string,
  company: string,
  jobDescription: string
): Promise<AnalysisResult> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: { type: "base64", media_type: "image/png", data: imageBase64 },
          },
          {
            type: "text",
            text: `Job title: ${jobTitle}\nCompany: ${company}\nJob description: ${jobDescription}\n\nAnalyze this resume against the job above.`,
          },
        ],
      },
    ],
  });

  const textBlock = message.content.find((b) => b.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("AI did not return a text response");
  }

  // Strip any accidental markdown fences before parsing
  const cleaned = textBlock.text.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned) as AnalysisResult;
  } catch {
    throw new Error("Failed to parse AI response as JSON: " + cleaned.slice(0, 200));
  }
}

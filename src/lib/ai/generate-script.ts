import Anthropic from "@anthropic-ai/sdk";

export type SceneTypeName = "intro" | "memory" | "outro";

export type GeneratedSceneInput = {
  scene_index: number;
  scene_type: SceneTypeName;
  duration_seconds: number;
  ai_copy: string;
  voiceover_text: string;
};

export type GenerationResult = {
  ai_script: Record<string, unknown>;
  scenes: GeneratedSceneInput[];
};

const MOCK_MODEL = "celebr8-mock";

function normalizeSceneType(value: string): SceneTypeName {
  if (value === "intro" || value === "memory" || value === "outro") {
    return value;
  }
  return "memory";
}

function buildMockResult(params: {
  honoreeName: string;
  title: string;
  answers: Record<string, string>;
}): GenerationResult {
  const { honoreeName, title, answers } = params;
  const memory =
    answers.memory ??
    answers.favoriteMoments ??
    "Every moment with you has been a gift.";
  const message =
    answers.message ?? answers.loveLetter ?? "You mean the world to us.";
  return {
    ai_script: {
      model: MOCK_MODEL,
      honoree: honoreeName,
      title,
      answers,
    },
    scenes: [
      {
        scene_index: 0,
        scene_type: "intro",
        duration_seconds: 7,
        ai_copy: `Tonight we celebrate ${honoreeName}.`,
        voiceover_text: `This is ${honoreeName}'s story — a celebration of life, love, and every chapter still unfolding.`,
      },
      {
        scene_index: 1,
        scene_type: "memory",
        duration_seconds: 10,
        ai_copy: memory,
        voiceover_text: memory,
      },
      {
        scene_index: 2,
        scene_type: "outro",
        duration_seconds: 8,
        ai_copy: message,
        voiceover_text: `${message} Happy ${title}.`,
      },
    ],
  };
}

export async function generateCelebrationScript(params: {
  honoreeName: string;
  title: string;
  occasionType: string;
  answers: Record<string, string>;
}): Promise<GenerationResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return buildMockResult(params);
  }

  const client = new Anthropic({ apiKey });
  const prompt = `You are Celebr8's AI filmmaker. Given celebration details, return ONLY valid JSON (no markdown) with this shape:
{"scenes":[{"scene_index":0,"scene_type":"intro"|"memory"|"outro","duration_seconds":number,"ai_copy":"short on-screen title text","voiceover_text":"narration script"}]}
Use exactly 3 scenes in order: intro, memory, outro. Total duration_seconds sum between 20 and 40.
Honoree: ${params.honoreeName}
Title: ${params.title}
Occasion: ${params.occasionType}
Answers JSON: ${JSON.stringify(params.answers)}`;

  const message = await client.messages.create({
    model: "claude-3-5-haiku-20241022",
    max_tokens: 1200,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();

  const jsonStart = text.indexOf("{");
  const jsonEnd = text.lastIndexOf("}");
  if (jsonStart === -1 || jsonEnd === -1) {
    return buildMockResult(params);
  }

  try {
    const parsed = JSON.parse(text.slice(jsonStart, jsonEnd + 1)) as {
      scenes?: Partial<GeneratedSceneInput>[];
    };
    if (!parsed.scenes?.length) {
      return buildMockResult(params);
    }
    const scenes = parsed.scenes.map((s, i) => ({
      scene_index: typeof s.scene_index === "number" ? s.scene_index : i,
      scene_type: normalizeSceneType(String(s.scene_type ?? "memory")),
      duration_seconds:
        typeof s.duration_seconds === "number" ? s.duration_seconds : 8,
      ai_copy: String(s.ai_copy ?? "").slice(0, 2000),
      voiceover_text: String(s.voiceover_text ?? s.ai_copy ?? "").slice(0, 4000),
    }));
    return {
      ai_script: {
        model: "claude-3-5-haiku-20241022",
        honoree: params.honoreeName,
        title: params.title,
        occasion: params.occasionType,
        answers: params.answers,
      },
      scenes,
    };
  } catch {
    return buildMockResult(params);
  }
}

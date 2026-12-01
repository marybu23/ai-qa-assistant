
import { taskInstructions } from "@/lib/prompts";
import {
  MAX_REQUIREMENTS_LENGTH,
  isTaskId,
  tasks,
} from "@/lib/tasks";

const OLLAMA_CHAT_URL = "http://127.0.0.1:11434/api/chat";
const MODEL = "qwen2.5:3b";

type OllamaChatResponse = {
  message?: { content?: string };
  error?: string;
};

export const maxDuration = 120;

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "The request body must be JSON." },
      { status: 400 },
    );
  }

  if (!body || typeof body !== "object") {
    return Response.json(
      { error: "The request body must be a JSON object." },
      { status: 400 },
    );
  }

  const { requirements, task } = body as {
    requirements?: unknown;
    task?: unknown;
  };

  if (typeof requirements !== "string" || requirements.trim().length === 0) {
    return Response.json(
      { error: "Add the software requirements first." },
      { status: 400 },
    );
  }

  if (!isTaskId(task)) {
    return Response.json(
      { error: "Choose a generation mode." },
      { status: 400 },
    );
  }

  const trimmed = requirements.trim();

  if (trimmed.length > MAX_REQUIREMENTS_LENGTH) {
    return Response.json(
      {
        error: `Requirements must be ${MAX_REQUIREMENTS_LENGTH} characters or fewer.`,
      },
      { status: 400 },
    );
  }

  const instruction = taskInstructions[task];
  const label = tasks.find((item) => item.id === task)?.label ?? task;

  try {
    const ollamaResponse = await fetch(OLLAMA_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(90_000),
      body: JSON.stringify({
        model: MODEL,
        stream: false,
        options: { num_ctx: 2048, temperature: 0.2 },
        messages: [
          { role: "system", content: instruction },
          {
            role: "user",
            content: `Create this output: ${label}.\n\nRequirements:\n${trimmed}`,
          },
        ],
      }),
    });

    const payload = (await ollamaResponse.json().catch(() => null)) as
      | OllamaChatResponse
      | null;

    if (!ollamaResponse.ok) {
      return Response.json(
        {
          error:
            payload?.error ??
            `Ollama returned status ${ollamaResponse.status}.`,
        },
        { status: 502 },
      );
    }

    const content = payload?.message?.content?.trim();

    if (!content) {
      return Response.json(
        { error: "Ollama returned an empty answer. Try again." },
        { status: 502 },
      );
    }

    return Response.json({ task, content });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";

    if (name === "TimeoutError" || name === "AbortError") {
      return Response.json(
        {
          error:
            "Ollama took too long to answer. Wait for the model to finish loading, then try again.",
        },
        { status: 504 },
      );
    }

    return Response.json(
      {
        error:
          "Could not reach Ollama at 127.0.0.1:11434. Open the Ollama app and confirm qwen2.5:3b is installed.",
      },
      { status: 503 },
    );
  }
}

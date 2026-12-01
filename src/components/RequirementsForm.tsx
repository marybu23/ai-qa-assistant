"use client";

import ReactMarkdown from "react-markdown";
import { tasks, type TaskId } from "@/lib/tasks";
import { useState, type FormEvent } from "react";

type GenerateResponse = {
  task?: TaskId;
  content?: string;
  error?: string;
};

export function RequirementsForm() {
  const [requirements, setRequirements] = useState("");
  const [task, setTask] = useState<TaskId>("test-cases");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [resultTask, setResultTask] = useState<TaskId | null>(null);

  const trimmed = requirements.trim();
  const canSubmit = trimmed.length > 0 && !loading;
  const selected = tasks.find((item) => item.id === task);
  const resultLabel = tasks.find((item) => item.id === resultTask)?.label;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setResultTask(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirements: trimmed, task }),
      });
      const payload = (await response.json().catch(() => null)) as
        | GenerateResponse
        | null;

      if (!response.ok) {
        setError(payload?.error ?? "Generation failed. Try again.");
        return;
      }

      if (!payload?.content) {
        setError("The server returned an empty answer.");
        return;
      }

      setResult(payload.content);
      setResultTask(task);
    } catch {
      setError("The request to the app server failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-busy={loading}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="requirements" className="text-sm font-medium">
          Software requirements
        </label>
        <textarea
          id="requirements"
          name="requirements"
          value={requirements}
          disabled={loading}
          onChange={(event) => {
            setRequirements(event.target.value);
            setError("");
          }}
          rows={8}
          placeholder="Example: A user can reset a password with an email link. The link expires after 30 minutes. The new password must be at least 8 characters."
          className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base leading-7 text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/15 disabled:opacity-70 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50 dark:placeholder:text-zinc-500"
        />
      </div>

      <fieldset className="flex flex-col gap-3" disabled={loading}>
        <legend className="text-sm font-medium">What should we prepare?</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {tasks.map((item) => {
            const isSelected = task === item.id;
            return (
              <label
                key={item.id}
                className={`rounded-xl border px-4 py-3 transition ${
                  loading ? "cursor-not-allowed" : "cursor-pointer"
                } ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50 ring-4 ring-indigo-500/15 dark:bg-indigo-500/10"
                    : "border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-950 dark:hover:border-zinc-600"
                }`}
              >
                <input
                  type="radio"
                  name="task"
                  value={item.id}
                  checked={isSelected}
                  onChange={() => {
                    setTask(item.id);
                    setError("");
                  }}
                  className="sr-only"
                />
                <span className="block text-sm font-medium">{item.label}</span>
                <span className="mt-1 block text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                  {item.description}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex h-11 items-center justify-center rounded-full bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-500"
        >
          {loading ? "Generating…" : "Generate"}
        </button>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Runs locally through Ollama on this Mac.
        </p>
      </div>

      {loading ? (
        <p
          role="status"
          className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm leading-6 text-indigo-950 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-100"
        >
          Asking qwen2.5:3b for {selected?.label.toLowerCase()}. The first
          answer can take a minute while the model loads.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-950 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-100"
        >
          {error}
        </p>
      ) : null}

      {result ? (
        <section className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-4 dark:border-zinc-700 dark:bg-zinc-950">
          <h2 className="text-sm font-medium">{resultLabel}</h2>
          <div className="mt-3 space-y-3 text-sm leading-7 text-zinc-800 dark:text-zinc-200 [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-1 [&_strong]:font-semibold">
          <ReactMarkdown>{result}</ReactMarkdown>
          </div>
        </section>
      ) : null}
    </form>
  );
}

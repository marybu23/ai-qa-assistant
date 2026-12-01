import { RequirementsForm } from "@/components/RequirementsForm";

export default function Home() {
  return (
    <div className="flex flex-1 justify-center px-4 py-10 sm:px-6">
      <main className="w-full max-w-3xl">
        <header className="mb-8">
          <p className="text-sm font-medium tracking-wide text-indigo-600 dark:text-indigo-400">
            QA Assistant
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Turn requirements into test material
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
            Paste what the software should do, then choose test cases, edge
            scenarios, or a bug report draft.
          </p>
        </header>
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <RequirementsForm />
        </section>
      </main>
    </div>
  );
}

export const tasks = [
  {
    id: "test-cases",
    label: "Test cases & checklist",
    description: "Steps to follow, expected results, and a short checklist.",
  },
  {
    id: "negative-boundary",
    label: "Negative & boundary",
    description: "Invalid input, empty values, and values at the limits.",
  },
  {
    id: "bug-report",
    label: "Bug report draft",
    description: "A structured draft you can paste into a tracker.",
  },
] as const;

export type TaskId = (typeof tasks)[number]["id"];

export const MAX_REQUIREMENTS_LENGTH = 6000;

export function isTaskId(value: unknown): value is TaskId {
  return (
    typeof value === "string" && tasks.some((task) => task.id === value)
  );
}

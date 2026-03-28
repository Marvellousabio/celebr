import { publishProject } from "./actions";

export function PublishForm({ projectId }: { projectId: string }) {
  return (
    <form action={publishProject}>
      <input type="hidden" name="projectId" value={projectId} />
      <button
        type="submit"
        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-neutral-950 hover:bg-amber-400"
      >
        Publish
      </button>
    </form>
  );
}

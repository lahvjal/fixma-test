// A deliberately Tailwind-heavy page so the editor has plenty of
// classes to grab. Every visible region uses static className strings —
// dynamic className branches are out of scope for the Phase 0 patcher.

export default function HomePage() {
  return (
    <main className="min-h-screen bg-canvas text-ink">
      <section className="py-20 px-8">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-primary">
            Fixma demo
          </p>
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">
            Click it. Fix it. Ship it.
          </h1>
          <p className="mt-6 text-lg text-ink/70">
            Open this page from the Fixma editor, click any element, and edit
            its Tailwind classes. The patch engine will write the change back
            to this file.
          </p>
          <div className="mt-8 flex gap-4">
            <button className="rounded-md bg-primary px-6 py-3 font-semibold text-white shadow-sm">
              Get started
            </button>
            <button className="rounded-md border border-ink/20 px-6 py-3 font-semibold text-ink">
              Read the plan
            </button>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 py-16 px-8">
        <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
          <article className="rounded-xl border border-ink/10 p-6">
            <h2 className="text-lg font-semibold">Trace it</h2>
            <p className="mt-2 text-sm text-ink/70">
              Every rendered element maps back to a file and line in the
              source code.
            </p>
          </article>
          <article className="rounded-xl border border-ink/10 p-6">
            <h2 className="text-lg font-semibold">Edit it</h2>
            <p className="mt-2 text-sm text-ink/70">
              Visual controls are powered by the Tailwind classes already in
              your code — no detours through a separate design file.
            </p>
          </article>
          <article className="rounded-xl border border-ink/10 p-6">
            <h2 className="text-lg font-semibold">Patch it</h2>
            <p className="mt-2 text-sm text-ink/70">
              Saves a deterministic patch with a diff. AI guides; the patch
              engine writes.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}

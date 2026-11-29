import { BrandIcon } from "@workspace/ui/components/brand-icon";
import Link from "next/link";

const sections = {
  overview: { id: "overview", label: "Overview" },
  motivation: { id: "why-i-built-it", label: "Why I built it" },
  openspec: { id: "openspec", label: "Exploring with OpenSpec" },
  flow: { id: "learner-flow", label: "Learner flow" },
  faq: { id: "faq", label: "FAQ" },
};

const headingClass =
  "scroll-mt-8 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl";
const inlineLinkClass =
  "rounded-sm font-medium text-foreground underline decoration-muted-foreground underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export function AboutPage() {
  return (
    <div className="grid min-w-0 flex-1 md:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="border-b bg-muted/35 md:border-e md:border-b-0">
        <div className="md:sticky md:top-0 md:max-h-dvh md:overflow-y-auto">
          <div className="border-b px-5 py-3 md:px-6 md:py-5">
            <Link
              href="/"
              aria-label="Code Atlas home"
              className="inline-flex min-h-11 items-center gap-2 rounded-md font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <BrandIcon className="size-5 shrink-0" />
              Code Atlas
            </Link>
          </div>
          <nav aria-label="On this page" className="px-5 py-3 md:px-4 md:py-6">
            <p className="mb-2 px-2 text-xs font-semibold text-muted-foreground md:px-3">
              On this page
            </p>
            <ul className="flex flex-wrap gap-x-1 md:flex-col md:gap-1">
              {Object.values(sections).map(({ id, label }) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring md:px-3"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </aside>

      <main className="min-w-0 px-5 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-20">
        <article className="mx-auto max-w-3xl text-base leading-7 text-muted-foreground">
          <header className="space-y-5 pb-10 sm:pb-12">
            <h1
              id={sections.overview.id}
              tabIndex={-1}
              className="scroll-mt-8 text-4xl leading-[1.08] font-semibold tracking-[-0.045em] text-foreground sm:text-5xl lg:text-6xl"
            >
              About Code Atlas
            </h1>
            <p className="max-w-[60ch] text-lg leading-8">
              Code Atlas is a place to learn JavaScript, algorithms, and React
              by stepping through examples, writing code, and seeing what
              happens. Follow a guided lesson, solve a challenge with real test
              feedback, or experiment in a playground.
            </p>
          </header>

          <section className="space-y-4 border-t py-8 sm:py-10">
            <h2
              id={sections.motivation.id}
              tabIndex={-1}
              className={headingClass}
            >
              {sections.motivation.label}
            </h2>
            <p>
              As AI agents started writing more of my code, I realized I was
              forgetting how to code. I was still responsible for what shipped.
              I had to tell whether the code did what I asked, whether it would
              scale, and whether I could maintain it six months later.
            </p>
            <p>
              I built Code Atlas to keep those skills sharp. Working through
              core concepts and algorithms, writing solutions myself, and seeing
              where they break gives me practice making the same judgments I
              need when reviewing an agent&apos;s work.
            </p>
          </section>

          <section className="space-y-4 border-t py-8 sm:py-10">
            <h2
              id={sections.openspec.id}
              tabIndex={-1}
              className={headingClass}
            >
              {sections.openspec.label}
            </h2>
            <p>
              I start in OpenSpec Explore with a rough idea. I ask Codex to look
              at what&apos;s already in Code Atlas, then we talk through where
              the idea fits, what a learner would do, and what the first version
              needs. Sometimes we sketch a user flow. Sometimes one example is
              enough to figure out what I want.
            </p>
            <p>
              When the idea is clear, I ask Codex to turn it into an OpenSpec
              proposal. We plan the implementation and break it into tasks. I
              review those tasks and give Codex the go-ahead when they match
              what I had in mind. I&apos;m still the conductor. I decide what to
              build and what&apos;s ready to ship.
            </p>
            <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
              <li>
                <strong className="font-semibold text-foreground">
                  JavaScript Playground.
                </strong>{" "}
                A scratchpad for trying a quick idea needed one editable script,
                a Run button, and a console for output and errors.
              </li>
              <li>
                <strong className="font-semibold text-foreground">
                  React Hooks walkthrough.
                </strong>{" "}
                A timer gave learners an example they could step through to see
                when <code>useEffect</code> starts, runs again, and cleans up.
              </li>
            </ul>
          </section>

          <section className="space-y-4 border-t py-8 sm:py-10">
            <h2 id={sections.flow.id} tabIndex={-1} className={headingClass}>
              {sections.flow.label}
            </h2>
            <ol className="list-decimal space-y-2 rounded-xl border bg-card py-5 pr-5 pl-10">
              <li>
                <Link href="/#practice-preview" className={inlineLinkClass}>
                  Try the Counter demo
                </Link>{" "}
                on the homepage.
              </li>
              <li>
                Sign in and pick a subject from the{" "}
                <Link
                  href="/dashboard"
                  prefetch={false}
                  className={inlineLinkClass}
                >
                  Dashboard
                </Link>
                .
              </li>
              <li>
                Follow a walkthrough in Learn, solve a challenge in Practice, or
                try your own code in JavaScript Playground.
              </li>
            </ol>
          </section>

          <section className="space-y-4 border-t pt-8 sm:pt-10">
            <h2 id={sections.faq.id} tabIndex={-1} className={headingClass}>
              {sections.faq.label}
            </h2>
            <dl className="space-y-4">
              <div>
                <dt className="font-semibold text-foreground">
                  Do I need an account?
                </dt>
                <dd>
                  The homepage demo is public. Sign in to use Learn, Practice,
                  and Playground.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-foreground">
                  What&apos;s the difference between Run and Submit?
                </dt>
                <dd>
                  In JavaScript and Algorithms Practice, Run checks the visible
                  test cases. Submit checks the full suite, and a passing
                  submission marks the challenge solved.
                </dd>
              </div>
            </dl>
          </section>
        </article>
      </main>
    </div>
  );
}

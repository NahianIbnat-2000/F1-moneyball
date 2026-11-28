// Overview: the whole project on one page, for readers who will not click around.
// Replaces the old standalone summary at /hub/ (which now redirects here).
// Findings are hand-written summaries of the studies; numbers must match the study pages.
import { Link } from "react-router-dom";
import { PageHeader, Section, Callout } from "../components/Ui";
import { useManifest } from "../lib/data";
import { articleBySlug } from "../lib/articles";

const PAPER = import.meta.env.BASE_URL + "papers/Ibnat_Does_Money_Buy_Speed_working_paper.pdf";
const REPO = "https://github.com/NahianIbnat-2000/F1-moneyball";

const STUDIES = [
  {
    n: "01", slug: "does-money-buy-speed", lab: "/moneyball", paper: true,
    title: "Does Money Buy Speed?",
    q: "Do richer teams score more points, and does a team do better after it spends more?",
    data: "Audited accounts from UK Companies House filings for 8 team lineages, linked to championship results from 2010 to 2025. Panel models with team and season fixed effects, and a wild cluster bootstrap because there are few teams.",
    finding: "Comparing different teams, richer teams score more points: money share and points share move closely together (correlation 0.78). Comparing each team with itself in its other seasons, the link is much weaker. The clearest result is for staff spending: 10% more goes with finishing about 0.4 places higher in the next season's championship. No within-team result holds after correcting for running several tests at once. With eight teams this is suggestive, not proof, and it shows things moving together, not that money caused the results.",
  },
  {
    n: "02", slug: "cost-cap-paradox", lab: "/cost-cap", paper: false,
    title: "The Cost Cap Paradox",
    q: "Did the 2021 cost cap bring the teams closer together?",
    data: "How evenly points are spread across teams, before and after the cap. The same test is run with fake start dates (placebo years) to see whether 2021 is unusual, and teams the cap restricted more are compared with teams it restricted less.",
    finding: "So far, the change after 2021 cannot be told apart from changes in placebo years. The cap and the 2022 technical rules came one season apart, so their effects cannot be separated.",
  },
  {
    n: "03", slug: "grand-prix-economy", lab: "/grand-prix-economy", paper: false,
    title: "The Grand Prix Economy",
    q: "Does hosting a race bring more tourists to the region?",
    data: "Monthly tourist arrivals for two hosts where the race started or came back during the years with data: Austria (Styria, back in 2014) and Singapore (first race 2008). Each host is compared with its own past, and Styria also with the rest of Austria. The analysis stops in 2019 to avoid COVID.",
    finding: "Styria's race month shows more arrivals than usual, but much less once compared with the rest of Austria, and the synthetic control does not separate it from chance. Singapore shows no clear race-month rise.",
  },
];

export default function Overview() {
  const m = useManifest();
  const nData = m ? Object.keys(m.datasets).length : null;
  return (
    <>
      <PageHeader eyebrow="Overview" title="The project on one page"
        lede="Formula 1 teams are firms. They raise money, hire engineers and compete for a fixed set of prizes, and since 2021 a cost cap limits how much most of them can spend. F1 Moneyball uses public company accounts, race results and tourism statistics to answer three questions, each in its own study." />

      <Section>
        <div className="grid md:grid-cols-[2fr_1fr] gap-10">
          <div className="prose-body text-fg">
            <p><b>What you will find on this site.</b> Each study is a page on this website, with the question, data, method, results and limitations, and links to live charts you can filter. Study 01 is also written up as a <a className="underline decoration-accent" href={PAPER}>working paper (PDF)</a>. Studies 02 and 03 exist only as web pages for now.</p>
            <p className="text-muted text-sm">A working paper is a finished study shared before peer review. A web study is shorter and is updated when the data change.</p>
          </div>
          <Callout title="Personal research">This is my own independent project, done in my own time. It is not connected to any university, team, the FIA or Formula 1, and it has not been peer reviewed. All data and code are <a className="underline" href={REPO}>public on GitHub</a> so anyone can check the work.</Callout>
        </div>
        <dl className="mt-8 grid grid-cols-2 md:grid-cols-4 border border-line bg-raise">
          {[["8", "Team lineages with audited accounts"], ["2010–25", "Seasons covered"], [nData ? String(nData) : "–", "Datasets, each with its source"], ["2", "Grand Prix hosts studied"]].map(([v, k]) => (
            <div key={k} className="p-4 border-line [&:not(:last-child)]:border-r">
              <dd className="font-display italic text-3xl text-head">{v}</dd>
              <dt className="label mt-1">{k}</dt>
            </div>
          ))}
        </dl>
      </Section>

      <Section eyebrow="Three studies" title="Questions, data and findings">
        <ol className="border-t-2 border-fg">
          {STUDIES.map((s) => (
            <li key={s.n} className="grid md:grid-cols-[4rem_1fr] gap-3 py-6 border-b border-line">
              <span className="font-display italic text-4xl text-accent-fg leading-none">{s.n}</span>
              <div>
                <div className="label">Study {s.n} · {s.paper ? "Web study and working paper" : "Web study"}</div>
                <h3 className="font-serif text-2xl font-semibold text-head mt-1">{articleBySlug(s.slug)?.title ?? s.title}</h3>
                <p className="mt-1 italic text-fg/85">{s.q}</p>
                <p className="mt-3 text-fg/90 max-w-3xl">{s.data}</p>
                <div className="mt-3 max-w-3xl border-l-2 border-accent bg-panel/25 px-4 py-3 text-sm"><b>Finding:</b> {s.finding}</div>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  <Link className="underline decoration-accent" to={`/research/${s.slug}`}>Read Study {s.n}</Link>
                  <Link className="underline decoration-accent" to={s.lab}>Live charts</Link>
                  {s.paper && <a className="underline decoration-accent" href={PAPER}>Working paper (PDF)</a>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section eyebrow="Method" title="How I worked">
        <div className="prose-body text-fg max-w-3xl">
          <p>I only used figures I could check against an original source, and every dataset links back to where it came from (see the <Link className="underline decoration-accent" to="/data">Data Explorer</Link> and <Link className="underline decoration-accent" to="/provenance">provenance</Link> pages). The numbers in the working paper are pulled from the same data by code, so the paper and the website always match. With eight teams and two race hosts, most results show things moving together rather than one causing the other, and the studies say so wherever it applies.</p>
        </div>
      </Section>

      <Section eyebrow="Citation" title="How to cite">
        <div className="grid gap-4 max-w-4xl text-sm [&>div]:min-w-0">
          <div><div className="label text-head">Working paper (Study 01)</div><p className="mt-1 font-mono text-[0.8rem] [overflow-wrap:anywhere]">Ibnat, N. (2026). Does money buy speed? Financial resources and sporting performance in Formula 1, 2010 to 2025 [Working paper]. F1 Moneyball. https://nahianibnat-2000.github.io/F1-moneyball/papers/Ibnat_Does_Money_Buy_Speed_working_paper.pdf</p></div>
          <div><div className="label text-head">The project, Studies 02 and 03, or the data</div><p className="mt-1 font-mono text-[0.8rem] [overflow-wrap:anywhere]">Ibnat, N. (2026). F1 Moneyball: An independent Formula 1 economics and finance research platform [Website]. https://nahianibnat-2000.github.io/F1-moneyball/</p></div>
        </div>
      </Section>
    </>
  );
}

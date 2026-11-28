import { Link } from "react-router-dom";
import { BRAND } from "../lib/brand";
import { ARTICLES, studyNo, stageLabel } from "../lib/articles";
import { useManifest, useStatuses } from "../lib/data";
import { dataReadiness, fmtDate } from "../lib/status";
import { Section } from "../components/Ui";

const DIMENSIONS = [
  { n: "S1", title: "Financial resources", q: "How much do teams spend, and which financial resources can actually be observed?" },
  { n: "S2", title: "Sporting performance", q: "How do teams perform across qualifying, races, championships and seasons?" },
  { n: "S3", title: "Points relative to resources", q: "How do teams\u2019 shares of points compare with their shares of resources?" },
];

function StatusFigures() {
  const statuses = useStatuses();
  const manifest = useManifest();
  if (statuses === undefined || manifest === undefined) return <p className="text-sm text-muted">Loading status…</p>;
  if (!statuses) return <p className="text-sm text-muted">Not yet published. The pipeline has not produced a status file.</p>;
  const all = Object.values(statuses);
  const pub = all.filter((d) => d.status === "published");
  const latest = pub.map((d) => d.last_updated).filter(Boolean).sort().at(-1) ?? null;
  const starts = pub.map((d) => d.coverage_start).filter((x): x is number => x !== null);
  const ends = pub.map((d) => d.coverage_end).filter((x): x is number => x !== null);
  const obs = pub.reduce((s, d) => s + d.observation_count, 0);
  const q = manifest?.quality;
  const rows: [string, string][] = [
    ["Published datasets", `${pub.length} of ${all.length}`],
    ["Data last updated", latest ? fmtDate(latest) : "Not yet published"],
    ["Seasons covered", starts.length ? `${Math.min(...starts)}–${Math.max(...ends)}` : "Not yet published"],
    ["Observations", obs ? obs.toLocaleString("en-US") : "None yet"],
    ["Articles with results", `${ARTICLES.filter((a) => a.publishedOn).length} of ${ARTICLES.length}`],
    ["Validation", q ? (q.n_errors ? `${q.n_errors} errors` : `Passed, ${q.n_warnings} warnings`) : "Not run"],
  ];
  return (
    <dl className="divide-y divide-line">
      {rows.map(([k, v], i) => (
        <div key={k} className="grid grid-cols-[2rem_1fr_auto] gap-3 py-2 text-sm items-baseline">
          <span aria-hidden className="num text-accent-fg">P{i + 1}</span><dt className="text-muted">{k}</dt><dd className="num text-fg text-right">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// What each outside source provides. Licences are read from the manifest, not typed here.
const SOURCE_USE: Record<string, string> = {
  jolpica: "Race results, standings and pit stops",
  companies_house: "Audited accounts of the UK team companies",
  fia_regulations: "Cost cap levels and rule changes",
  statistik_austria: "Monthly tourist arrivals, Austrian regions",
  singapore_stb: "Monthly tourist arrivals, Singapore",
  ons: "UK consumer prices, to adjust money for inflation",
};

function DataSources() {
  const manifest = useManifest();
  if (!manifest) return null;
  const bySource = new Map<string, { name: string; url: string; licence: string; min?: number; max?: number; n: number }>();
  for (const d of Object.values(manifest.datasets)) {
    for (const src of d.sources) {
      const e = bySource.get(src.id) ?? { name: src.name, url: src.url, licence: src.rights?.licence ?? "Unknown", n: 0 };
      e.n += 1;
      if (d.coverage) { e.min = Math.min(e.min ?? d.coverage.season_min, d.coverage.season_min); e.max = Math.max(e.max ?? d.coverage.season_max, d.coverage.season_max); }
      bySource.set(src.id, e);
    }
  }
  return (
    <>
      <p className="prose-body text-fg max-w-3xl">F1 Moneyball does not produce official data and is not connected to Formula 1, the FIA or any team. Every number on this site is taken from the public sources below, then cleaned and checked by code. Each dataset in the <Link to="/data" className="underline decoration-accent">Data Explorer</Link> shows its source, licence, years and missing values.</p>
      <div className="overflow-x-auto mt-6">
        <table className="w-full text-sm border-t-2 border-fg min-w-[640px]">
          <caption className="sr-only">Outside data sources used by the studies</caption>
          <thead><tr className="border-b border-fg/70 text-left"><th scope="col" className="label py-2 pr-3">Source</th><th scope="col" className="label py-2 pr-3">What it provides</th><th scope="col" className="label py-2 pr-3">Seasons</th><th scope="col" className="label py-2">Licence</th></tr></thead>
          <tbody>
            {[...bySource.entries()].map(([id, e]) => (
              <tr key={id} className="border-b border-line align-top">
                <td className="py-2.5 pr-3"><a href={e.url} className="underline decoration-accent underline-offset-2">{e.name}</a></td>
                <td className="py-2.5 pr-3 text-fg/85">{SOURCE_USE[id] ?? `${e.n} datasets`}</td>
                <td className="py-2.5 pr-3 num text-muted whitespace-nowrap">{e.min ? `${e.min}–${e.max}` : "see dataset"}</td>
                <td className="py-2.5 text-muted">{e.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted num">Data last rebuilt {fmtDate(manifest.generated_at_utc)}. Full source notes are on the <Link to="/methodology" className="underline">Methodology</Link> page.</p>
    </>
  );
}

export default function Home() {
  const statuses = useStatuses();
  const [flagship, ...others] = ARTICLES;
  return (
    <>
      <section className="relative overflow-hidden">
      {/* A racing line through a chicane: decorative, drawn in livery orange. */}
      <svg aria-hidden className="absolute inset-0 w-full h-full opacity-[0.10] pointer-events-none" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice">
        <path d="M-50 520 C 250 520, 330 380, 520 380 S 760 520, 900 420 S 1080 140, 1260 120" fill="none" stroke="#F26B21" strokeWidth="46" strokeLinecap="round" />
        <path d="M-50 520 C 250 520, 330 380, 520 380 S 760 520, 900 420 S 1080 140, 1260 120" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="18 22" />
      </svg>
      <div className="relative mx-auto max-w-6xl px-5 pt-12 pb-10 grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10">
        <div>
          <div className="eyebrow">Formula 1 · Economics · Finance</div>
          <h1 className="font-display uppercase italic text-[3.6rem] md:text-[6rem] leading-[0.95] text-head mt-5">{BRAND.headline}</h1>
          <p className="mt-5 flex items-center gap-3 font-display uppercase tracking-[0.06em] text-lg md:text-xl font-semibold text-head"><span aria-hidden className="speedlines"><i /><i /><i /></span>{BRAND.positioning}</p>
          <p className="dropcap mt-5 font-serif text-xl leading-relaxed text-fg max-w-2xl">
            Formula 1 is a competition for milliseconds, but behind every performance is an economic decision. F1 Moneyball investigates how financial resources, regulatory constraints, technological investment, and organizational efficiency shape competitive advantage.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-6">
            <Link to="/research" className="bg-accent text-head font-mono text-sm uppercase tracking-wider font-semibold px-5 py-3 hover:bg-panel inline-flex items-center gap-3">Explore the Research <span aria-hidden>→</span></Link>
            <Link to="/data" className="font-mono text-sm uppercase tracking-wider text-head border border-line px-5 py-3 hover:border-accent hover:text-accent-fg">Explore the Data</Link>
          </div>
        </div>
        <aside className="panel self-start">
          <h2 className="panel-head"><span>Research status</span><span>Pipeline metadata</span></h2>
          <div className="px-4 pt-1 pb-4">
          <StatusFigures />
          <p className="mt-3 text-xs text-muted">Every figure here is read from the pipeline's metadata. Nothing on this site is a placeholder.</p>
          </div>
        </aside>
      </div>
      </section>

      <Section eyebrow="The research question" title="Why Formula 1 is an economics question">
        <div className="grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-10">
          <div className="prose-body text-fg lg:columns-2 lg:gap-8">
            <p>Formula 1 teams are firms. They raise capital from owners, sponsors and prize money, and turn it into cars, people and race operations. The championship is the market where that investment is tested every weekend.</p>
            <p>That makes it a clean setting for an old economic question: do the biggest spenders win because they spend more, or because some organisations turn money into performance better than others? Since 2021 a cost cap limits most spending, so the question now also asks what happens when money stops being the main lever.</p>
            <p className="text-fg/75 italic">A correlation between spending and results is not evidence that spending causes results. Successful teams earn more prize money and attract sponsors, so the link can run both ways. Every finding here is labelled as an observation, an association, a model estimate or a causal claim.</p>
          </div>
          <ol className="border-t-2 border-fg">
            {DIMENSIONS.map((d) => (
              <li key={d.n} className="grid grid-cols-[2.5rem_1fr] gap-2 py-4 border-b border-line">
                <span className="font-display italic font-bold text-accent-fg text-2xl leading-none">{d.n}</span>
                <div><div className="font-serif text-lg font-semibold text-head">{d.title}</div><p className="text-sm text-fg/80 mt-1">{d.q}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section eyebrow="Research series" title={BRAND.series.replace(/\.$/, "")}>
        <div className="grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10">
          <article>
            <div className="label text-accent-fg">{studyNo(flagship.slug)} · {flagship.module} · {stageLabel(flagship.stage)}</div>
            <h3 className="font-serif text-2xl md:text-[2.1rem] leading-tight font-semibold text-head mt-2 max-w-2xl"><Link to={`/research/${flagship.slug}`} className="hover:underline decoration-accent decoration-2 underline-offset-4">{flagship.dek}</Link></h3>
            <p className="mt-4 prose-body text-fg/90">{flagship.whyItMatters[0]}</p>
            <p className="text-sm text-muted">{dataReadiness(flagship.datasets, statuses).label} · {flagship.hypotheses.length} hypotheses · {flagship.references.length} references</p>
            <div className="mt-4 flex flex-wrap gap-6 text-sm">
              <Link to={`/research/${flagship.slug}`} className="underline decoration-accent decoration-2 underline-offset-4 text-head">Read the study</Link>
              <Link to="/moneyball" className="underline decoration-accent decoration-2 underline-offset-4 text-head">Open the laboratory</Link>
            </div>
          </article>
          <div className="lg:border-l lg:border-line lg:pl-8 divide-y divide-line">
            {others.map((a) => (
              <article key={a.slug} className="py-4 first:pt-0">
                <div className="label">{studyNo(a.slug)} · {a.module} · {stageLabel(a.stage)}</div>
                <h3 className="font-serif text-xl font-semibold text-head mt-1"><Link to={`/research/${a.slug}`} className="hover:underline decoration-accent underline-offset-2">{a.title}</Link></h3>
                <p className="text-sm text-fg/80 mt-1">{a.dek}</p>
              </article>
            ))}
          </div>
        </div>
      </Section>

      <Section eyebrow="Data" title="Where the data come from">
        <DataSources />
      </Section>
    </>
  );
}

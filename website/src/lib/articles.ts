// Research articles. Numbers appear only in `results`, copied from the published datasets listed in
// `resultsBasedOn`; the article page warns if those datasets have changed since.
// `stage` is an editorial fact (how far the writing and analysis are). Data readiness is
// never set here; it is derived from dataset_status.json (see lib/status.ts).

export interface Reference { authors: string; year: number; title: string; venue: string; doi?: string; url?: string; note?: string }
export interface Hypothesis { id: string; statement: string; test: string }
export interface Variable { name: string; definition: string; dataset: string }
export interface ResultBlock { kind: "observed" | "association" | "model_estimate" | "interpretation" | "causal"; text: string }
// The dataset versions the written results were computed from. The article warns readers if the live data differ.
export interface ResultsBasis { date: string; versions: Record<string, string> }

export interface Article {
  slug: string;
  module: "F1 Moneyball" | "The Cost Cap Paradox" | "The Grand Prix Economy";
  flagship?: boolean;
  title: string;
  dek: string;
  stage: "Research design" | "Research in progress" | "Published";
  author: string;
  draftRevised: string; // date the text was last revised (ISO). Not a publication date.
  publishedOn: string | null; // null until real results are published
  question: string;
  whyItMatters: string[];
  literature: string[];
  hypotheses: Hypothesis[];
  datasets: string[];
  variables: Variable[];
  strategy: string[];
  results: ResultBlock[]; // empty until the pipeline produces real outputs
  resultsBasedOn?: ResultsBasis;
  robustnessResults?: ResultBlock[]; // written results of the checks in `robustness` (robustness_checks dataset)
  robustness: string[];
  interpretation: string[];
  limitations: string[];
  reproducibility: string[];
  references: Reference[];
  interactive?: { to: string; label: string };
  // Working-paper version: a PDF in public/papers and its LaTeX source in the repository.
  paper?: { pdf: string; source: string };
  // Full working-paper title if longer than the web title (used for Google Scholar tags).
  paperTitle?: string;
}

const AUTHOR = "Nahian Ibnat";

export const ARTICLES: Article[] = [
  {
    slug: "does-money-buy-speed",
    module: "F1 Moneyball",
    flagship: true,
    title: "Does Money Buy Speed?",
    paperTitle: "Does Money Buy Speed? Financial Resources and Sporting Performance in Formula 1, 2010 to 2025",
    dek: "How efficiently do Formula 1 teams convert financial resources into sporting performance?",
    stage: "Published",
    author: AUTHOR,
    draftRevised: "2026-11-20",
    publishedOn: "2026-11-19",
    question:
      "Does spending more money make a Formula 1 team faster, or does competitive success depend on how efficiently a team converts financial resources into on-track performance?",
    whyItMatters: [
      "Formula 1 is a closed league of about ten firms that compete for a fixed set of prizes. Teams choose how much capital to raise and how to spend it, and since 2021 a cost cap limits most of that spending. It is a rare setting where the effect of a spending limit on competition can be studied in a small, well-recorded market.",
      "If money mainly buys speed, a binding cap should compress the field over time. If organisation, engineering choices and execution matter more, the order of teams should depend on how well each one uses what it has. The two answers point to very different policies for leagues that want close competition.",
    ],
    literature: [
      "Sports economics has long asked whether richer teams win more. Rottenberg (1956) and Neale (1964) set out why leagues need some balance, since a contest with a certain winner loses its value. Szymanski (2003) surveys how contest design, including spending rules, shapes effort and outcomes.",
      "In team sports, Hall, Szymanski and Zimbalist (2002) test the direction of causality between payroll and performance. For Major League Baseball they find no evidence that causality runs from payroll to performance over the full sample, while for English football they cannot reject it. Their approach, testing whether past spending predicts later results, guides this study.",
      "In Formula 1, Bell, Smith, Sabel and Jones (2016) show that team effects explain more of results than driver effects, and increasingly so over time. That makes the team, and the resources behind it, the right unit of analysis. Jenkins (2010) shows how major rule changes can reset which teams lead, which matters for any study spanning several regulatory eras.",
      "The closest study is Loník and Kotrba (2024), who examine the 2010 to 2020 seasons, before the cost cap. Using cost-benefit analysis and regressions, they find that budget strategy is associated with better standings, more points, more podium finishes and higher race completion, and that spending on research and development is the most effective.",
      "This study asks a related question but adds three things. Its money measures come from audited company accounts, each figure traced to its filing and page. It separates the link between teams from the link within a team over time, which turn out to be very different, and it uses inference built for a small number of teams. And it extends the data into the cost-cap years, 2021 to 2025.",
    ],
    hypotheses: [
      { id: "H1", statement: "Teams with larger financial resources score a larger share of championship points.", test: "Association between resource share and points share across team-seasons, by regulatory period." },
      { id: "H2", statement: "Within a team, a change in spending is followed by a change in performance only with a lag.", test: "Team fixed-effects models with resources lagged one season." },
      { id: "H3", statement: "The link between resources and points is weaker under the cost cap than before it.", test: "Interaction between resources and a cost-cap period indicator. Descriptive, because all teams were capped at once." },
      { id: "H4", statement: "Holding resources fixed, reliability and race-day execution explain part of the remaining differences.", test: "Adding completion rate, mechanical retirement rate and grid-to-finish gains to the H1 model." },
    ],
    datasets: ["constructor_season", "financial_observation", "efficiency", "model_results", "race_result", "regulation_event", "robustness_checks"],
    variables: [
      { name: "points_share", definition: "Team points divided by all teams' points in the season. Used instead of raw points because the points system changed.", dataset: "constructor_season" },
      { name: "resource measure", definition: "One clearly named financial measure per chart (for example audited operating costs of the team entity). Different measures are never combined.", dataset: "financial_observation" },
      { name: "points-to-turnover-share ratio", definition: "A team's share of the covered teams' points divided by its share of their turnover in the same season. 1 means equal shares; 1.4 means a share of points 40% larger than the share of turnover. With staff costs or headcount instead of turnover it is the points-to-resource-share ratio. A descriptive ratio, not a measure of efficiency in the economic sense, and unstable for teams with very few points. Called the efficiency ratio in earlier versions.", dataset: "efficiency" },
      { name: "completion_rate", definition: "Classified finishes divided by car starts.", dataset: "constructor_season" },
      { name: "mean_grid_to_finish", definition: "Average places gained from grid to finish by classified cars.", dataset: "constructor_season" },
      { name: "median_quali_gap_pct", definition: "Median gap of the team's best car to pole, in percent.", dataset: "constructor_season" },
    ],
    strategy: [
      "Step 1, description: plot points share against each available resource measure by season, with every point labelled by its source classification (audited, official disclosure, estimate).",
      "Step 2, pooled and fixed-effects regressions: log points share on log resources, then with team fixed effects, then with team and season fixed effects. Standard errors clustered by team, with p-values and intervals from the t distribution with G − 1 degrees of freedom (G = number of teams). The within-team models also get a wild cluster bootstrap p-value and a bootstrap interval. Resources enter with a one-season lag to reduce reverse causality, since success raises prize money and sponsorship.",
      "Step 3, points relative to resources: the points-to-resource-share ratio and a rank-based version (points rank minus resource rank), shown side by side rather than combined into one score.",
      "Step 4, operations: add reliability and race-day measures to the Step 2 model and report how much the resource coefficient and fit change.",
      "Identification: none of these steps identifies a causal effect of spending. Results are reported as associations. Where a model estimate is shown, it is labelled as such.",
    ],
    results: [
      { kind: "observed", text: "Coverage. Audited Companies House accounts exist for eight team lineages with UK companies: Red Bull, Mercedes, McLaren, Williams, Enstone (Renault, Lotus, Alpine), Silverstone (Force India, Racing Point, Aston Martin), Banbury (Virgin, Marussia, Manor, 2010 to 2016) and Leafield (Lotus Racing, Caterham, 2010 to 2012). Together they give 104 team-seasons from 2010 to 2025 with turnover, staff costs and headcount, 95 of them with a previous-season figure for the models. Ferrari, Sauber, Racing Bulls, Haas and HRT do not file comparable UK accounts and are not covered." },
      { kind: "association", text: "Among these teams, a team's share of their combined turnover and its share of their combined points move together: the correlation across the 104 team-seasons is 0.78. In single seasons it ranges from 0.50 (2014) to 0.98 (2021)." },
      { kind: "observed", text: "Average points-to-turnover-share ratio (points share divided by turnover share), 2010 to 2025: Mercedes 1.38, Red Bull 1.28, Silverstone lineage 1.07, McLaren 0.82, Enstone 0.68, Williams 0.41, Manor 0.01, Caterham 0.00 (the last two scored almost no points). In 2025 McLaren had the highest ratio (1.85) and Enstone the lowest (0.10)." },
      { kind: "model_estimate", text: "Pooled model: 10% more turnover in the previous season goes with a points share about 0.8 percentage points higher (coefficient 0.083 on log turnover, 95% CI 0.047 to 0.119). Staff costs and headcount give similar pooled results (0.8 and 0.9 points)." },
      { kind: "model_estimate", text: "With team fixed effects the turnover link almost disappears: 0.015 (95% CI -0.031 to 0.061, p = 0.46; bootstrap p = 0.62). Adding season fixed effects it is 0.048 (p = 0.15; bootstrap p = 0.15). Headcount behaves the same way (0.032, p = 0.39; and 0.088, p = 0.33). Most of the pooled link comes from lasting differences between teams, not from a team doing better in the years when it had more money." },
      { kind: "model_estimate", text: "Staff costs with team and season fixed effects: 0.186, about 1.8 percentage points of points share per 10% more staff spending. The clustered p-value is 0.16 (95% CI -0.091 to 0.463). A wild cluster bootstrap, which allows for only eight teams, gives p = 0.04 and a 95% interval of 0.002 to 0.493, which only just excludes zero. The two methods fall on different sides of 0.05, so this estimate alone is not strong evidence, and it weakens further when changes in accounting scope are controlled for (see Robustness). The same pattern with championship position as the outcome holds up better." },
      { kind: "association", text: "Pit stop operations: teams with higher turnover had faster pit stops relative to the fastest team in the same race (Spearman rank correlation -0.58 across 96 team-seasons). Each team appears up to 16 times, so this is a description, not a test." },
    ],
    resultsBasedOn: { date: "2026-11-23", versions: { financial_observation: "c12aa42dc2bd", efficiency: "45b466eb52b8", model_results: "61bd23fb7bde", constructor_season: "47fdeadf3f5c" } },
    robustnessResults: [
      { kind: "model_estimate", text: "Few clusters. With eight teams, clustered p-values based on the normal distribution can be too small. The clustered p-values here use the t distribution with seven degrees of freedom instead, and each main within-team estimate also gets a wild cluster bootstrap p-value and interval (Webb weights, 9,999 draws). Bootstrap p-values: Team fixed effects: turnover 0.62, staff costs 0.44, headcount 0.45. Team and season fixed effects: turnover 0.15, staff costs 0.04, headcount 0.25." },
      { kind: "model_estimate", text: "Leave one team out (team and season fixed effects): the turnover coefficient ranges from 0.030 (without Mercedes) to 0.070 (without Silverstone, clustered p = 0.04); the staff-cost coefficient from 0.112 (without Mercedes) to 0.307 (without Manor). The size moves a lot, but the sign never changes." },
      { kind: "model_estimate", text: "Without the rule-reset seasons (2014, 2017, 2022), with team and season fixed effects: turnover 0.055 (main result 0.048), staff costs 0.211 (0.186), headcount 0.105 (0.088). The pattern does not depend on those seasons." },
      { kind: "model_estimate", text: "Championship position as the outcome: in the pooled model 10% more turnover goes with about 0.24 places higher. With team fixed effects alone the link is not clear (p = 0.26). With team and season fixed effects all three measures go with a better position the next season: turnover -1.51 places per log point (clustered p = 0.06, bootstrap p = 0.06; about 0.14 places per 10%), staff costs -4.47 (p = 0.04, bootstrap p = 0.01, bootstrap interval -9.26 to -1.82; about 0.43 places per 10%), headcount -3.28 (p = 0.07, bootstrap p = 0.05). Here the two kinds of p-value agree at the 10% level. Six within-team tests are reported for this model (three measures, two outcomes), so one p-value near 0.01 should be read with that in mind." },
      { kind: "model_estimate", text: "Accounting scope. Four teams switch between group and company accounts during the sample. Adding an indicator for group accounts in the previous year (23 team-seasons) leaves the staff-cost coefficient almost unchanged (0.184 against 0.186), but its bootstrap p-value rises from 0.04 to 0.11. With championship position as the outcome the staff-cost estimate stays at -4.59 places per log point (bootstrap p = 0.02)." },
      { kind: "model_estimate", text: "Accounting periods and share-based pay. Scaling the few accounts that cover more or less than a year to 365 days gives a staff-cost coefficient of 0.182 (bootstrap p = 0.048). Removing McLaren's share-based payments from its 2023 to 2025 staff costs gives 0.166 (bootstrap p = 0.04)." },
      { kind: "model_estimate", text: "Multiple testing. Adjusting the six within-team bootstrap p-values with the Holm method, the smallest is 0.08 (staff costs and championship position) and the others lie between 0.21 and 0.30. No within-team result is significant at the 5% level after this correction." },
      { kind: "model_estimate", text: "Comparable accounts. Each financial figure is classified from facts in the filing as high, moderate or limited comparability (89 of 106 turnover figures are high). Keeping only team-seasons whose previous-season figure is of high comparability (83 team-seasons, 7 teams; all of Caterham's figures are limited), the staff-cost coefficient is 0.181 for points share (bootstrap p = 0.12, interval -0.020 to 0.464) and -4.07 places for position (bootstrap p = 0.01, interval -9.59 to -1.39). Giving each team a separate level before and after a switch between group and company accounts gives 0.171 (bootstrap p = 0.10) and -4.32 places (bootstrap p = 0.03). The points-share estimate keeps its size but not its significance; the position estimate keeps both." },
      { kind: "model_estimate", text: "Other outcomes and timing. With the points share of the covered teams only, the staff-cost coefficient is 0.265 (bootstrap p = 0.04, clustered p = 0.15); with a normalised position (0 = champion, 1 = last) it is -0.455 (bootstrap p = 0.01, clustered p = 0.07). With money lagged two seasons, no estimate is significant (staff costs 0.141, bootstrap p = 0.06), so any link is mainly with the next season." },
      { kind: "model_estimate", text: "Reverse direction. Swapping the variables, a points share one percentage point higher goes with turnover about 1.7% higher the next season (coefficient 1.743; clustered p = 0.01, but bootstrap p = 0.07 with an interval of -0.171 to 4.909, so the two methods disagree). For staff costs the reverse link is weaker (0.849, bootstrap p = 0.23) and for headcount absent (0.366, p = 0.64). Money follows results at least as much as the reverse for turnover, which fits prize money paid by earlier results; this describes timing, not cause." },
      { kind: "model_estimate", text: "H3: the link between resources and points does not change measurably under the cost cap. The interaction with the cap period (2021 on) is 0.016 for turnover (bootstrap p = 0.80), 0.086 for staff costs (p = 0.35) and -0.021 for headcount (p = 0.87)." },
      { kind: "model_estimate", text: "H4: adding completion rate and grid-to-finish gains raises the share of variation explained (R-squared from 0.67 to 0.74 with turnover, team and season fixed effects). The turnover coefficient falls from 0.048 to 0.013 and the staff-cost coefficient from 0.186 to 0.129 (p = 0.27). Both controls come from the same season as the outcome, so this split is descriptive." },
    ],
    robustness: [
      "Wild cluster bootstrap p-values for the eight-team models.",
      "Leaving out one team at a time.",
      "Controlling for group vs company accounts; scaling accounting periods to 12 months; removing share-based pay.",
      "Holm adjustment for the six main within-team tests.",
      "Samples restricted to financially comparable accounts, and team-by-accounting-basis fixed effects.",
      "Other outcomes: points share of covered teams, normalised position.",
      "Timing: money lagged two seasons, and the reverse direction (money on last season's points).",
      "Alternative financial measures (staff costs, turnover, headcount), each in its own model.",
      "Team lineage treated as continuous through rebrands versus each rebrand as a new team.",
      "Excluding seasons with large rule resets (2014, 2017, 2022).",
      "Points share versus championship position as the outcome.",
      "H3 and H4 tested as extra terms in the main model.",
    ],
    interpretation: [
      "H1 holds as a description: among the teams covered, richer teams score more points. The link is strongest between teams: Mercedes and Red Bull turned their money into points far more effectively than Williams, Manor or Caterham.",
      "H2 gets partial support. With team fixed effects alone, more money in one season does not come before more points in the next. But points shares add up to one every season while spending in pounds rises for almost every team, so season effects are needed for a fair within-team test. With them, more money, and staff spending in particular, comes before better results in both points share and championship position, and the sign holds in every leave-one-out sample. The size is uncertain and rests on eight teams. The fairest reading: extra spending, especially on people, goes with modest improvements within a team, while most of the gap between teams reflects differences that last for many years.",
      "H3 is not supported: the money-points link looks the same before and under the cost cap. H4 gets some support as a description: reliability and race-day gains explain part of the differences that money does not, and they absorb part of the staff-cost link, but they are measured in the same season as the points, so the direction is unclear.",
      "None of these results is a causal effect of spending.",
    ],
    limitations: [
      "Only eight teams are covered, so every within-team estimate rests on eight clusters.",
      "Manor and Caterham accounts are partial: Manor bought in much of its engineering in 2010 and 2011, and Caterham's racing licence was held by a Malaysian company, so their figures understate the full team budget.",
      "The financial panel is small and unbalanced: statutory accounts exist mainly for UK-registered entities, and Ferrari does not file comparable accounts.",
      "Accounts belong to legal entities, not teams. An entity may include engine work or other business, or leave out costs held elsewhere in a group.",
      "Accounting periods, currencies and accounting standards differ across teams and years.",
      "Reverse causality: good results bring prize money and sponsors, which raise later spending.",
      "With team and season fixed effects, the resource coefficient relies on small within-team changes and will be imprecise.",
    ],
    reproducibility: [
      "Sporting data: python -m f1moneyball.pipeline all (Jolpica-F1 API, rate-limited and cached).",
      "Financial data: data/manual/financial_observations.csv, validated by python -m f1moneyball.pipeline validate.",
      "Models: src/f1moneyball/econometrics/models.py and efficiency.py; outputs in the model_results and efficiency datasets.",
    ],
    references: [
      { authors: "Rottenberg, S.", year: 1956, title: "The baseball players' labor market", venue: "Journal of Political Economy, 64(3), 242–258" },
      { authors: "Neale, W. C.", year: 1964, title: "The peculiar economics of professional sports", venue: "Quarterly Journal of Economics, 78(1), 1–14" },
      { authors: "Hall, S., Szymanski, S., & Zimbalist, A. S.", year: 2002, title: "Testing causality between team performance and payroll: The cases of Major League Baseball and English soccer", venue: "Journal of Sports Economics, 3(2), 149–168", doi: "10.1177/152700250200300204" },
      { authors: "Szymanski, S.", year: 2003, title: "The economic design of sporting contests", venue: "Journal of Economic Literature, 41(4), 1137–1187" },
      { authors: "Jenkins, M.", year: 2010, title: "Technological discontinuities and competitive advantage: A historical perspective on Formula 1 motor racing 1950–2006", venue: "Journal of Management Studies, 47(5), 884–910", doi: "10.1111/j.1467-6486.2010.00928.x" },
      { authors: "Bell, A., Smith, J., Sabel, C. E., & Jones, K.", year: 2016, title: "Formula for success: Multilevel modelling of Formula One driver and constructor performance, 1950–2014", venue: "Journal of Quantitative Analysis in Sports, 12(2), 99–112", doi: "10.1515/jqas-2015-0050" },
      { authors: "Loník, I., & Kotrba, V.", year: 2024, title: "The key importance of spending on research and development in Formula One", venue: "Managerial and Decision Economics, 45(1), 70–79", doi: "10.1002/mde.3983" },
    ],
    interactive: { to: "/moneyball", label: "Open the F1 Moneyball laboratory" },
    paper: {
      pdf: "papers/Ibnat_Does_Money_Buy_Speed_working_paper.pdf",
      source: "https://github.com/NahianIbnat-2000/F1-moneyball/tree/main/paper",
    },
  },
  {
    slug: "cost-cap-paradox",
    module: "The Cost Cap Paradox",
    title: "The Cost Cap Paradox",
    dek: "Did the introduction of the Formula 1 cost cap change competitive balance?",
    stage: "Published",
    author: AUTHOR,
    draftRevised: "2026-11-19",
    publishedOn: "2026-11-19",
    question: "Did the introduction of the Formula 1 cost cap change competitive balance?",
    whyItMatters: [
      "The cost cap was introduced in 2021 partly to make the championship more competitive and partly to keep teams financially stable. Whether it changed competitive balance is a direct test of a spending rule in a real league.",
    ],
    literature: [
      "Judde, Booth and Brooks (2013) study competitive balance in Formula 1 from 1950 to 2010, including the earlier Resource Restriction Agreement on team spending. They find that regulation change had a significant positive effect on championship uncertainty, but not on race uncertainty or long-term dominance. Mastromarco and Runkel (2009) also study how rule changes affect balance in Formula 1.",
      "Budzinski and Feddersen (2020) separate three dimensions of balance in Formula 1: within a race, within a season and between seasons. This study follows that split. Owen, Ryan and Weatherston (2007) show that the HHI depends on the number of teams, and Utt and Fort (2002) set out pitfalls of the Gini coefficient. Both shape the choice of indicators here.",
      "Earlier work on the cap itself comes from student theses. Foghsgaard and Nymand (2024) study competitive balance from 1998 to 2023 within races, within seasons and between seasons, and find no evidence that the cap increased it. They note that the 2022 technical rules, introduced one season later, make the cap's effect hard to isolate. Jung (2023) also finds no effect of the cap and calls the result preliminary.",
      "This study adds a design that does not only compare before and after: placebo years test whether the 2021 change is unusual, and a dose-response test compares teams the cap restricted more with teams it restricted less, using their audited spending before the cap.",
    ],
    hypotheses: [
      { id: "H1", statement: "Concentration of championship points is lower after 2021 than before.", test: "Normalized HHI, Gini and top-3 share by season, compared across regulatory periods." },
      { id: "H2", statement: "Team order changes more between seasons after 2021.", test: "Rank persistence and mean absolute rank change." },
      { id: "H3", statement: "Teams that had to cut spending most lost ground relative to others.", test: "Dose-response comparison using audited pre-2021 spending. Suggestive only." },
    ],
    datasets: ["competitive_balance", "regulation_event", "cost_cap_models", "cost_cap_event_study", "constructor_season", "financial_observation", "robustness_checks"],
    variables: [
      { name: "hhi_normalized", definition: "HHI of points shares, rescaled so 0 = equal shares and 1 = one team scores everything.", dataset: "competitive_balance" },
      { name: "gini", definition: "Gini coefficient of constructor points.", dataset: "competitive_balance" },
      { name: "top3_share", definition: "Points share of the best three teams.", dataset: "competitive_balance" },
      { name: "rank_persistence", definition: "Spearman correlation of team rank with the previous season.", dataset: "competitive_balance" },
    ],
    strategy: [
      "Descriptive comparison of balance indicators across regulatory periods.",
      "Interrupted time series: y_t = a + b·trend + c·post2021 + d·post2021·(t − 2021), Newey-West standard errors. Specification B adds a 2022 technical-reset dummy, which leaves the 2021 change identified from one season.",
      "Placebo break years inside the pre-cap period: how often does a fake break produce a change as large as 2021?",
      "Dose-response comparison: points share on exposure × post with team and season effects, where exposure is the standardised log of pre-cap (2018–2020) resources; event study by season with 2020 as reference to check pre-trends. Reported as suggestive.",
    ],
    results: [
      { kind: "observed", text: "Average balance before (2010 to 2020) and under the cap (2021 to 2025): normalized HHI of points 0.127 and 0.115; Gini 0.574 and 0.532; top-three share 0.723 and 0.706; leader's points share 0.321 and 0.303. Every measure points slightly towards a closer field, and every change is small." },
      { kind: "observed", text: "Team order moved a little more under the cap: the rank correlation with the previous season averaged 0.842 before and 0.787 after, and the average change in a team's position rose from 1.16 to 1.52 places." },
      { kind: "model_estimate", text: "Interrupted time series for normalized HHI: level change at 2021 of -0.008 (95% CI -0.027 to 0.011, p = 0.39). In 4 of the 6 placebo break years (2013 to 2018) the model finds a change at least as large, so 2021 does not stand out." },
      { kind: "model_estimate", text: "The leader's points share drops by 0.056 at 2021 (p = 0.008), but placebo breaks in 2017 and 2018 give drops of similar size (0.061 and 0.058). Gini and top-three share show no clear change (p = 0.15 and 0.74)." },
      { kind: "model_estimate", text: "Rank persistence: the time-series model gives a level increase of 0.088 at 2021 (p = 0.02), the opposite sign to the simple averages above. The model result depends on the pre-cap trend and should not be read on its own." },
      { kind: "model_estimate", text: "Dose-response: teams with one standard deviation more pre-cap turnover (2018 to 2020 average) changed their points share by 0.009 after 2021 relative to others (95% CI -0.072 to 0.089, p = 0.83). In the event study, only 2019 differs from the 2020 reference before the cap (0.023, 95% CI 0.001 to 0.046)." },
    ],
    resultsBasedOn: { date: "2026-11-19", versions: { competitive_balance: "8bbb3744d479", cost_cap_models: "ce14dea3c390", cost_cap_event_study: "77a11924a0dc" } },
    robustnessResults: [
      { kind: "model_estimate", text: "Without 2020 (COVID calendar, an unusually close season), the drops at 2021 become larger and pass the usual 5% test, but the same test also passes in 14 of the 29 placebo break years, so these p-values overstate the evidence: normalized HHI -0.022 (p = 0.05), top-three share -0.066 (p = 0.03), leader's points share -0.066 (p = 0.02). With 2020 kept they are -0.008, -0.012 and -0.056. Rank persistence rises by 0.124 (p < 0.001)." },
      { kind: "model_estimate", text: "Dose-response: close to zero in every version. Exposure from turnover 0.009 (wild cluster bootstrap p = 0.85), from staff costs 0.004 (p = 0.94). Without 2020 and 2021: 0.005 (p = 0.93) and -0.001 (p = 0.99)." },
    ],
    robustness: ["Alternative indicators", "Excluding 2020 (COVID-19 calendar)", "Placebo years", "Dose-response with staff costs instead of turnover, and without 2020-2021", "Wild cluster bootstrap p-values for the six-team dose-response model"],
    interpretation: [
      "In its first five seasons there is no evidence that the cost cap changed competitive balance. The changes after 2021 point towards a slightly closer field, but they are about the size of normal swings from year to year, as the placebo years show. This is not evidence that the cap had no effect: with 16 seasons, the design can only detect a change larger than about one to one and a half times the usual year-to-year spread of each measure, and it cannot separate the 2021 cap from the 2022 technical rules.",
      "H1 (lower concentration) is not supported beyond a small descriptive drop. H2 (more movement in team order) gets mixed evidence: the averages say yes, the time-series model says no. H3 (big spenders lose ground) is not supported: the dose-response estimate is close to zero.",
      "One check points the other way: leaving out 2020 makes the post-2021 drops in concentration pass conventional tests. That rests on a single unusual season and the placebo comparison was not repeated for it, so it does not change the conclusion, but it agrees with the averages that the field became slightly closer.",
      "This does not show that the cap had no effect. With five capped seasons, no uncapped teams to compare against and the 2022 technical reset at the same time, only a large effect could have been detected.",
    ],
    limitations: [
      "The dose-response comparison uses turnover for the six teams with UK accounts only.",
      "The 2021 cost cap and the 2022 technical regulations overlap in time. A simple before-and-after comparison cannot isolate the effect of the cap.",
      "All teams were subject to the cap, so there is no untreated control group.",
      "Only five capped seasons with comparable rules (2021 to 2025), so tests have low power.",
      "COVID-19 changed calendars, revenue and car development rules in 2020 and 2021.",
    ],
    reproducibility: ["python -m f1moneyball.pipeline all", "Indicators: src/f1moneyball/feature_engineering/competitive_balance.py"],
    references: [
      { authors: "Utt, J., & Fort, R.", year: 2002, title: "Pitfalls to measuring competitive balance with Gini coefficients", venue: "Journal of Sports Economics, 3(4), 367–373" },
      { authors: "Owen, P. D., Ryan, M., & Weatherston, C. R.", year: 2007, title: "Measuring competitive balance in professional team sports using the Herfindahl-Hirschman index", venue: "Review of Industrial Organization, 31(4), 289–302", doi: "10.1007/s11151-008-9157-0" },
      { authors: "Mastromarco, C., & Runkel, M.", year: 2009, title: "Rule changes and competitive balance in Formula One motor racing", venue: "Applied Economics, 41(23), 3003–3014" },
      { authors: "Judde, C., Booth, R., & Brooks, R.", year: 2013, title: "Second place is first of the losers: An analysis of competitive balance in Formula One", venue: "Journal of Sports Economics, 14(4), 411–439", doi: "10.1177/1527002513496009" },
      { authors: "Budzinski, O., & Feddersen, A.", year: 2020, title: "Measuring competitive balance in Formula One racing", venue: "In P. Rodríguez, S. Késenne & B. R. Humphreys (Eds.), Outcome Uncertainty in Sporting Events (pp. 5–26). Edward Elgar" },
      { authors: "Foghsgaard, J. G., & Nymand, L. H.", year: 2024, title: "The impact of financial regulations on competitive balance: In the case of Formula One", venue: "Master's thesis, Copenhagen Business School", url: "https://research.cbs.dk/en/studentProjects/the-impact-of-financial-regulations-on-competitive-balance-in-the/" },
      { authors: "Jung, D.", year: 2023, title: "What it takes to be the best: The competitive balance in Formula 1 racing", venue: "Senior project, Bard College", url: "https://digitalcommons.bard.edu/senproj_s2023/248" },
    ],
    interactive: { to: "/cost-cap", label: "Open the Cost Cap explorer" },
  },
  {
    slug: "grand-prix-economy",
    module: "The Grand Prix Economy",
    title: "Who Gains When Formula 1 Comes to Town?",
    dek: "Does hosting a Formula 1 Grand Prix generate net additional economic benefits for the host economy?",
    stage: "Published",
    author: AUTHOR,
    draftRevised: "2026-11-19",
    publishedOn: "2026-11-19",
    question: "Does hosting a Formula 1 Grand Prix generate net additional economic benefits for the host economy?",
    whyItMatters: [
      "Governments often pay hosting fees and public costs to bring a Grand Prix to their city, and justify this with headline economic impact figures. Those figures usually count gross spending, not the extra activity the race actually causes.",
    ],
    literature: [
      "Coates and Humphreys (2008) review the evidence on public subsidies for sports facilities and mega-events and find that economists broadly doubt that the benefits justify the subsidies. Baade and Matheson (2004) show for the football World Cup that promoters' forecasts tend to overstate the impact.",
      "Henderson, Foo, Lim and Yip (2010) study the Singapore Grand Prix as a tourism event. Abadie, Diamond and Hainmueller (2010) develop the synthetic control method, which builds a comparison region from similar places that did not host the event.",
      "Ramasamy and Yeung (2020) study F1 hosts across countries and find that hosting a Grand Prix raises tourist arrivals by about 6% on average, with street races drawing more at the margin. Using monthly data from 1985 to 2018, Ramasamy, Wu and Yeung (2022) find that the effect differs by country: hosting F1 is most effective for Canada but has no significant impact in Australia and the United Kingdom.",
      "This study works at a finer level. It looks at the host region rather than the whole country, compares it with other regions of the same country (Styria against the rest of Austria), and uses only hosts where the race started or came back during the data, so there is a clear before and after.",
    ],
    hypotheses: [
      { id: "H1", statement: "Visitor arrivals in the race month rise above what comparable regions would predict.", test: "Event study and synthetic control on monthly arrivals." },
      { id: "H2", statement: "Part of the race-month rise is offset by fewer visitors in nearby months (displacement).", test: "Pre- and post-race month effects." },
    ],
    datasets: ["gp_tourism_monthly", "gp_race_events", "gp_event_study", "gp_scm_path", "gp_scm_inference", "robustness_checks"],
    variables: [
      { name: "arrivals", definition: "Guest arrivals at accommodation establishments per month and federal state, all accommodation types (Statistik Austria).", dataset: "gp_tourism_monthly" },
      { name: "overnight stays", definition: "Nights spent at accommodation establishments per month and federal state, all accommodation types (Statistik Austria).", dataset: "gp_tourism_monthly" },
    ],
    strategy: [
      "Separate gross activity, direct spending, indirect effects, displacement, leakage and net additional benefit.",
      "Event study for each host separately: log monthly series on month-of-year effects, a trend and dummies for two months before to two months after each race month, HAC standard errors.",
      "Synthetic control for the race's entry to the calendar: non-negative donor weights summing to one, fitted on pre-entry months; inference by placebo-in-space (rank of the post/pre RMSPE ratio). If pre-entry fit is poor (RMSPE above 0.10 log points), the gap is not read as an effect.",
    ],
    results: [
      { kind: "observed", text: "First host: Styria, home of the Austrian Grand Prix at the Red Bull Ring since F1 returned in June 2014. Data: monthly arrivals and overnight stays for all nine Austrian federal states, 2008 to 2025, from Statistik Austria. The analysis stops in December 2019 because COVID-19 closures from March 2020 moved tourism far more than any race, so six race years (2014 to 2019) are used." },
      { kind: "model_estimate", text: "Event study: in race months, arrivals in Styria were 13.3% higher than in the same calendar month of other years after a linear trend (95% CI 8.7% to 18.0%). Overnight stays were 10.0% higher (95% CI 5.7% to 14.5%)." },
      { kind: "model_estimate", text: "The two months after the race were also higher (arrivals +7.6% and +6.5%), while the two months before were not (-0.9% and +2.0%, both within their confidence intervals of zero)." },
      { kind: "model_estimate", text: "Synthetic control: a weighted mix of Lower Austria (0.32), Salzburg (0.29), Upper Austria (0.20), Vorarlberg (0.10), Tyrol (0.04) and Vienna (0.04) tracked Styria's arrivals closely before June 2014 (pre-entry RMSPE 0.069 log points, under the 0.10 rule). After 2014, Styria was on average only 0.6% above its synthetic version. Its post/pre RMSPE ratio (0.91) is smaller than that of 7 of the 8 placebo states (p = 0.89). For overnight stays the gap is +2.1% (p = 0.44)." },
      { kind: "observed", text: "Second host: Singapore, a night race on the Marina Bay street circuit every September from 2008 (none in 2020 and 2021). Data: total international visitor arrivals per month from the Singapore Tourism Board, January 2005 to December 2019 in the analysis, 12 race years. Singapore has no comparison regions in this dataset, so only the event study is run." },
      { kind: "model_estimate", text: "Singapore event study: arrivals in race months were 3.4% lower than in the same calendar month of other years after a linear trend (95% CI -8.3% to +1.7%), so there is no detectable race-month rise. The two months after the race were lower still (-9.8% and -9.1%), but with only three years before the first race (2005 to 2007) to define a normal September to November, and the 2008 financial crisis starting weeks after the first race, these figures say more about changing seasonal patterns than about the race." },
    ],
    resultsBasedOn: { date: "2026-11-19", versions: { gp_tourism_monthly: "eb1f7485c55c", gp_event_study: "90fe59f0044d", gp_scm_inference: "7240d4cdbbf4" } },
    robustnessResults: [
      { kind: "model_estimate", text: "Same race months, states without a race: several also rise in Styria's race months. Arrivals: Tyrol +13.8%, Salzburg +12.2%, Vorarlberg +8.8%, Carinthia +8.3%; Vienna, Lower Austria, Upper Austria and Burgenland +2% to +5%. Styria's +13.3% is not unusual. Much of the race-month rise reflects growth in early-summer tourism across Austria in 2014-2019." },
      { kind: "model_estimate", text: "Styria relative to the rest of Austria: in race months, Styria's arrivals rose 4.6% more than the rest of the country (95% CI 1.6% to 7.7%), and overnight stays 4.1% more (1.3% to 7.0%). This is the closer estimate of a race-specific bump, about a third of the raw figure." },
      { kind: "model_estimate", text: "Synthetic control using only placebo states that fit about as well as Styria before 2014 (within twice its pre-entry error: Lower Austria, Salzburg, Upper Austria): p = 0.75 for arrivals and for overnight stays. With four units the smallest possible p-value is 0.25, so this test cannot detect an effect either way." },
    ],
    robustness: ["Same race months in states without a race (placebo states)", "Host relative to the rest of the country", "Synthetic control p-value with good-fit placebos only", "Excluding COVID-19 years (main analysis ends December 2019)"],
    interpretation: [
      "Race months in Styria are busier than usual, but much of that rise also appears in Austrian states without a race. Relative to the rest of the country, the race-month bump is about 4 to 5%. Over the whole year, Styria did not gain visitors relative to a comparable mix of Austrian states after the race returned. H1 holds only in this narrow, month-level sense.",
      "H2 (displacement) is not supported in the expected form: the months before the race show no drop. The months after the race are also higher, which looks more like a general rise in Styria's summer tourism than an effect of one race weekend. MotoGP has raced at the same circuit every August since 2016, which adds to the summer months.",
      "Singapore shows no rise in visitor arrivals in race months. A race weekend adds little to a month with well over a million visitors, and the design is weak, so this is a lack of evidence rather than evidence of no effect.",
      "These figures count visitors, not spending, hosting fees or public costs, so they cannot say whether hosting is a good deal for the region.",
    ],
    limitations: [
      "Two hosts so far. Singapore supports only the event study, since there are no clean comparison countries, and its baseline for September to November rests on only three years before the first race.",
      "In Styria the two months after the race are also higher than usual (about 7% and 6.5%), which a three-day event is unlikely to cause on its own; part of the race-month rise may reflect summer tourism growing after 2014. Neighbouring states may also gain visitors from the race, which would make the comparison states look more like Styria and push the estimates towards zero. With nine Austrian states, the synthetic-control p-value can never fall below 1/9 = 0.11.",
      "Several placebo states fit poorly before 2014 (Burgenland, Carinthia, Tyrol, Vienna, Vorarlberg). The RMSPE ratio used for the p-value adjusts for this in part.",
      "A rise in visitor numbers during a race weekend does not show that the race caused it.",
      "Hosting fees and subsidies are often not disclosed and will be shown only where officially published.",
      "Each host economy is a separate setting; results do not transfer between them.",
    ],
    reproducibility: [
      "Austria inputs: python -m f1moneyball.ingestion.statistik_austria (reads the Statistik Austria open data files in data/source_documents/statistik_austria).",
      "Singapore inputs: python -m f1moneyball.ingestion.singapore_stb (reads the Singapore Tourism Board files in data/source_documents/singapore_stb).",
      "Models: src/f1moneyball/econometrics/gp_economy.py, run by python -m f1moneyball.pipeline publish.",
    ],
    references: [
      { authors: "Baade, R. A., & Matheson, V. A.", year: 2004, title: "The quest for the cup: Assessing the economic impact of the World Cup", venue: "Regional Studies, 38(4), 343–354" },
      { authors: "Coates, D., & Humphreys, B. R.", year: 2008, title: "Do economists reach a conclusion on subsidies for sports franchises, stadiums, and mega-events?", venue: "Econ Journal Watch, 5(3), 294–315" },
      { authors: "Abadie, A., Diamond, A., & Hainmueller, J.", year: 2010, title: "Synthetic control methods for comparative case studies: Estimating the effect of California's tobacco control program", venue: "Journal of the American Statistical Association, 105(490), 493–505" },
      { authors: "Henderson, J. C., Foo, K., Lim, H., & Yip, S.", year: 2010, title: "Sports events and tourism: The Singapore Formula One Grand Prix", venue: "International Journal of Event and Festival Management, 1(1), 60–73", doi: "10.1108/17852951011029306" },
      { authors: "Ramasamy, B., & Yeung, M. C. H.", year: 2020, title: "Does Formula-1 Grand Prix attract tourists?", venue: "Tourism Analysis, 25, 473–479", doi: "10.3727/108354220X16020580167829" },
      { authors: "Ramasamy, B., Wu, H., & Yeung, M.", year: 2022, title: "Hosting annual international sporting events and tourism: Formula 1, golf or tennis?", venue: "Tourism Economics, 28(8), 2082–2098", doi: "10.1177/13548166211029053" },
    ],
    interactive: { to: "/grand-prix-economy", label: "Open the Grand Prix Economy page" },
  },
];

export const articleBySlug = (slug: string) => ARTICLES.find((a) => a.slug === slug);
/** "Study 01" etc., from the order of ARTICLES. Web studies are called studies; only the PDF is a paper. */
export const studyNo = (slug: string) => `Study ${String(ARTICLES.findIndex((a) => a.slug === slug) + 1).padStart(2, "0")}`;
/** Display wording for `stage`. "Published" is kept as the stored value but shown as "Complete":
 *  readers took "published" to mean a journal or an official data release. */
export const stageLabel = (s: Article["stage"] | undefined) => (s === "Published" ? "Complete" : s ?? "");

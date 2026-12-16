import { createRoot } from "react-dom/client";
import { useState, type FormEvent } from "react";
import {
  load,
  save,
  seed,
  reset,
  stages,
  ips,
  risks,
  log,
  move,
  score,
  budget,
  csv,
  day,
  idea,
  evaluate,
  now,
  criterion,
  register,
  type Store,
} from "./model";
import { benchmark, search, documentText } from "./similarity";
import Overview from "./Overview";
import "./style.css";
import "./release.css";
import "./editorial.css";
const logo =
  '<svg width="34" height="34" viewBox="0 0 36 36">' +
  Array.from(
    { length: 10 },
    (_, i) =>
      '<path d="M18 1V13" stroke="#FFE14A" stroke-width="4" transform="rotate(' +
      36 * i +
      ' 18 18)"/>',
  ).join("") +
  "</svg>";
const tabs = [
  "Map",
  "Table",
  "Teams",
  "Budget",
  "Impact",
  "Benchmark",
  "Action log",
  "Reset",
];
function Grid({ rows }: { rows: object[] }) {
  if (!rows.length) return <p>No entries yet.</p>;
  const keys = Object.keys(rows[0]);
  return (
    <>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {keys.map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, j) => (
              <tr key={j}>
                {Object.values(r).map((v, k) => (
                  <td className={typeof v === "number" ? "numeric" : undefined} key={k}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <a
        download="spark.csv"
        href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv(rows))}
      >
        Export CSV ↓
      </a>
    </>
  );
}
function App({ initial }: { initial: Store }) {
  const [s, set] = useState(initial),
    [tab, go] = useState("Map"),
    [id, select] = useState(1),
    [q, filter] = useState(""),
    [error, warn] = useState("");
  const c = s.challenges[0],
    i = c.ideas.find((x) => x.id === id)!,
    b = budget(c.budgetItems);
  function show(t: string) {
    warn("");
    go(t);
    window.scrollTo(0, 0);
  }
  function open(n: number) {
    select(n);
    show("Review");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget),
      v = (k: string) => String(data.get(k) ?? "").trim();
    let copy = structuredClone(s);
    const d = copy.challenges[0],
      a = d.ideas.find((x) => x.id === id)!,
      actor = v("Alias"),
      reason = v("Reason");
    try {
      switch (tab) {
        case "Review": {
          const target = +v("Stage");
          if (target !== a.stage) move(d, a, target, actor, reason);
          a.owner = v("Owner");
          a.ip = v("IP status");
          a.due = v("Next deadline");
          a.reviewer = v("IP reviewer");
          if (data.has("resolve"))
            a.resolved.push(
              ...risks(d, a).filter((x) => x.startsWith("Judges")),
            );
          log(
            d,
            id,
            "Review",
            [a.owner, a.ip, a.reviewer, a.due].join(" · "),
            actor,
            reason,
          );
          break;
        }
        case "Score":
          evaluate(
            d,
            a,
            {
              judge: v("Judge"),
              impact: +v("impact"),
              feasibility: +v("feasibility"),
              novelty: +v("novelty"),
              feedback: v("Feedback"),
              recommendation: v("Recommendation"),
              at: now(),
            },
            data.has("revision"),
          );
          break;
        case "New idea": {
          const n = Object.assign(idea(d.ideas.length + 1), {
            title: v("Title"),
            solution: v("Solution"),
            problem: v("Problem"),
            owner: v("Owner"),
            team: v("Team"),
            due: day(7),
          });
          if (!n.title || !n.solution || !n.problem)
            throw Error("Complete the proposal.");
          d.ideas.push(n);
          log(d, n.id, "Submitted", n.team, n.owner, "New idea");
          filter("");
          break;
        }
        case "Teams":
          register(d, {
            name: v("Team name"),
            people: v("Aliases")
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
            registered: day(),
            skills: v("Skills"),
            department: v("Department"),
          });
          break;
        case "Budget":
          d.budgetItems.push({
            id: +v("Idea"),
            planned: +v("Planned"),
            actual: +v("Actual"),
            category: v("Category"),
            hours: +v("Hours"),
            owner: actor,
            date: day(),
            notes: reason,
          });
          budget(d.budgetItems);
          log(d, +v("Idea"), "Expense", v("Actual"), actor, reason);
          break;
        case "Checkpoint": {
          const p = a.checks.find((p) => p.interval === +v("Days"))!;
          Object.assign(p, {
            completed: day(),
            owner: actor,
            outcome: v("Outcome"),
            impact: v("Impact"),
            next: v("Next step"),
            decision: v("Decision"),
            reason,
          });
          log(
            d,
            id,
            "Impact review",
            p.interval + " days · " + p.decision,
            actor,
            reason,
          );
          break;
        }
        case "Reset":
          copy = reset(copy, v("Confirmation"));
          select(1);
          filter("");
          break;
      }
      await save(copy);
      set(copy);
      show(
        tab === "New idea"
          ? "Table"
          : tab === "Checkpoint"
            ? "Impact"
            : tab === "Score"
              ? "Review"
              : ["Teams", "Budget"].includes(tab)
                ? tab
                : "Map",
      );
      e.target instanceof HTMLFormElement && e.target.reset();
    } catch (err) {
      warn(String(err));
    }
  }
  const field = (
    name: string,
    value: string | number = "",
    type = "text",
    required = true,
  ) => (
    <label key={name}>
      {name}
      <input
        name={name}
        defaultValue={value}
        type={type}
        required={required}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? 0.01 : undefined}
      />
    </label>
  );
  const options = (name: string, list: string[], value = list[0]) => (
    <label key={name}>
      {name}
      <select name={name} defaultValue={value}>
        {list.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>
    </label>
  );
  const audit = (
    <>
      {field("Alias")}
      {field("Reason")}
    </>
  );
  const submitButton = (
    <>
      <p role="alert">{error}</p>
      <button className="save">Save changes</button>
    </>
  );
  const results =
    tab === "Benchmark" ? benchmark(seed().challenges[0].ideas) : null;
  return (
    <>
      <div className="blue">
        <header>
          <div className="wrap bar">
            <strong>
              <span dangerouslySetInnerHTML={{ __html: logo }} />
              Spark to Patent
            </strong>
            <span className="challenge">{c.name}</span>
            <span className="demo">Synthetic demo data</span>
          </div>
        </header>
        <nav className="wrap">
          {tabs.map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => show(t)}>
              {t}
            </button>
          ))}
          <button onClick={() => show("New idea")}>+ New idea</button>
        </nav>
      </div>
      {tab === "Map" ? (
        <Overview c={c} open={open} history={() => show("Action log")} />
      ) : (
        <main className="wrap main" key={tab + id}>
          <h2>{tab === "Table" ? "All ideas" : tab}</h2>
          {tab === "Table" && (
            <>
              <input
                placeholder="Search by idea, owner or team"
                value={q}
                onChange={(e) => filter(e.target.value)}
              />
              {c.ideas
                .filter((x) =>
                  (x.title + x.owner + x.team)
                    .toLowerCase()
                    .includes(q.toLowerCase()),
                )
                .map((x) => (
                  <button
                    key={x.id}
                    className="act"
                    style={{
                      width: "100%",
                      justifyContent: "space-between",
                      textAlign: "left",
                    }}
                    onClick={() => open(x.id)}
                  >
                    <span>
                      {x.title}
                      <small>
                        {x.team} · {x.owner || "Unassigned"}
                      </small>
                    </span>
                    {x.closed ? "Closed" : stages[x.stage]} →
                  </button>
                ))}
            </>
          )}
          {tab === "Action log" && <Grid rows={c.logs} />}
          {results && (
            <>
              <p>
                TF-IDF cosine similarity across 30 synthetic proposals with 15
                labeled duplicate pairs. Development F1 selected a threshold of{" "}
                {results.best}. Held-out results cover 12 separate proposals.
              </p>
              <Grid
                rows={results.rows.map(({ pairs, ms, ...row }) =>
                  Object.fromEntries(
                    Object.entries(row).map(([k, v]) => [
                      k,
                      typeof v === "number" ? +v.toFixed(3) : v,
                    ]),
                  ),
                )}
              />
            </>
          )}
          <form onSubmit={submit}>
            {tab === "Teams" && (
              <>
                <Grid
                  rows={c.teams.map((t) => ({
                    ...t,
                    people: t.people.join(", "),
                  }))}
                />
                <h3>Register a team</h3>
                {field("Team name")}
                <p>Enter up to three aliases separated by commas.</p>
                {field("Aliases")}
                {field("Department")}
                {field("Skills")}
                {submitButton}
              </>
            )}
            {tab === "New idea" && (
              <>
                {field("Title")}
                {field("Problem")}
                {field("Solution")}
                {field("Owner")}
                {options(
                  "Team",
                  c.teams.map((t) => t.name),
                )}
                {submitButton}
              </>
            )}
            {tab === "Review" && (
              <>
                <h3>{i.title}</h3>
                <p>
                  {i.problem}. {i.solution}.
                </p>
                <p>{risks(c, i).join(" · ")}</p>
                {i.closed ? (
                  <p>Closed</p>
                ) : (
                  <>
                    {field("Owner", i.owner)}
                    <label>
                      Stage
                      <select name="Stage" defaultValue={i.stage}>
                        {[...stages, "Closed"].map((s, k) => (
                          <option key={s} value={k === 6 ? -1 : k}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </label>
                    {field("Next deadline", i.due || day(7), "date")}
                    {options("IP status", ips, i.ip)}
                    {field("IP reviewer", i.reviewer, "text", false)}
                    {risks(c, i).some((x) => x.startsWith("Judges")) && (
                      <label>
                        <input type="checkbox" name="resolve" /> Mark scoring
                        disagreement reviewed
                      </label>
                    )}
                    {audit}
                    {submitButton}
                  </>
                )}
                <h3>
                  Simulated judging · {score(i)?.toFixed(2) ?? "Pending"} / 10
                </h3>
                {!i.closed && (
                  <button
                    type="button"
                    className="do"
                    onClick={() => show("Score")}
                  >
                    Enter scores
                  </button>
                )}
                {score(i) != null && <Grid rows={i.scores} />}
                <h3>Similar proposals</h3>
                <Grid
                  rows={search(documentText(i), c.ideas, id).map((x) => ({
                    ...x,
                    score: x.score.toFixed(3),
                  }))}
                />
                <p>
                  <a
                    href={
                      "https://patents.google.com/?q=" +
                      encodeURIComponent(i.title)
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    Search Google Patents for this title ↗
                  </a>
                </p>
              </>
            )}
            {tab === "Score" && (
              <>
                <h3>{i.title}</h3>
                {options("Judge", c.judges)}
                {criterion.map((k) =>
                  options(
                    k,
                    Array.from({ length: 10 }, (_, n) => String(n + 1)),
                  ),
                )}
                {field("Feedback")}
                {options("Recommendation", ["Hold", "Advance", "Close"])}
                <label>
                  <input type="checkbox" name="revision" /> Replace my previous
                  evaluation
                </label>
                {submitButton}
              </>
            )}
            {tab === "Budget" && (
              <>
                <p>
                  Planned ${b.planned} · Spent ${b.actual} · Remaining $
                  {b.remaining} · {b.hours} hours
                </p>
                <Grid rows={c.budgetItems} />
                <h3>Add expense</h3>
                <label>
                  Idea
                  <select name="Idea">
                    {c.ideas.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.title}
                      </option>
                    ))}
                  </select>
                </label>
                {field("Category")}
                {["Planned", "Actual", "Hours"].map((k) =>
                  field(k, "", "number"),
                )}
                {audit}
                {submitButton}
              </>
            )}
            {tab === "Impact" &&
              c.ideas
                .filter((x) => x.checks.length)
                .map((x) => (
                  <div key={x.id}>
                    <h3>{x.title}</h3>
                    {!x.closed && (
                      <button
                        type="button"
                        className="do"
                        onClick={() => {
                          select(x.id);
                          show("Checkpoint");
                        }}
                      >
                        Record outcome
                      </button>
                    )}
                    <Grid rows={x.checks} />
                  </div>
                ))}
            {tab === "Checkpoint" && (
              <>
                <h3>{i.title}</h3>
                {options("Days", ["30", "60", "90"])}
                {field("Outcome")}
                {field("Impact")}
                {field("Next step")}
                {options("Decision", ["Continue", "Pivot", "Stop"])}
                {audit}
                {submitButton}
              </>
            )}
            {tab === "Reset" && (
              <>
                <p>
                  Type RESET DEMO to replace local changes with the original
                  sample data.
                </p>
                {field("Confirmation")}
                {submitButton}
              </>
            )}
          </form>
        </main>
      )}
      <footer className="wrap">
        Demo only · Changes stay in this browser. Use fictional data.
      </footer>
    </>
  );
}
const root = createRoot(document.getElementById("spark")!);
load()
  .then((initial) => root.render(<App initial={initial} />))
  .catch(() =>
    root.render(
      <p>Enable browser storage and reload this page to start the demo.</p>,
    ),
  );

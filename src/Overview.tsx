import { useState, useEffect } from "react";
import { stages, counts as totals, risks, ips, type Challenge } from "./model";
export default function Overview({
  c,
  open,
  history,
}: {
  c: Challenge;
  open: (id: number) => void;
  history: () => void;
}) {
  const media = matchMedia("(max-width:700px)");
  const [m, size] = useState(media.matches),
    [selected, pick] = useState(0);
  useEffect(() => {
    const resize = () => size(media.matches);
    media.addEventListener("change", resize);
    return () => media.removeEventListener("change", resize);
  }, []);
  const ideas = c.ideas,
    blocks = ideas.filter((i) => risks(c, i).length),
    counts = totals(ideas),
    ip = ideas.filter((i) => i.ip !== ips[0]).length;
  const W = 520,
    H = 252;
  const pts = [
    [54, 54],
    [238, 54],
    [420, 54],
    [420, 202],
    [238, 202],
    [54, 202],
  ];
  const positions = [
    [146, 54],
    [330, 54],
    [330, 128],
    [146, 202],
  ];
  const route = (
    <svg
      viewBox="0 0 520 252"
      width="100%"
      role="img"
      aria-label={
        stages.map((s, k) => s + " " + counts[k]).join(", ") +
        ", IP review " +
        ip
      }
    >
      <g
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M54 54H434L490 110V146L434 202H54" opacity=".85" />
        <path d="M54 54H238" stroke="#FFE14A" strokeWidth="4" />
        <path d="M420 54V88L380 128H231" strokeDasharray="2 8" />
        <path d="M482 124L490 132L498 124 M300 195L293 202L300 209 M205 47L212 54L205 61" />
      </g>
      {pts.map(([x, y], k) => (
        <g key={k}>
          <circle
            cx={x}
            cy={y}
            r="10"
            fill="#1F35C4"
            stroke="white"
            strokeWidth="3"
          />
          <circle cx={x} cy={y} r="5" fill={k < 2 ? "#FFE14A" : "white"} />
          <text x={x} y={y + (k < 3 ? -26 : 36)}>
            {stages[k]}
          </text>
        </g>
      ))}
      <circle cx="231" cy="128" r="6" fill="white" />
      <text textAnchor="end" x="212" y="133">
        {ip} IP review
      </text>
    </svg>
  );
  return (
    <>
      <div className="blue">
        <div className="wrap poster">
          <div className="composition">
            <div className="intro">
              <div className="eyebrow">{c.name}</div>
              <h1>
                Where is
                <br /> every idea<span>?</span>
              </h1>
              <p>Follow each idea from the first spark to adoption.</p>
            </div>
            <div className={m ? "diagram compact" : "diagram"}>
              {route}
              {blocks.slice(0, 4).map((b, k) => {
                const [x, y] = positions[k];
                return (
                  <button
                    key={b.id}
                    className={"pin " + (selected === b.id ? "chosen" : "")}
                    style={{
                      left: (x / W) * 100 + "%",
                      top: (y / H) * 100 + "%",
                    }}
                    aria-label={b.title}
                    onClick={() => {
                      pick(b.id);
                      document
                        .getElementById("row" + b.id)
                        ?.scrollIntoView({ block: "nearest" });
                    }}
                  >
                    {k + 1}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="rail">
            {stages.map((name, k) => (
              <div key={name}>
                <span className="count">{counts[k]}</span>
                {name}
              </div>
            ))}
          </div>
          <div className="legend">
            <span>Ideas reaching each stage</span>
            <span>
              <i />
              Priority actions
            </span>
            <span>
              <b />
              IP review at any stage
            </span>
          </div>
        </div>
      </div>
      <section className="wrap actions">
        <div className="title">
          <h2>
            Needs action <em>{blocks.length}</em>
          </h2>
          <button id="history" onClick={history}>
            Action log →
          </button>
        </div>
        {blocks.map((b, k) => (
          <div
            key={b.id}
            id={"row" + b.id}
            className={"act " + (selected === b.id ? "chosen" : "")}
          >
            <button className="select" onClick={() => pick(b.id)}>
              <span className="num">{k + 1}</span>
              <span>
                <strong>{b.title}</strong>
                <small>
                  {stages[b.stage]} · {b.owner || "Unassigned"}
                </small>
              </span>
              <span className="issue">{risks(c, b)[0]}</span>
            </button>
            <button className="do" onClick={() => open(b.id)}>
              {!b.owner
                ? "Assign owner"
                : b.ip === ips[1]
                  ? "Review IP"
                  : b.id === 7
                    ? "Review scores"
                    : "Review idea"}{" "}
              →
            </button>
          </div>
        ))}
        {!blocks.length && <p>No open actions</p>}
      </section>
    </>
  );
}

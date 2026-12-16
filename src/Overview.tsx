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
  const W = m ? 320 : 1200,
    H = m ? 512 : 282;
  const pts = m
    ? stages.map((_, i) => [28, 32 + 88 * i])
    : [
        [64, 185],
        [278, 185],
        [492, 106],
        [706, 106],
        [920, 185],
        [1134, 185],
      ];
  const paths = m
    ? pts.slice(1).map(([x, y]) => "M28 " + (y - 88) + "v88")
    : [
        "M64 185H278",
        "M278 185H333 Q346 185 356 175 L415 116 Q425 106 438 106 H492",
        "M492 106H706",
        "M706 106H758 Q771 106 781 116 L840 175 Q850 185 863 185 H920",
        "M920 185H1134",
      ];
  const line = paths
    .map(
      (p, i) =>
        '<path d="' +
        p +
        '" stroke="white" stroke-width="' +
        (2 + counts[i] * (m ? 0.42 : 0.62)) +
        '"/>',
    )
    .join("");
  const branch = m
    ? "M28 208V226Q28 252 54 252H211"
    : "M492 106 V136 Q492 148 502 158 L565 221 Q575 231 590 231 H660";
  const node = (x: number, y: number, r: number) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="white"/><circle cx="${x}" cy="${y}" r="${r * 0.58}" fill="#1F35C4"/>`;
  const station = pts
    .map(
      ([x, y], k) =>
        node(x, y, m ? 12 : 17) +
        `<text x="${m ? 55 : x}" y="${m ? y + 10 : y - 57}" class="count">${counts[k]}</text><text x="${m ? 110 : x}" y="${m ? y + 6 : y - 30}">${stages[k]}</text>`,
    )
    .join("");
  const positions = m
    ? [
        [28, 76],
        [28, 164],
        [132, 252],
        [28, 428],
      ]
    : [
        [171, 185],
        [385, 146],
        [534, 190],
        [1027, 185],
      ];
  const route = `<div class="route"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${stages.map((s, k) => s + " " + counts[k]).join(", ")}, IP review ${ip}"><g fill="none" stroke-linecap="round">${line}<path d="${branch}" stroke="white" stroke-width="4" stroke-dasharray="1 10"/></g>${station}${m ? node(211, 252, 8) : node(660, 231, 11)}<text text-anchor="start" x="${m ? 226 : 682}" y="${m ? 257 : 238}">${ip} IP review</text></svg></div>`;
  return (
    <>
      <div className="blue">
        <div className="wrap main">
          <h1>Where is every idea?</h1>
          <div style={{ position: "relative" }}>
            <div dangerouslySetInnerHTML={{ __html: route }} />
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

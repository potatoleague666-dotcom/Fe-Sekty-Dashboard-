import { useState } from "react";
import Topbar from "../components/Topbar";
import { Stat, Who } from "../components/ui";
import { topDrivers } from "../data/sampleData";
import { useLanguage } from "../i18n";

const SETS = {
  week: { l: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], v: [40, 60, 50, 68, 62, 83, 74] },
  month: { l: ["Week 1", "Week 2", "Week 3", "Week 4"], v: [310, 355, 402, 380] },
};

function BarChart({ range }) {
  const { l, v } = SETS[range];
  const max = Math.ceil(Math.max(...v) / 25) * 25;
  const bw = 640 / v.length;

  return (
    <svg viewBox="0 0 720 260" style={{ width: "100%", marginTop: 10 }}>
      {[0, 1, 2, 3, 4].map((g) => {
        const y = 230 - g * 50;
        return (
          <g key={g}>
            <line x1="50" x2="700" y1={y} y2={y} stroke="#E6E1D4" />
            <text x="40" y={y + 3} fontSize="10" textAnchor="end" fill="#5B6B63">
              {(max / 4) * g}
            </text>
          </g>
        );
      })}
      {v.map((n, i) => {
        const bh = (n / max) * 200;
        const x = 50 + i * bw + bw * 0.25;
        return (
          <g key={i}>
            <rect x={x} y={230 - bh} width={bw * 0.5} height={bh} rx="3" fill="#124E3A" />
            <text x={x + bw * 0.25} y={222 - bh} fontSize="11" fontWeight="700" textAnchor="middle" fill="#123D2E">
              {n}
            </text>
            <text x={x + bw * 0.25} y="250" fontSize="10" textAnchor="middle" fill="#5B6B63">
              {l[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Reports() {
  const [range, setRange] = useState("week");
  const { t } = useLanguage();

  return (
    <>
      <Topbar placeholder={t("Search…")} />

      <div className="tb">
        <div>
          <h1>{t("Reports")}</h1>
          <div className="sx">{t("Insights about your platform")}</div>
        </div>
        <button className="bt" onClick={() => window.print()}>
          {t("Export PDF")}
        </button>
      </div>

      <div className="gr" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <Stat label={t("Total Rides")} value="486" sub="+15% this month" />
        <Stat label={t("Completion Rate")} value="91%" sub="+2% this month" />
        <Stat label={t("Avg. Rating")} value="4.7" sub="From 1,082 reviews" />
      </div>

      <div className="cd">
        <b>{t("Rides")}</b>
        <span style={{ float: "right" }}>
          <select className="ac" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="week">{t("This Week")}</option>
            <option value="month">{t("This Month")}</option>
          </select>
        </span>
        <BarChart range={range} />
      </div>

      <div className="cd">
        <b>★ {t("Top Drivers")}</b>
        <table>
          <thead>
            <tr>
              <th>{t("Driver")}</th>
              <th>{t("Rides")}</th>
              <th>{t("Rating")}</th>
            </tr>
          </thead>
          <tbody>
            {topDrivers.map((d) => (
              <tr key={d.n}>
                <td>
                  <Who n={d.n} sub={`License #${d.l}`} />
                </td>
                <td>{d.r}</td>
                <td>★ {d.rt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

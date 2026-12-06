import { useEffect, useMemo, useState } from "react";
import Topbar from "../components/Topbar";
import { Stat, Who } from "../components/ui";
import { useLanguage } from "../i18n";
import { api } from "../api/client";

const unwrapList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  return [];
};

function BarChart({ rows }) {
  const values = rows.map((x) => Number(x.rides || 0));
  const labels = rows.map((x) => x.label || "");
  if (!rows.length) return <p className="sm">No ride activity has been recorded for this period yet.</p>;
  const max = Math.max(1, ...values);
  const bw = 640 / rows.length;

  return (
    <svg viewBox="0 0 720 260" style={{ width: "100%", marginTop: 10 }}>
      {[0, 1, 2, 3, 4].map((g) => {
        const y = 230 - g * 50;
        return (
          <g key={g}>
            <line x1="50" x2="700" y1={y} y2={y} stroke="#E6E1D4" />
            <text x="40" y={y + 3} fontSize="10" textAnchor="end" fill="#5B6B63">
              {Math.round((max / 4) * g)}
            </text>
          </g>
        );
      })}
      {values.map((value, i) => {
        const barHeight = (value / max) * 200;
        const x = 50 + i * bw + bw * 0.25;
        return (
          <g key={labels[i] + i}>
            <rect x={x} y={230 - barHeight} width={bw * 0.5} height={barHeight} rx="3" fill="#124E3A" />
            <text x={x + bw * 0.25} y={222 - barHeight} fontSize="11" fontWeight="700" textAnchor="middle" fill="#123D2E">
              {value}
            </text>
            <text x={x + bw * 0.25} y="250" fontSize="10" textAnchor="middle" fill="#5B6B63">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function Reports() {
  const [range, setRange] = useState("month");
  const [report, setReport] = useState(null);
  const [overview, setOverview] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      api.reports.overview(range),
      api.dashboard.ridesOverview(range),
      api.drivers.list(),
    ]).then(([summary, rides, driverRows]) => {
      if (!alive) return;
      setReport(summary?.data ?? summary);
      setOverview(unwrapList(rides));
      setDrivers(unwrapList(driverRows));
      setError("");
    }).catch((e) => {
      if (alive) setError(e?.message || "Could not load reports from the backend.");
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => { alive = false; };
  }, [range]);

  const topDrivers = useMemo(() => [...drivers]
    .sort((a, b) => Number(b.rt || 0) - Number(a.rt || 0))
    .slice(0, 5), [drivers]);

  return (
    <>
      <Topbar placeholder={t("Search…")} />
      <div className="tb">
        <div>
          <h1>{t("Reports")}</h1>
          <div className="sx">{t("Insights about your platform")}</div>
        </div>
        <button className="bt" onClick={() => window.print()}>{t("Export PDF")}</button>
      </div>

      {error && <div className="cd" role="alert" style={{ padding: 12, color: "#a33" }}>{error}</div>}
      {loading && <div className="cd" style={{ padding: 12 }}>Loading report data…</div>}

      <div className="gr" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
        <Stat label={t("Total Rides")} value={report ? String(report.totalRides ?? 0) : "—"} sub={t("Trips in selected period")} />
        <Stat label={t("Completed Rides")} value={report ? String(report.completedRides ?? 0) : "—"} sub={t("Successfully completed")} />
        <Stat label={t("Completion Rate")} value={report ? String(report.completionRate ?? 0) + "%" : "—"} sub={t("Based on booking outcomes")} />
        <Stat label={t("Average Rating")} value={report ? String(report.averageRating ?? 0) : "—"} sub={"From " + (report?.reviewCount ?? 0) + " reviews"} />
      </div>

      <div className="cd">
        <b>{t("Rides")}</b>
        <span style={{ float: "right" }}>
          <select className="ac" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="week">{t("This Week")}</option>
            <option value="month">{t("This Month")}</option>
            <option value="year">{t("This Year")}</option>
          </select>
        </span>
        <BarChart rows={overview} />
      </div>

      <div className="gr" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div className="cd">
          <b>{t("Bookings & Revenue")}</b>
          <div className="sr"><span>{t("Total bookings")}</span><strong>{report?.totalBookings ?? 0}</strong></div>
          <div className="sr"><span>{t("Accepted bookings")}</span><strong>{report?.acceptedBookings ?? 0}</strong></div>
          <div className="sr"><span>{t("Cancelled rides")}</span><strong>{report?.cancelledRides ?? 0}</strong></div>
          <div className="sr"><span>{t("Estimated completed trip revenue")}</span><strong>{Number(report?.estimatedRevenue ?? 0).toLocaleString()}</strong></div>
        </div>
        <div className="cd">
          <b>★ {t("Top Drivers")}</b>
          {topDrivers.length ? (
            <table>
              <thead><tr><th>{t("Driver")}</th><th>{t("Rides")}</th><th>{t("Rating")}</th></tr></thead>
              <tbody>{topDrivers.map((driver) => (
                <tr key={driver.userId}>
                  <td><Who n={driver.n} sub={"License #" + driver.l} /></td>
                  <td>{driver.r}</td>
                  <td>★ {driver.rt}</td>
                </tr>
              ))}</tbody>
            </table>
          ) : <p className="sm">No driver statistics are available yet.</p>}
        </div>
      </div>
    </>
  );
}

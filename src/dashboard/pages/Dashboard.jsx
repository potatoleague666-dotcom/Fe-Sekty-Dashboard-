import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { p } from "../config";
import Topbar from "../components/Topbar";
import { Stat } from "../components/ui";
import { useLanguage } from "../i18n";
import { api } from "../api/client";

const unwrap = (response) => response?.data ?? response ?? null;

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [range, setRange] = useState("week");
  const [summary, setSummary] = useState(null);
  const [overview, setOverview] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([api.dashboard.summary(), api.routes.list(), api.drivers.list(), api.audit.list()])
      .then(([s, r, d, a]) => {
        if (!alive) return;
        setSummary(unwrap(s));
        setRoutes(unwrap(r) || []);
        setDrivers(unwrap(d) || []);
        setActivity(unwrap(a) || []);
      })
      .catch((e) => { if (alive) setError(e?.message || "Could not load dashboard data."); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    api.dashboard.ridesOverview(range)
      .then((response) => { if (alive) setOverview(unwrap(response) || []); })
      .catch((e) => { if (alive) setError(e?.message || "Could not load rides overview."); });
    return () => { alive = false; };
  }, [range]);

  const chart = useMemo(() => {
    const rows = Array.isArray(overview) ? overview : [];
    const values = rows.map((x) => Number(x.rides || 0));
    const labels = rows.map((x) => x.label || (x.date ? new Date(x.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : ""));
    const max = Math.max(1, ...values);
    const step = values.length > 1 ? 360 / (values.length - 1) : 0;
    const points = values.map((value, i) => [40 + i * step, 110 - (value / max) * 85]);
    return { labels, points };
  }, [overview]);

  const go = (path) => ({ "data-href": p(path), onClick: () => navigate(p(path)) });
  const topRoutes = [...routes].sort((a, b) => Number(b.r || 0) - Number(a.r || 0)).slice(0, 3);
  const topDrivers = [...drivers].sort((a, b) => Number(b.rt || 0) - Number(a.rt || 0)).slice(0, 3);
  const recentActivity = activity.slice(0, 3);

  return (
    <>
      <Topbar hideSearch />
      <div><h1>{t("Welcome to FE SEKTY")}</h1><div className="sx">{t("Manage your rides and monitor your platform")}</div></div>
      {error && <div className="cd" role="alert" style={{ padding: 12, color: "#a33" }}>{error}</div>}
      <div className="gr" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
        <Stat label={t("Total Users")} value={summary ? String(summary.totalUsers ?? 0) : "—"} sub="Registered accounts" to={p("/riders")} onClick={() => navigate(p("/riders"))} />
        <Stat label={t("Active Drivers")} value={summary ? String(summary.activeDrivers ?? 0) : "—"} sub="Driver profiles" to={p("/drivers")} onClick={() => navigate(p("/drivers"))} />
        <Stat label={t("Rides (this month)")} value={summary ? String(summary.ridesThisMonth ?? 0) : "—"} sub="Last 30 days" to={p("/rides")} onClick={() => navigate(p("/rides"))} />
        <Stat label={t("Active Routes")} value={summary ? String(summary.activeRoutes ?? 0) : "—"} sub="Enabled routes" to={p("/routes")} onClick={() => navigate(p("/routes"))} />
        <Stat amber label={t("Pending Approvals")} value={summary ? String(summary.pendingApplications ?? 0) : "—"} sub={t("Review now")} to={p("/applications")} onClick={() => navigate(p("/applications"))} />
      </div>
      <div className="gr" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <div className="cd">
          <b>{t("Rides Overview")}</b>
          <span style={{ float: "right" }}>{["week", "month", "year"].map((k) => <span key={k} className={`pl ${range === k ? "on" : ""}`} onClick={() => setRange(k)}>{k[0].toUpperCase() + k.slice(1)}</span>)}</span>
          {chart.points.length ? <svg viewBox="0 0 440 145" style={{ width: "100%", marginTop: 10 }}>
            <text x="2" y="14" fontSize="10" fill="#5B6B63">Rides</text>
            <polyline points={chart.points.map((q) => q.join(",")).join(" ")} fill="none" stroke="#124E3A" strokeWidth="2" />
            {chart.points.map((q, i) => <text key={i} x={q[0]} y="132" fontSize="10" fill="#5B6B63" textAnchor="middle">{chart.labels[i]}</text>)}
          </svg> : <p className="sm">No ride activity has been recorded for this period yet.</p>}
        </div>
        <div className="cd am">
          <b>{t("Needs Attention")}</b>
          <p {...go("/applications")}>{summary?.pendingApplications ?? 0} driver applications awaiting approval</p>
          <p {...go("/complaints")}>Open complaints: {summary?.openComplaints ?? 0}</p>
          <p {...go("/requests")}>Pending requests: {summary?.pendingRequests ?? "—"}</p>
          <p {...go("/riders")}>Banned riders: {summary?.bannedRiders ?? 0}</p>
          <p {...go("/emergencies")}>Open emergency alerts: {summary?.openEmergencies ?? 0}</p>
        </div>
      </div>
      <div className="gr" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div className="cd"><b>{t("Recent Activity")}</b>{recentActivity.length ? recentActivity.map((x) => <p key={x.id} {...go("/audit")}>{x.a} · {x.t} <span className="sm">{x.w}</span></p>) : <p className="sm">No admin activity recorded yet.</p>}</div>
        <div className="cd"><b>{t("Top Routes")}</b>{topRoutes.length ? topRoutes.map((x) => <p key={x.id} {...go("/routes")}>{x.n}, {x.r} rides</p>) : <p className="sm">No routes have been added yet.</p>}</div>
        <div className="cd"><b>{t("Top Drivers")}</b>{topDrivers.length ? topDrivers.map((x) => <p key={x.userId} {...go("/drivers")}>{x.n}, {x.rt} rating, {x.r} rides</p>) : <p className="sm">No driver profiles yet.</p>}</div>
      </div>
    </>
  );
}
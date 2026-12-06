import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Topbar from "./Topbar";
import { Stat } from "./ui";
import { CONFIGS } from "../pages/dataPageConfigs";
import { useLanguage } from "../i18n";
import { api } from "../api/client";

const DETAIL_LABELS = {
  id: "ID", n: "Name", e: "Email", p: "Phone Number", u: "University",
  role: "Role", requesterRole: "Requester Role", r: "Route", d: "Driver",
  t: "Time", s: "Status", a: "Against", sub: "Subject", priority: "Priority",
  submitted: "Submitted", access: "Access", license: "License Number",
  vehicle: "Vehicle", plate: "Plate Number", seats: "Seats", location: "Location",
  targetRole: "Target Role", st: "Rating", c: "Comment", w: "Date",
};

// Generic page: header, stat cards, filter pills, search, sort,
// pagination, CSV export, and a table / card-grid / list body.
export default function DataPage({ name }) {
  const cfg = CONFIGS[name];
  const { t } = useLanguage();
  const [modal, setModal] = useState(null);
  const [params] = useSearchParams();

  const initialFilter = params.get("f");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const loadData = async () => {
    const loaders = { riders: () => api.riders.list(), drivers: () => api.drivers.list(), applications: () => api.applications.list(), requests: () => api.requests.list(), complaints: () => api.complaints.list(), rides: () => api.rides.list(), routes: () => api.routes.list(), notifications: () => api.notifications.list(), reviews: () => api.reviews.list(), admin: () => api.admins.list(), audit: () => api.audit.list(), emergencies: () => api.emergencies.list() };
    const loader = loaders[name];
    if (!loader) { setData([]); setLoading(false); return; }
    setLoading(true); setLoadError("");
    try {
      const response = await loader();
      const rows = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : Array.isArray(response?.data?.items) ? response.data.items : Array.isArray(response?.items) ? response.items : [];
      setData(rows);
    } catch (error) { setData([]); setLoadError(error?.message || "Could not load data from the backend."); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadData(); }, [name]);
  const [filter, setFilter] = useState(
    cfg.filters?.some((f) => f.f === initialFilter) ? initialFilter : "all"
  );
  const [query, setQuery] = useState(params.get("q") || "");
  const [sortOn, setSortOn] = useState(false);
  const [pgNum, setPgNum] = useState(1);

  const q = query.trim().toLowerCase();
  const matches = (x) =>
    filter === "all" ||
    (cfg.match ? cfg.match(x, filter) : x.s?.toLowerCase().replace(/ /g, "") === filter);
  const searchMatch = (x) => {
    if (!q) return true;
    const haystack = Object.values(x).filter((v) => v !== null && v !== undefined).join(" ").toLocaleLowerCase();
    return haystack.includes(q) || haystack.replace(/[\s()+-]/g, "").includes(q.replace(/[\s()+-]/g, ""));
  };

  let list = data
    .map((x, i) => [x, i])
    .filter(([x]) => matches(x) && searchMatch(x));
  if (name === "riders") {
    const parseJoined = (value) => new Date(value).getTime() || 0;
    list = [...list].sort((a, b) => sortOn
      ? parseJoined(a[0].j) - parseJoined(b[0].j)
      : parseJoined(b[0].j) - parseJoined(a[0].j));
  } else if (sortOn) {
    list = cfg.sortFn ? [...list].sort((a, b) => cfg.sortFn(a[0], b[0])) : [...list].reverse();
  }

  const ps = cfg.ps || 4;
  const pages = Math.max(1, Math.ceil(list.length / ps));
  const cur = Math.min(pgNum, pages);
  const start = (cur - 1) * ps;
  const shown = list.slice(start, start + ps);

  const today = () => new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const makeDefaults = () => {
    if (name === "riders") return { n: "", e: "", p: "", location: "", u: "", id: "Pending", r: 0, j: today(), s: "Active" };
    if (name === "drivers") return { n: "", l: "", e: "", p: "", location: "", v: "", pl: "", seats: "", d: "Missing documents", rt: "—", r: 0, s: "Pending" };
    if (name === "admin") return { n: "", e: "", password: "", role: "Admin", w: "Just now", s: "Active" };
    if (name === "routes") return { n: "", origin: "", destination: "", distanceKm: 0, km: "—", r: 0, d: 0, s: "Active" };
    return {};
  };
  const run = async (i, action) => {
    const item = data[i];
    if (!item) return;
    if (action === "View") {
      if (name === "riders" || name === "drivers") {
        const details = { Name: item.n || "—", Email: item.e || "—", ID: item.studentId || item.l || item.id || "—", "Phone Number": item.p || "—", University: item.u || "—", Rides: item.r ?? "—", Status: item.s || "—", Joined: item.j || "—" };
        return setModal({ type: "view", title: t("Details") + " · " + (item.n || ""), values: details });
      }
      return setModal({ type: "view", title: t("Details") + " · " + (item?.n || item?.id || ""), values: Object.fromEntries(Object.entries(item).map(([key, value]) => [key === "p" && name === "complaints" ? "Priority" : DETAIL_LABELS[key] || key, value])) });
    }
    if (action === "Edit") {
      const values = name === "routes"
        ? { id: item.id, n: item.n, origin: item.origin || "", destination: item.destination || "", distanceKm: Number(item.distanceKm || 0) }
        : name === "admin"
          ? { id: item.id, n: item.n, s: item.s }
          : { ...item };
      return setModal({ type: "form", mode: "edit", index: i, values });
    }
    if (action === "Assign") return setModal({ type: "assign", index: i, values: { driver: "" } });
    if (["Ban", "Remove", "Cancel", "Reject"].includes(action)) return setModal({ type: "confirm", index: i, action, values: item });
    try {
      const id = item.id;
      if (name === "applications" && action === "Approve") await api.applications.approve(id);
      else if (name === "requests" && action === "Approve") await api.requests.approve(item.requestId || id);
      else if (name === "complaints" && action === "Resolve") await api.complaints.resolve(item.complaintId || id);
      else if (name === "drivers" && action === "Activate") await api.drivers.activate(item.userId || id);
      else if (name === "riders" && action === "Verify") await api.riders.verifyStudent(item.userId || id);
      else if (name === "routes" && action === "Activate") await api.routes.activate(id);
      else if (name === "routes" && action === "Deactivate") await api.routes.deactivate(id);
      else if (name === "emergencies" && action === "Resolve") await api.emergencies.resolve(id, "Reviewed by administrator");
      else if (name === "riders" && action === "Activate") await api.riders.activate(item.userId || id);
      else if (name === "reviews" && action === "Flag") await api.reviews.toggleFlag(id);
      else if (name === "notifications" && action === "read") await api.notifications.markRead(id);
      else { const next = cfg.act(data, i, action); if (next !== data) setData(next); return; }
      await loadData();
    } catch (error) { setLoadError(error?.message || "The action could not be saved."); }
  };
  const add = () => setModal({ type: "form", mode: "add", values: makeDefaults() });
  const saveModal = async () => {
    if (!modal) return;
    try {
      if (modal.type === "form") {
        const values = { ...modal.values };
        if (name === "routes") {
          const payload = { name: values.n, origin: values.origin, destination: values.destination, distanceKm: Number(values.distanceKm || 0) };
          if (modal.mode === "add") await api.routes.create(payload); else await api.routes.update(values.id, payload);
        } else if (name === "admin" && modal.mode === "add") {
          await api.admins.create({ fullName: values.n, email: values.e, password: values.password });
        } else if (name === "admin" && modal.mode === "edit") {
          await api.admins.update(values.id, { fullName: values.n, isActive: values.s === "Active" });
        }
        await loadData();
      } else if (modal.type === "assign") {
        const item = data[modal.index]; const driverId = modal.values.driver.trim();
        if (!driverId) return;
        await api.requests.assign(item.requestId || item.id, driverId); await loadData();
      } else if (modal.type === "confirm") {
        const { index, action } = modal; const item = data[index];
        if (action === "Ban" && name === "riders") await api.riders.ban(item.userId || item.id, "Banned by administrator");
        else if (action === "Ban" && name === "drivers") await api.drivers.ban(item.userId || item.id, "Banned by administrator");
        else if (action === "Cancel" && name === "rides") await api.rides.cancel(item.rideId || item.id);
        else if (action === "Reject" && name === "applications") await api.applications.reject(item.id, "Application rejected by administrator");
        else if (action === "Reject" && name === "requests") await api.requests.reject(item.requestId || item.id, "Request rejected by administrator");
        else if (action === "Remove" && name === "admin") await api.admins.remove(item.id);
        else if (action === "Resolve" && name === "emergencies") await api.emergencies.resolve(item.id, "Reviewed by administrator");
        await loadData();
      }
      setModal(null);
    } catch (error) { setLoadError(error?.message || "The change could not be saved."); }
  };
  const markAll = async () => {
    try { await api.notifications.markAllRead(); await loadData(); }
    catch (error) { setLoadError(error?.message || "Could not mark notifications as read."); }
  };
  const pageStats = (() => {
    const count = (predicate) => data.filter(predicate).length;
    if (name === "admin") return [
      { label: "Total Admins", value: String(data.length), sub: "Admin accounts" },
      { label: "Active Now", value: String(count((x) => x.s === "Active")), sub: "Active accounts" },
    ];
    if (name === "applications") return [
      { label: "Total Applications", value: String(data.length), sub: "Driver requests" },
      { label: "Pending Review", value: String(count((x) => x.status === "Pending")), sub: "Awaiting admin decision", amber: true },
      { label: "Access Granted", value: String(count((x) => x.status === "Approved")), sub: "Approved applications" },
    ];
    if (name === "riders") return [
      { label: "Total Riders", value: String(data.length), sub: "Registered student accounts" },
      { label: "Active", value: String(count((x) => x.s === "Active")), sub: "Active accounts" },
      { label: "Banned", value: String(count((x) => x.s === "Banned")), sub: "Disabled accounts" },
      { label: "Pending ID Verification", value: String(count((x) => (x.verificationStatus || "Pending") === "Pending")), sub: "Requires review", amber: true },
    ];
    if (name === "drivers") return [
      { label: "Total Drivers", value: String(data.length), sub: "Approved drivers" },
      { label: "Active", value: String(count((x) => x.s !== "Banned")), sub: "Enabled accounts" },
      { label: "Banned", value: String(count((x) => x.s === "Banned")), sub: "Disabled accounts" },
    ];
    if (name === "requests") return [
      { label: "Total Requests", value: String(data.length), sub: "Ride bookings" },
      { label: "Pending", value: String(count((x) => x.s === "Pending")), sub: "Awaiting driver response", amber: true },
      { label: "Accepted", value: String(count((x) => x.s === "Accepted" || x.s === "Completed")), sub: "Accepted bookings" },
      { label: "Rejected", value: String(count((x) => x.s === "Rejected" || x.s === "Cancelled")), sub: "Declined or cancelled" },
    ];
    if (name === "complaints") return [
      { label: "Open", value: String(count((x) => x.s === "Open")), sub: "Needs action", amber: true },
      { label: "In Review", value: String(count((x) => x.s === "In Review")), sub: "Being handled" },
      { label: "Resolved", value: String(count((x) => x.s === "Resolved")), sub: "Closed complaints" },
    ];
    if (name === "rides") return [
      { label: "Total Rides", value: String(data.length), sub: "Published trips" },
      { label: "In Progress", value: String(count((x) => x.s === "In Progress")), sub: "Currently active" },
      { label: "Completed", value: String(count((x) => x.s === "Completed")), sub: "Completed trips" },
      { label: "Cancelled", value: String(count((x) => x.s === "Cancelled")), sub: "Cancelled trips" },
    ];
    if (name === "routes") return [
      { label: "Total Routes", value: String(data.length), sub: "Saved routes" },
      { label: "Active", value: String(count((x) => x.s === "Active")), sub: "Available routes" },
      { label: "Inactive", value: String(count((x) => x.s === "Inactive")), sub: "Disabled routes" },
    ];
    if (name === "emergencies") return [
      { label: "Total Alerts", value: String(data.length), sub: "Emergency reports" },
      { label: "Open", value: String(count((x) => x.s === "Open")), sub: "Needs immediate review", amber: true },
      { label: "Resolved", value: String(count((x) => x.s === "Resolved")), sub: "Reviewed alerts" },
    ];
    return cfg.stats;
  })();

  const exportCsv = () => {
    const rows = list.map(([x]) => x);
    if (!rows.length) return;
    const csv = [Object.keys(rows[0]).join(",")]
      .concat(rows.map((o) => Object.values(o).map((v) => `"${v}"`).join(",")))
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${name}.csv`;
    a.click();
  };

  const pick = (f) => {
    setFilter(f);
    setPgNum(1);
  };

  const askFilter = () => {
    setModal({ type: "filter", values: { query } });
  };

  const headerButton = cfg.addLabel ? (
    <button className="bt" onClick={add}>
      {t(cfg.addLabel)}
    </button>
  ) : cfg.markAll ? (
    <button className="bt" onClick={markAll}>
      {t("Mark all as read")}
    </button>
  ) : cfg.exportInHeader ? (
    <button className="bt" onClick={exportCsv}>
      {t("Export CSV")}
    </button>
  ) : null;

  const empty =
    cfg.layout === "table" ? (
      <tr>
        <td colSpan={9} className="sm">
          {t("No results found.")}
        </td>
      </tr>
    ) : (
      <div className="sm" style={{ padding: 16 }}>
        {t("No results found.")}
      </div>
    );

  const rows = shown.length
    ? shown.map(([x, i]) => <Fragment key={i}>{cfg.row(x, i, run)}</Fragment>)
    : empty;

  const pagination = (
    <div className="pn">
      <span>
        {list.length ? `${t("Showing")} ${start + 1}–${start + shown.length} ${t("of")} ${list.length}` : `${t("Showing")} 0 ${t("of")} 0`}
      </span>
      <span>
        <span className="pgb" onClick={() => setPgNum(Math.max(1, cur - 1))}>
          ‹ {t("Prev")}
        </span>{" "}
        {Array.from({ length: pages }, (_, k) => (
          <Fragment key={k}>
            <span className={`pgb ${k + 1 === cur ? "cur" : ""}`} onClick={() => setPgNum(k + 1)}>
              {k + 1}
            </span>{" "}
          </Fragment>
        ))}
        <span className="pgb" onClick={() => setPgNum(Math.min(pages, cur + 1))}>
          {t("Next")} ›
        </span>
      </span>
    </div>
  );

  return (
    <>
      <Topbar
        placeholder={cfg.placeholder}
        value={query}
        onChange={(v) => {
          setQuery(v);
          setPgNum(1);
        }}
      />

      <div className="tb">
        <div>
          <h1>{t(cfg.title)}</h1>
          <div className="sx">{t(cfg.sub)}</div>
        </div>
        {headerButton}
      </div>

      {pageStats && (
        <div className="gr" style={{ gridTemplateColumns: `repeat(${pageStats.length},1fr)` }}>
          {pageStats.map((s) => (
            <Stat key={s.label} {...s} />
          ))}
        </div>
      )}

      {loadError && <div className="cd" role="alert" style={{ padding: 12, color: "#a33" }}>{loadError}</div>}
      {loading && <div className="cd" style={{ padding: 16 }}>Loading live data…</div>}
      {!loading && !loadError && data.length === 0 && <div className="cd" style={{ padding: 16 }}>No records have been saved in the database yet.</div>}
      {name === "reviews" && (
        <div className="gr" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <Stat label={t("Average rating")} value={data.length ? (data.reduce((sum, x) => sum + Number(x.st || 0), 0) / data.length).toFixed(1) : "—"} sub={"From " + data.length + " loaded reviews"} />
          <Stat label={t("Flagged reviews")} value={String(data.filter((x) => x.flagged || x.flag).length)} sub="Reviews marked for review" />
        </div>
      )}

      {(cfg.filters || cfg.sortText || cfg.exportBtn || cfg.filterBtn) && (
        <div className="tb">
          <div>
            {cfg.filters?.map((f) => (
              <span key={f.f} className={`pl ${filter === f.f ? "on" : ""}`} onClick={() => pick(f.f)}>
                {t(f.label)}
              </span>
            ))}
          </div>
          <div>
            {cfg.sortText && (
              <span className="ac" onClick={() => setSortOn((s) => !s)}>
                {t(sortOn ? cfg.sortLabel || "Sort: Oldest" : cfg.sortText)}
              </span>
            )}
            {cfg.filterBtn && (
              <span className="ac" onClick={askFilter}>
                {t("Filter")}
              </span>
            )}
            {cfg.exportBtn && (
              <span className="ac f" onClick={exportCsv}>
                {t("Export CSV")}
              </span>
            )}
          </div>
        </div>
      )}

      {cfg.layout === "table" && (
        <div className="cd" style={{ padding: 6 }}>
          <table>
            <thead>
              <tr>
                {cfg.headers.map((h) => (
                  <th key={h}>{t(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>{rows}</tbody>
          </table>
          {pagination}
        </div>
      )}

      {cfg.layout === "cards" && (
        <>
          <div className="rg">{rows}</div>
          {pagination}
        </>
      )}

      {cfg.layout === "list" && (
        <div className="cd" style={{ padding: 6 }}>
          <div>{rows}</div>
          {pagination}
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setModal(null)}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="data-modal-title">
            <div className="modal-head">
              <div><h2 id="data-modal-title">{modal.title || (modal.type === "confirm" ? t("Confirm") : modal.type === "assign" ? t("Assign") : modal.mode === "edit" ? t("Edit") : t(cfg.addLabel || "Details"))}</h2><p>{modal.type === "confirm" ? `${t(modal.action)} · ${modal.values?.n || modal.values?.id || ""}` : modal.type === "view" ? t("Details") : "FE SEKTY"}</p></div>
              <button className="modal-close" onClick={() => setModal(null)} aria-label="Close">×</button>
            </div>
            {modal.type === "view" && <div className="modal-details">{Object.entries(modal.values || {}).map(([key, value]) => <div className="modal-detail" key={key}><span>{t(key)}</span><strong>{t(String(value ?? "—"))}</strong></div>)}</div>}
            {modal.type === "form" && <div className="modal-form">{Object.entries(modal.values).map(([key, value]) => <label className="modal-field" key={key}><span>{t(({n:"Name",e:"Email",p:"Phone Number",u:"University",location:"Location",id:"Student ID",r:"Rides",j:"Joined",s:"Status",l:"License Number",v:"Vehicle",pl:"Plate Number",seats:"Seats",d:"Documents",rt:"Rating",km:"Distance",role:"Role",w:"Last Active",e:"Email",p:"Phone Number",u:"University",a:"Against",sub:"Subject",t:"Time",st:"Rating",c:"Comment",read:"Read",license:"License Number",vehicle:"Vehicle",plate:"Plate Number"})[key] || key)}</span><input type={key === "password" ? "password" : typeof value === "number" ? "number" : key === "e" ? "email" : "text"} value={value ?? ""} onChange={(e) => setModal((current) => ({ ...current, values: { ...current.values, [key]: typeof value === "number" ? Number(e.target.value) : e.target.value } }))} /></label>)}</div>}
            {modal.type === "assign" && <div className="modal-form"><label className="modal-field"><span>{t("Driver")}</span><input autoFocus value={modal.values.driver} onChange={(e) => setModal((current) => ({ ...current, values: { driver: e.target.value } }))} placeholder={t("Enter driver name")}/></label></div>}
            {modal.type === "filter" && <div className="modal-form"><label className="modal-field"><span>{t("Filter")}</span><input autoFocus value={modal.values.query} onChange={(e) => setModal((current) => ({ ...current, values: { query: e.target.value } }))}/></label></div>}
            {modal.type === "confirm" && <p className="modal-message"><span aria-hidden="true">⚠</span><strong>{t("Are you sure?")}</strong></p>}
            <div className="modal-actions">{!(modal.type === "view" && ["applications", "requests"].includes(name)) && <button className="ac" onClick={() => setModal(null)}>{t("Cancel")}</button>}{modal.type !== "view" && <button className="bt" onClick={() => { if (modal.type === "filter") { setQuery(modal.values.query); setPgNum(1); setModal(null); } else saveModal(); }}>{modal.type === "confirm" ? t("Confirm") : t("Save")}</button>}</div>
          </section>
        </div>
      )}
    </>
  );
}

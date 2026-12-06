import * as D from "../data/sampleData";
import { Btn, Pill, Who, stars, ini } from "../components/ui";
import { Icon, NOTE_ICONS } from "../components/icons";
import { translate } from "../i18n";

// ---- helpers ---------------------------------------------------------------
const bt = (run, i, t, c = "") => (
  <Btn key={t} c={c} onClick={() => run(i, t)}>
    {t}
  </Btn>
);
const upd = (d, i, patch) => d.map((x, k) => (k === i ? { ...x, ...patch } : x));
const today = () =>
  new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
const firstName = (v) => v.split(" ")[0].toLowerCase();
const tr = (value) => translate(value, document.documentElement.lang === "ar" ? "العربية" : "English");

const PRIORITY_CLASS = { High: "r", Medium: "y", Low: "o" };

// ---- one config per page ---------------------------------------------------
// layout: "table" | "cards" | "list"
// row(x, i, run)  -> JSX for one item
// act(data, i, action) -> new data array (return same array for "no change")
export const CONFIGS = {
  applications: {
    title: "Driver Applications",
    sub: "Review university members requesting Driver access",
    placeholder: "Search driver applications by name, email or phone…",
    layout: "table",
    headers: ["Applicant", "University email", "University", "Phone", "Submitted", "Status", "Actions"],
    data: D.roleApplications.filter((application) => application.role === "Driver"),
    stats: [
      { label: "Total Applications", value: "3", sub: "Driver requests" },
      { label: "Pending Review", value: "2", sub: "Awaiting admin decision", amber: true },
      { label: "Access Granted", value: "1", sub: "Approved applications" },
    ],
    filters: [
      { f: "all", label: "All" },
      { f: "pending", label: "Pending" },
      { f: "approved", label: "Approved" },
      { f: "rejected", label: "Rejected" },
    ],
    match: (x, f) => f === "all" || x.status.toLowerCase() === f,
    row: (x, i, run) => (
      <tr>
        <td><Who n={x.n} sub={x.p} /></td>
        <td>{x.e}</td>
        <td>{x.u}</td>
        <td>{x.p}</td>
        <td>{x.submitted}</td>
        <td><span className={`s ${x.status === "Rejected" ? "r" : x.status === "Pending" ? "y" : ""}`}>{tr(x.status)}</span></td>
        <td>{x.status === "Pending" ? <>{bt(run, i, "View")}{bt(run, i, "Approve", "f")}{bt(run, i, "Reject", "d")}</> : bt(run, i, "View")}</td>
      </tr>
    ),
    act: (d, i, action) => {
      if (action === "Approve") return upd(d, i, { status: "Approved", access: "Driver access granted" });
      if (action === "Reject") return upd(d, i, { status: "Rejected", access: "No access" });
      return d;
    },
  },
  riders: {
    title: "Riders",
    sub: "Manage all registered riders",
    placeholder: "Search riders by name or phone…",
    layout: "table",
    headers: ["Rider", "Phone", "University", "Student ID", "Rides", "Joined", "Status", "Actions"],
    data: D.riders,
    stats: [
      { label: "Total Riders", value: "930", sub: "+10% this month" },
      { label: "Active Today", value: "214", sub: "+4% vs yesterday" },
      { label: "Banned", value: "12", sub: "Needs review" },
      { label: "Pending ID Verification", value: "1", sub: "Review student IDs", amber: true },
    ],
    filters: [
      { f: "all", label: "All" },
      { f: "active", label: "Active" },
      { f: "banned", label: "Banned" },
      { f: "pending", label: "Pending verification" },
    ],
    sortText: "Sort: Newest",
    sortLabel: "Sort: Oldest",
    exportBtn: true,
    match: (x, f) => (f === "pending" ? x.id === "Pending" : x.s.toLowerCase() === f),
    row: (x, i, run) => (
      <tr>
        <td>
          <Who n={x.n} sub={x.e} />
        </td>
        <td>{x.p}</td>
        <td>{x.u}</td>
        <td>
          <span className={`s ${x.id === "Pending" ? "y" : ""}`}>{tr(x.id)}</span>
        </td>
        <td>{x.r}</td>
        <td>{x.j}</td>
        <td>
          <span className={`s ${x.s === "Banned" ? "r" : ""}`}>{x.s}</span>
          {x.s === "Banned" && <div className="sm ban-reason">Reason: [ban reason]</div>}
        </td>
        <td>
          {bt(run, i, "View")}
          {x.studentId && x.studentId !== "—" && x.id !== "Verified" && bt(run, i, "Verify", "f")}
          {x.s === "Banned" ? bt(run, i, "Activate", "f") : bt(run, i, "Ban", "d")}
        </td>
      </tr>
    ),
    act: (d, i, a) => {
      const x = d[i];
      if (a === "Ban") return upd(d, i, { s: "Banned" });
      if (a === "Activate") return upd(d, i, { s: "Active" });
      return d;
    },
  },

  drivers: {
    title: "Drivers",
    sub: "Manage drivers and their vehicles",
    placeholder: "Search drivers by name or plate…",
    layout: "table",
    headers: ["Driver", "Phone", "Vehicle", "Documents", "Rating", "Rides", "Status", "Actions"],
    data: D.drivers,
    stats: [
      { label: "Total Drivers", value: "320", sub: "+8% this month" },
      { label: "Online Now", value: "97", sub: "Live" },
    ],
    filters: [
      { f: "all", label: "All" },
      { f: "active", label: "Active" },
      { f: "banned", label: "Banned" },
    ],
    match: (x, f) => f === "all" || (f === "banned" ? x.s === "Banned" : f === "active" ? x.s === "Active" || x.s === "Online" : false),
    sortText: "Sort: Rating",
    sortLabel: "Sort: Most rides",
    sortFn: (a, b) => b.r - a.r,
    exportBtn: true,
    row: (x, i, run) => (
      <tr>
        <td>
          <Who n={x.n} sub={`License #${x.l}`} />
        </td>
        <td>{x.p}</td>
        <td>
          {x.v}
          <div className="sm">
            {x.pl} · {x.seats} seats
          </div>
        </td>
        <td>
          <span className={`s ${x.d === "Complete" ? "" : "y"}`}>{tr(x.d)}</span>
        </td>
        <td>★ {x.rt}</td>
        <td>{x.r}</td>
        <td>
          <Pill s={x.s} />
        </td>
        <td>
          {x.s === "Banned" ? (
            <>
              {bt(run, i, "View")}
              {bt(run, i, "Activate", "f")}
            </>
          ) : (
            <>
              {bt(run, i, "View")}
              {bt(run, i, "Ban", "d")}
            </>
          )}
        </td>
      </tr>
    ),
    act: (d, i, a) => {
      const x = d[i];
      if (a === "Ban") return upd(d, i, { s: "Banned" });
      if (a === "Activate" || a === "Approve") return upd(d, i, { s: "Offline" });
      if (a === "Reject") return d.filter((_, k) => k !== i);
      return d;
    },
  },

  requests: {
    title: "Request Management",
    sub: "Track and manage all ride requests",
    placeholder: "Search requests…",
    layout: "table",
    headers: ["ID", "Rider", "Route", "Driver", "Time", "Status", "Actions"],
    data: D.requests,
    stats: [
      { label: "Total Requests", value: "24", sub: "+6% vs yesterday" },
      { label: "Pending", value: "8", sub: "Awaiting a driver", amber: true },
      { label: "Accepted", value: "12", sub: "50% of requests" },
      { label: "Rejected", value: "4", sub: "17% of requests" },
    ],
    filters: [
      { f: "all", label: "All" },
      { f: "rider", label: "Sort by Rider" },
      { f: "driver", label: "Sort by Driver" },
    ],
    sortText: "Sort: Newest",
    exportBtn: true,
    match: (x, f) => ["rider", "driver"].includes(f) ? (x.requesterRole || x.role || "Rider").toLowerCase() === f : f === "all" || x.s.toLowerCase() === f,
    row: (x, i, run) => (
      <tr>
        <td>
          <b>{x.id}</b>
        </td>
        <td>
          <Who n={x.n} sub={`${x.requesterRole || x.role || "Rider"} · ${x.e}`} />
        </td>
        <td>{x.r}</td>
        <td>{x.d === "Unassigned" ? <span className="sm">Unassigned</span> : x.d}</td>
        <td>{x.t}</td>
        <td>
          <Pill s={x.s} />
        </td>
        <td>
          {x.s === "Pending" && <>{bt(run, i, "Approve", "f")}{bt(run, i, "Reject", "d")}</>}
          {bt(run, i, "View")}
        </td>
      </tr>
    ),
    act: (d, i, a) => {
      if (a === "Approve") return upd(d, i, { s: "Accepted" });
      if (a === "Reject") return upd(d, i, { s: "Rejected" });
      return d;
    },
  },

  complaints: {
    title: "Complaints",
    sub: "Review and resolve rider and driver complaints",
    placeholder: "Search complaints…",
    layout: "table",
    headers: ["ID", "From", "Against", "Subject", "Priority", "Status", "Actions"],
    data: D.complaints,
    stats: [
      { label: "Open", value: "14", sub: "Needs action", amber: true },
      { label: "In Review", value: "6", sub: "Being handled" },
      { label: "Resolved", value: "128", sub: "+9% this month" },
    ],
    filters: [
      { f: "all", label: "All" },
      { f: "open", label: "Open" },
      { f: "inreview", label: "In Review" },
      { f: "resolved", label: "Resolved" },
    ],
    sortText: "Sort: Newest",
    exportBtn: true,
    match: (x, f) => f === "all" || x.s.toLowerCase().replace(/ /g, "") === f,
    row: (x, i, run) => (
      <tr>
        <td>
          <b>{x.id}</b>
        </td>
        <td>
          <Who n={x.n} sub={x.role} />
        </td>
        <td>{x.a}</td>
        <td>{x.sub}</td>
        <td>
          <span className={`s ${PRIORITY_CLASS[x.p]}`}>{x.p}</span>
        </td>
        <td>
          <Pill s={x.s} />
        </td>
        <td>
          {bt(run, i, "View")}
          {x.s !== "Resolved" && bt(run, i, "Resolve", "f")}
        </td>
      </tr>
    ),
    act: (d, i, a) => {
      const x = d[i];
      if (a === "Resolve") return upd(d, i, { s: "Resolved" });
      return d;
    },
  },

  rides: {
    title: "Rides",
    sub: "All rides on the platform",
    placeholder: "Search rides…",
    layout: "table",
    headers: ["ID", "Rider", "Driver", "Route", "Date", "Status", "Actions"],
    data: D.rides,
    stats: [
      { label: "Total Rides", value: "486", sub: "+15% this month" },
      { label: "In Progress", value: "23", sub: "Live" },
      { label: "Completed", value: "441", sub: "91% of rides" },
      { label: "Cancelled", value: "22", sub: "4.5% of rides" },
    ],
    sortText: "Sort: Newest",
    exportBtn: true,
    row: (x, i, run) => (
      <tr>
        <td>
          <b>{x.id}</b>
        </td>
        <td>
          <Who n={x.n} />
        </td>
        <td>{x.d}</td>
        <td>{x.r}</td>
        <td>{x.t}</td>
        <td>
          <Pill s={x.s} />
        </td>
        <td>
          {bt(run, i, "View")}
        </td>
      </tr>
    ),
    act: (d, i, a) => {
      const x = d[i];
      return d;
    },
  },

  routes: {
    title: "Routes",
    sub: "Manage fixed routes and stops",
    placeholder: "Search routes…",
    layout: "cards",
    ps: 6,
    addLabel: "Add Route",
    data: D.routes,
    stats: [
      { label: "Total Routes", value: "85", sub: "+5% this month" },
      { label: "Active", value: "78", sub: "92% of routes" },
      { label: "Inactive", value: "7", sub: "Needs review" },
    ],
    filters: [
      { f: "all", label: "All" },
      { f: "active", label: "Active" },
      { f: "inactive", label: "Inactive" },
    ],
    sortText: "Sort: Most rides",
    sortFn: (a, b) => b.r - a.r,
    exportBtn: true,
    row: (x, i, run) => (
      <div className="cd">
        <div className="rh">
          <span className="av">{i + 1}</span>
          <div>
            <b>{x.n}</b>
            <div className="sm">Route #R-0{i + 1}</div>
          </div>
        </div>
        <div className="rs">
          <div>
            <div className="sm">Distance</div>
            <b>{x.km}</b>
          </div>
          <div>
            <div className="sm">Rides</div>
            <b>{x.r}</b>
          </div>
          <div>
            <div className="sm">Drivers</div>
            <b>{x.d}</b>
          </div>
        </div>
        <div className="tb">
          <Pill s={x.s} />
          <div>
            {bt(run, i, "View")}
            {bt(run, i, "Edit")}
            {x.s === "Inactive" && bt(run, i, "Activate", "f")}
          </div>
        </div>
      </div>
    ),
    act: (d, i, a) => {
      const x = d[i];
      if (a === "Activate") return upd(d, i, { s: "Active" });
      return d;
    },
    add: (d) => {
      return d;
    },
  },

  notifications: {
    title: "Notifications",
    sub: "Stay updated with platform activity",
    placeholder: "Search notifications…",
    layout: "list",
    ps: 6,
    data: D.notifications,
    markAll: (d) => d.map((x) => ({ ...x, read: true })),
    filters: [
      { f: "all", label: "All 48" },
      { f: "unread", label: "Unread 2" },
      { f: "drivers", label: "Drivers" },
      { f: "rides", label: "Rides" },
      { f: "complaints", label: "Complaints" },
      { f: "reviews", label: "Reviews" },
    ],
    match: (x, f) => (f === "unread" ? !x.read : x.t === f),
    row: (x, i, run) => (
      <div className={`nt ${x.read ? "" : "un"}`} onClick={() => run(i, "read")}>
        <span className="dot" style={{ visibility: x.read ? "hidden" : "visible" }} />
        <span className="av">
          <Icon size={18} sw={1.7}>
            {NOTE_ICONS[x.i]}
          </Icon>
        </span>
        <div style={{ flex: 1 }}>
          <b>{x.h}</b>
          <div className="sm">{x.m}</div>
        </div>
        <span className="sm">{x.w}</span>
      </div>
    ),
    act: (d, i) => upd(d, i, { read: true }),
  },

  reviews: {
    title: "Reviews & Ratings",
    sub: "What riders say about drivers",
    placeholder: "Search reviews…",
    layout: "list",
    data: D.reviews,
    extra: (
      <div className="gr" style={{ gridTemplateColumns: "1fr 2fr" }}>
        <div className="cd">
          <div className="lb">Average rating</div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>4.7</div>
          <div className="star" style={{ margin: 0 }}>
            ★★★★★
          </div>
          <div className="sm">From 1,082 reviews</div>
        </div>
        <div className="cd">
          <div className="lb">Rating distribution</div>
          {[
            [5, 70],
            [4, 18],
            [3, 7],
            [2, 3],
            [1, 2],
          ].map(([n, pct]) => (
            <div key={n} style={{ display: "flex", alignItems: "center", margin: "6px 0" }}>
              <span style={{ width: 28 }}>{n} ★</span>
              <span className="bb">
                <i style={{ width: `${pct}%` }} />
              </span>
              <span style={{ width: 34, textAlign: "right" }} className="sm">
                {pct}%
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    filters: [
      { f: "all", label: "All" },
      { f: "driver", label: "Driver" },
      { f: "rider", label: "Rider" },
      { f: "5", label: "5 ★" },
      { f: "4", label: "4 ★" },
      { f: "3", label: "3 ★" },
      { f: "2", label: "2 ★ and below" },
    ],
    sortText: "Sort: Newest",
    exportBtn: true,
    match: (x, f) => f === "driver" || f === "rider" ? (x.targetRole || "Driver").toLowerCase() === f : f === "2" ? x.st <= 2 : x.st === Number(f),
    row: (x, i, run) => (
      <div className="nt">
        <span className="av">{ini(x.n)}</span>
        <div style={{ flex: 1 }}>
          <b>{x.n}</b> <span className="star">{stars(x.st)}</span>
          <div className="sm">{x.c}</div>
        </div>
        <div style={{ width: 190 }}>
          {tr(x.targetRole || "Driver")}: <b>{x.d}</b>
        </div>
        <div className="sm" style={{ width: 80 }}>
          {x.w}
        </div>
        <div style={{ width: 130, textAlign: "right" }}>
          {bt(run, i, "View")}
          {x.st <= 2 && (
            <Btn c="d" onClick={() => run(i, "Flag")}>
              {x.flag ? "Flagged" : "Flag"}
            </Btn>
          )}
        </div>
      </div>
    ),
    act: (d, i, a) => {
      const x = d[i];
      if (a === "Flag") return upd(d, i, { flag: !x.flag });
      return d;
    },
  },

  admin: {
    title: "Admin Management",
    sub: "Manage admin accounts",
    addLabel: "Add Admin",
    placeholder: "Search admins…",
    layout: "table",
    headers: ["Admin", "Role", "Status", "Actions"],
    data: D.admins,
    stats: [],
    row: (x, i, run) => (
      <tr>
        <td><Who n={x.n} sub={x.e} /></td>
        <td><span className="s">{tr(x.role || "Admin")}</span></td>
        <td><Pill s={x.s} /></td>
        <td>{bt(run, i, "View")}{bt(run, i, "Edit")}{bt(run, i, "Remove", "d")}</td>
      </tr>
    ),
    act: (d, i, a) => a === "Remove" ? d.filter((_, k) => k !== i) : d,
  },

  emergencies: {
    title: "Emergency Alerts",
    sub: "Review active student emergency requests",
    placeholder: "Search emergency alerts…",
    layout: "table",
    headers: ["Time", "Student", "Trip", "Message", "Status", "Actions"],
    data: [],
    filters: [
      { f: "all", label: "All" },
      { f: "open", label: "Open" },
      { f: "resolved", label: "Resolved" },
    ],
    match: (x, f) => f === "all" || x.s.toLowerCase() === f,
    row: (x, i, run) => (
      <tr>
        <td>{x.t}</td>
        <td><Who n={x.n} sub={x.e} /></td>
        <td>{x.r}</td>
        <td>{x.message}</td>
        <td><Pill s={x.s} /></td>
        <td>{x.s === "Open" && bt(run, i, "Resolve", "f")}</td>
      </tr>
    ),
    act: (d) => d,
  },

  audit: {
    title: "Audit Log",
    sub: "Track every admin action on the platform",
    placeholder: "Search audit log…",
    exportInHeader: true,
    layout: "table",
    headers: ["Time", "Admin", "Action", "Target", "IP address"],
    data: D.audit,
    filters: [
      { f: "all", label: "All" },
      { f: "logins", label: "Logins" },
      { f: "approvals", label: "Approvals" },
      { f: "changes", label: "Changes" },
      { f: "deletions", label: "Deletions" },
    ],
    match: (x, f) => x.k === f,
    row: (x) => (
      <tr>
        <td>{x.w}</td>
        <td>
          <Who n={x.n} />
        </td>
        <td>
          <span className={`s ${x.c}`}>{x.a}</span>
        </td>
        <td>{x.t}</td>
        <td>{x.ip}</td>
      </tr>
    ),
    act: (d) => d,
  },
};

import { translate } from "../i18n";

export const ini = (n) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export function Who({ n, sub }) {
  return (
    <>
      <span className="av">{ini(n)}</span>
      <b>{n}</b>
      {sub && (
        <div className="sm" style={{ marginLeft: 42 }}>
          {translate(sub, document.documentElement.lang === "ar" ? "العربية" : "English")}
        </div>
      )}
    </>
  );
}

const STATUS_CLASS = {
  Pending: "y",
  Rejected: "r",
  Cancelled: "r",
  Banned: "r",
  "In Progress": "y",
  Open: "y",
  "In Review": "o",
  Inactive: "o",
  Offline: "o",
};

export function Pill({ s }) {
  return <span className={`s ${STATUS_CLASS[s] || ""}`}>{translate(s, document.documentElement.lang === "ar" ? "العربية" : "English")}</span>;
}

export function Btn({ c = "", onClick, children }) {
  return (
    <span className={`ac ${c}`} onClick={onClick}>
      {translate(children, document.documentElement.lang === "ar" ? "العربية" : "English")}
    </span>
  );
}

export function Stat({ label, value, sub, amber, to, onClick }) {
  return (
    <div className={`cd${amber ? " am" : ""}`} data-href={to} onClick={onClick}>
      <div className="lb">{translate(label, document.documentElement.lang === "ar" ? "العربية" : "English")}</div>
      <div className="nu">{value}</div>
      <div className="up">{translate(sub, document.documentElement.lang === "ar" ? "العربية" : "English")}</div>
    </div>
  );
}

export const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);

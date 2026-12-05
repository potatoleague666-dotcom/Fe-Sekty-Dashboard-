import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { p } from "../config";
import Topbar from "../components/Topbar";
import { Stat } from "../components/ui";
import { useLanguage } from "../i18n";

const SETS = {
  week: { l: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], v: [40, 60, 50, 68, 62, 84, 74] },
  month: { l: ["W1", "W2", "W3", "W4"], v: [55, 62, 70, 66] },
  year: {
    l: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"],
    v: [30, 38, 45, 50, 48, 55, 60, 58, 66, 72, 70, 78],
  },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [range, setRange] = useState("week");

  // clickable card / line helper
  const go = (path) => ({ "data-href": p(path), onClick: () => navigate(p(path)) });

  const { l, v } = SETS[range];
  const step = 360 / (v.length - 1);
  const pts = v.map((y, i) => [40 + i * step, 110 - y * 1.2]);

  return (
    <>
      <Topbar hideSearch />

      <div>
        <h1>{t("Welcome to FE SEKTY")}</h1>
        <div className="sx">{t("Manage your rides and monitor your platform")}</div>
      </div>

      <div className="gr" style={{ gridTemplateColumns: "repeat(5,1fr)" }}>
        <Stat label={t("Total Users")} value="1,250" sub="+12% this month" to={p("/riders")} onClick={() => navigate(p("/riders"))} />
        <Stat label={t("Active Drivers")} value="320" sub="+8% this month" to={p("/drivers")} onClick={() => navigate(p("/drivers"))} />
        <Stat label={t("Rides (this month)")} value="486" sub="+15%" to={p("/rides")} onClick={() => navigate(p("/rides"))} />
        <Stat label={t("Active Routes")} value="85" sub="+5%" to={p("/routes")} onClick={() => navigate(p("/routes"))} />
        <Stat
          amber
          label={t("Pending Approvals")}
          value="8"
          sub={t("Review now")}
          to={p("/drivers?f=pending")}
          onClick={() => navigate(p("/drivers?f=pending"))}
        />
      </div>

      <div className="gr" style={{ gridTemplateColumns: "2fr 1fr" }}>
        <div className="cd">
          <b>{t("Rides Overview")}</b>
          <span style={{ float: "right" }}>
            {["week", "month", "year"].map((k) => (
              <span key={k} className={`pl ${range === k ? "on" : ""}`} onClick={() => setRange(k)}>
                {k[0].toUpperCase() + k.slice(1)}
              </span>
            ))}
          </span>
          <svg viewBox="0 0 440 145" style={{ width: "100%", marginTop: 10 }}>
            <text x="2" y="14" fontSize="10" fill="#5B6B63">
              Rides
            </text>
            <polyline
              points={pts.map((q) => q.join(",")).join(" ")}
              fill="none"
              stroke="#124E3A"
              strokeWidth="2"
            />
            <g>
              {pts.map((q, i) => (
                <text key={i} x={q[0]} y="132" fontSize="10" fill="#5B6B63" textAnchor="middle">
                  {l[i]}
                </text>
              ))}
            </g>
          </svg>
        </div>

        <div className="cd am">
          <b>{t("Needs Attention")}</b>
          <p {...go("/drivers?f=pending")}>8 drivers awaiting approval</p>
          <p {...go("/complaints?f=open")}>Open complaints: 14</p>
          <p {...go("/requests?f=pending")}>Pending requests: 8</p>
          <p {...go("/riders?f=banned")}>Banned riders: 12 need review</p>
        </div>
      </div>

      <div className="gr" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
        <div className="cd">
          <b>{t("Recent Activity")}</b>
          <p {...go("/riders")}>
            New user registered, Ahmed Mohamed <span className="sm">2 min</span>
          </p>
          <p {...go("/rides")}>
            Ride completed #4587 <span className="sm">8 min</span>
          </p>
          <p {...go("/routes")}>
            New route added, Cairo University Route <span className="sm">12 min</span>
          </p>
        </div>
        <div className="cd">
          <b>{t("Top Routes")}</b>
          <p {...go("/routes")}>Cairo University → Downtown, 124 rides</p>
          <p {...go("/routes")}>Nasr City → New Cairo, 98 rides</p>
          <p {...go("/routes")}>Giza → Dokki, 87 rides</p>
        </div>
        <div className="cd">
          <b>{t("Top Drivers")}</b>
          <p {...go("/drivers")}>Karim Nabil, 4.9, 421 rides</p>
          <p {...go("/drivers")}>Mahmoud Samir, 4.8, 312 rides</p>
          <p {...go("/drivers")}>Youssef Adel, 4.6, 204 rides</p>
        </div>
      </div>
    </>
  );
}

import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { p } from "../config";

import logo from "../assets/logo.png";
import { useLanguage } from "../i18n";

import {
  Icon,
  NAV_ICONS,
  SidebarArt,
} from "./icons";

function NavItem({
  to,
  icon,
  label,
  end,
  sub,
  hidden,
}) {
  const { t } = useLanguage();
  return (
    <NavLink
      to={p(to)}
      end={end}
      className={({ isActive }) =>
        `it${sub ? " sub" : ""}${hidden ? " hid" : ""}${isActive ? " on" : ""}`
      }
    >
      <Icon>{NAV_ICONS[icon]}</Icon>
      <span>{t(label)}</span>
    </NavLink>
  );
}

export default function Layout() {
  const [usersOpen, setUsersOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { t } = useLanguage();

  const navigate = useNavigate();


  return (
    <div className="pg">
      <button className="mobile-nav-toggle" onClick={() => setMobileNavOpen((v) => !v)} aria-expanded={mobileNavOpen}>☰ <span>{t("Menu")}</span></button>
      <aside className={`sb${mobileNavOpen ? " mobile-open" : ""}`}>
        <div className="sidebar-brand">
        <div className="lg">
          <div>
            FE SEKTY
            <small>ONE ROUTE . ONE RIDE</small>
          </div>

          <img
            alt="Shorouk Academy"
            style={{ width: 48 }}
            src={logo}
          />
        </div>
        </div>

        <NavItem
          to="/"
          end
          icon="dashboard"
          label="Dashboard"
        />

        <a
          href="#"
          className="it"
          onClick={(e) => {
            e.preventDefault();
            setUsersOpen((open) => !open);
          }}
        >
          <Icon>{NAV_ICONS.users}</Icon>

          <span>{t("Users")}</span>

          <Icon
            size={14}
            sw={2}
            style={{
              marginLeft: "auto",
              transform: usersOpen
                ? ""
                : "rotate(-90deg)",
            }}
          >
            <path d="M6 9l6 6 6-6" />
          </Icon>
        </a>

        <NavItem
          sub
          hidden={!usersOpen}
          to="/riders"
          icon="riders"
          label="Riders"
        />

        <NavItem
          sub
          hidden={!usersOpen}
          to="/drivers"
          icon="drivers"
          label="Drivers"
        />

        <NavItem
          sub
          hidden={!usersOpen}
          to="/applications"
          icon="requests"
          label="Driver Applications"
        />

        <NavItem
          to="/requests"
          icon="requests"
          label="Request Management"
        />

        <NavItem
          to="/complaints"
          icon="complaints"
          label="Complaints"
        />

        <NavItem
          to="/rides"
          icon="rides"
          label="Rides"
        />

        <NavItem
          to="/routes"
          icon="routes"
          label="Routes"
        />

        <NavItem
          to="/emergencies"
          icon="emergency"
          label="Emergency Alerts"
        />

        <NavItem
          to="/reports"
          icon="reports"
          label="Reports"
        />

        <NavItem
          to="/reviews"
          icon="reviews"
          label="Reviews & Ratings"
        />

        <NavItem
          to="/admin"
          icon="admin"
          label="Admin Management"
        />

        <NavItem
          to="/audit"
          icon="audit"
          label="Audit Log"
        />

        <div className="dv" />

        <NavItem
          to="/settings"
          icon="settings"
          label="Settings"
        />



        <SidebarArt />
      </aside>

      <main className="mn" onClick={() => mobileNavOpen && setMobileNavOpen(false)}>
        <Outlet />
      </main>

    </div>
  );
}
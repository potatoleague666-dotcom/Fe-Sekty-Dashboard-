import { useState } from "react";
import Topbar from "../components/Topbar";
import { useLanguage } from "../i18n";

const KEY = "fs-settings";
const DEFAULTS = {
  name: "Admin",
  email: "admin@fesekty.com",
  phone: "0100 000 0000",
  emailNotif: true,
  driverAlerts: true,
  complaintAlerts: true,
  weeklyReport: false,
  twoFactor: true,
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && typeof saved === "object" && !Array.isArray(saved)) return { ...DEFAULTS, ...saved };
  } catch {
    /* ignore */
  }
  return DEFAULTS;
}

function Toggle({ checked, onChange }) {
  return (
    <label className="tg">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i />
    </label>
  );
}

function Row({ title, desc, children }) {
  const { t } = useLanguage();
  return (
    <div className="sr">
      <div>
        <b>{t(title)}</b>
        <div className="sm">{t(desc)}</div>
      </div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { t } = useLanguage();
  const [s, setS] = useState(() => load());
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const set = (k) => (v) => setS((o) => ({ ...o, [k]: v }));

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore */
    }
  };

  const changePassword = () => setPasswordOpen(true);

  return (
    <>
      <Topbar placeholder="Search…" />

      <div className="tb">
        <div>
          <h1>{t("Settings")}</h1>
          <div className="sx">{t("Manage your account and preferences")}</div>
        </div>
        <button className="bt" onClick={save}>
          {t("Save Changes")}
        </button>
      </div>

      <div className="settings-grid">
        <div className="cd">
          <b>{t("Preferences")}</b>
          <Row title="Email notifications" desc="Receive updates by email">
            <Toggle checked={s.emailNotif} onChange={set("emailNotif")} />
          </Row>
          <Row title="New driver alerts" desc="When a driver applies to join">
            <Toggle checked={s.driverAlerts} onChange={set("driverAlerts")} />
          </Row>
          <Row title="Complaint alerts" desc="When a new complaint is filed">
            <Toggle checked={s.complaintAlerts} onChange={set("complaintAlerts")} />
          </Row>
          <Row title="Weekly report" desc="Summary every Monday">
            <Toggle checked={s.weeklyReport} onChange={set("weeklyReport")} />
          </Row>
        </div>

        <div className="cd">
          <b>{t("Security")}</b>
          <Row title="Password" desc="Last changed 30 days ago">
            <span className="ac" onClick={changePassword}>
              Change password
            </span>
          </Row>
          <Row title="Two-factor authentication" desc="Add an extra layer of security to your account">
            <Toggle checked={s.twoFactor} onChange={set("twoFactor")} />
          </Row>
        </div>
      </div>
      {passwordOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setPasswordOpen(false)}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="password-title">
            <div className="modal-head"><div><h2 id="password-title">{t("Change password")}</h2><p>{t("Enter a new password with at least 6 characters")}</p></div><button className="modal-close" onClick={() => setPasswordOpen(false)} aria-label="Close">×</button></div>
            <label className="modal-field"><span>{t("New password")}</span><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} autoFocus /></label>
            <div className="modal-actions"><button className="ac" onClick={() => setPasswordOpen(false)}>{t("Cancel")}</button><button className="bt" onClick={() => { if (newPassword.length < 6) return; setPasswordOpen(false); setNewPassword(""); }}>{t("Save")}</button></div>
          </section>
        </div>
      )}
    </>
  );
}

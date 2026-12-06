import { useEffect, useState } from "react";
import Topbar from "../components/Topbar";
import { useLanguage } from "../i18n";
import { api } from "../api/client";

const DEFAULTS = {
  name: "",
  email: "",
  phone: "",
  emailNotif: true,
  driverAlerts: true,
  complaintAlerts: true,
  weeklyReport: false,
};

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
      <div><b>{t(title)}</b><div className="sm">{t(desc)}</div></div>
      {children}
    </div>
  );
}

export default function Settings() {
  const { t } = useLanguage();
  const [s, setS] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    api.settings.get().then((response) => {
      if (!alive) return;
      const data = response?.data ?? response ?? {};
      setS({
        ...DEFAULTS,
        name: data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        emailNotif: data.emailNotif ?? true,
        driverAlerts: data.driverAlerts ?? true,
        complaintAlerts: data.complaintAlerts ?? true,
        weeklyReport: data.weeklyReport ?? false,
      });
    }).catch((e) => { if (alive) setError(e?.message || "Could not load settings."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const set = (key) => (value) => {
    setS((old) => ({ ...old, [key]: value }));
    setMessage("");
    setError("");
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await api.settings.save({
        fullName: s.name,
        phone: s.phone,
        emailNotif: s.emailNotif,
        driverAlerts: s.driverAlerts,
        complaintAlerts: s.complaintAlerts,
        weeklyReport: s.weeklyReport,
      });
      const data = response?.data ?? response ?? {};
      setS((old) => ({ ...old, name: data.fullName || old.name, email: data.email || old.email, phone: data.phone || old.phone }));
      setMessage(t("Changes saved successfully."));
    } catch (e) {
      setError(e?.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || newPassword.length < 8 || !/[A-Z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError(t("Enter your current password and a new password with at least 8 characters, one uppercase letter and one number."));
      return;
    }
    setPasswordBusy(true);
    setError("");
    setMessage("");
    try {
      await api.auth.changePassword(newPassword, currentPassword);
      setPasswordOpen(false);
      setCurrentPassword("");
      setNewPassword("");
      setMessage(t("Password changed successfully."));
    } catch (e) {
      setError(e?.message || "Password could not be changed.");
    } finally {
      setPasswordBusy(false);
    }
  };

  return (
    <>
      <Topbar placeholder={t("Search…")} />
      <div className="tb">
        <div><h1>{t("Settings")}</h1><div className="sx">{t("Manage your account and preferences")}</div></div>
        <button className="bt" onClick={save} disabled={loading || saving}>{saving ? t("Saving…") : t("Save Changes")}</button>
      </div>

      {loading && <div className="cd" style={{ padding: 12 }}>Loading settings…</div>}
      {error && <div className="cd" role="alert" style={{ padding: 12, color: "#a33" }}>{error}</div>}
      {message && <div className="cd" role="status" style={{ padding: 12 }}>{message}</div>}

      <div className="settings-grid">
        <div className="cd">
          <b>{t("Admin profile")}</b>
          <label className="modal-field"><span>{t("Full name")}</span><input value={s.name} onChange={(e) => set("name")(e.target.value)} /></label>
          <label className="modal-field"><span>{t("Email")}</span><input value={s.email} readOnly aria-readonly="true" /></label>
          <label className="modal-field"><span>{t("Phone number")}</span><input value={s.phone} onChange={(e) => set("phone")(e.target.value)} /></label>
        </div>

        <div className="cd">
          <b>{t("Preferences")}</b>
          <Row title="Email notifications" desc="Saved preference; SMTP email delivery is not configured yet"><Toggle checked={s.emailNotif} onChange={set("emailNotif")} /></Row>
          <Row title="New driver alerts" desc="When a driver applies to join"><Toggle checked={s.driverAlerts} onChange={set("driverAlerts")} /></Row>
          <Row title="Complaint alerts" desc="When a new complaint is filed"><Toggle checked={s.complaintAlerts} onChange={set("complaintAlerts")} /></Row>
          <Row title="Weekly report" desc="Saved preference; weekly report scheduling is not configured yet"><Toggle checked={s.weeklyReport} onChange={set("weeklyReport")} /></Row>
        </div>

        <div className="cd">
          <b>{t("Security")}</b>
          <Row title="Password" desc="Update your administrator password">
            <button className="ac" onClick={() => setPasswordOpen(true)}>{t("Change password")}</button>
          </Row>
          <Row title="Two-factor authentication" desc="This feature is not enabled in the current backend version">
            <span className="sm">Not configured</span>
          </Row>
        </div>
      </div>

      {passwordOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setPasswordOpen(false)}>
          <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="password-title">
            <div className="modal-head"><div><h2 id="password-title">{t("Change password")}</h2><p>{t("Enter your current password and choose a new password")}</p></div><button className="modal-close" onClick={() => setPasswordOpen(false)} aria-label="Close">×</button></div>
            <label className="modal-field"><span>{t("Current password")}</span><input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" /></label>
            <label className="modal-field"><span>{t("New password")}</span><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" /></label>
            <p className="sm">{t("At least 8 characters, one uppercase letter and one number.")}</p>
            <div className="modal-actions"><button className="ac" onClick={() => setPasswordOpen(false)}>{t("Cancel")}</button><button className="bt" onClick={changePassword} disabled={passwordBusy}>{passwordBusy ? t("Saving…") : t("Save")}</button></div>
          </section>
        </div>
      )}
    </>
  );
}

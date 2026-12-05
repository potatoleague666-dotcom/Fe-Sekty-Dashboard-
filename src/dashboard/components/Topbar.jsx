import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { p } from "../config";
import { api } from "../api/client";
import { useLanguage } from "../i18n";

export default function Topbar({ placeholder = "Search…", value, onChange, hideSearch = false }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profile, setProfile] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fs-profile") || "null") || { name: "Admin", email: "admin@fesekty.com", photo: "" }; }
    catch { return { name: "Admin", email: "admin@fesekty.com", photo: "" }; }
  });
  const [presence, setPresence] = useState(() => localStorage.getItem("fs-presence") || "Active");
  const submitSearch = (event) => {
    event.preventDefault();
    if (search.trim()) navigate(p("/riders?q=" + encodeURIComponent(search.trim())));
  };
  const confirmLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try { await api.auth.logout(); } catch (error) { console.error("Logout error:", error); }
    finally { navigate(p("/login"), { replace: true }); setLoggingOut(false); setLogoutOpen(false); }
  };

  return (
    <div className={`tb topbar${hideSearch ? " topbar-no-search" : ""}`}>
      {!hideSearch && (onChange !== undefined ? (
        <input className="se" id="q" placeholder={t(placeholder)} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <form onSubmit={submitSearch} role="search">
          <input className="se" id="q" placeholder={t(placeholder)} value={search} onChange={(e) => setSearch(e.target.value)} aria-label={t("Search…")} />
        </form>
      ))}
      <div className="topbar-actions">
        <Link className="icon-action notification-action" to={p("/notifications")} aria-label={t("Notifications")} title={t("Notifications")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
          <span className="notification-dot" />
        </Link>
        <div className="profile-menu-wrap">
          <button className="profile-trigger" onClick={() => setMenuOpen((v) => !v)} aria-label={t("Admin menu")} aria-expanded={menuOpen}>
            <span className="icon-action profile-action">{profile.photo ? <img src={profile.photo} alt="" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" /></svg>}</span>
            <span className={`presence-label ${presence === "Active" ? "is-active" : "is-offline"}`}><i />{t(presence)}</span>
          </button>
          {menuOpen && <div className="profile-dropdown">
            <button type="button" onClick={() => { const next = presence === "Active" ? "Offline" : "Active"; setPresence(next); localStorage.setItem("fs-presence", next); }}>{t("Set as")} {t(presence === "Active" ? "Offline" : "Active")}</button>
            <button type="button" onClick={() => { setMenuOpen(false); setProfileOpen(true); }}>{t("Edit Profile")}</button>
            <button type="button" onClick={() => { setMenuOpen(false); setLogoutOpen(true); }}>{t("Log Out")}</button>
          </div>}
        </div>
      </div>
      {profileOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setProfileOpen(false)}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="profile-title">
          <div className="modal-head"><div><h2 id="profile-title">{t("Edit Profile")}</h2><p>{t("Update your admin profile")}</p></div><button className="modal-close" onClick={() => setProfileOpen(false)} aria-label={t("Close")}>×</button></div>
          <label className="modal-field"><span>{t("Full name")}</span><input value={profile.name} onChange={(e) => setProfile((v) => ({ ...v, name: e.target.value }))} /></label>
          <label className="modal-field" style={{ marginTop: 12 }}><span>{t("Email")}</span><input type="email" value={profile.email} readOnly aria-readonly="true" /></label>
          <div className="profile-photo-field">
            <span className="profile-photo-preview">{profile.photo ? <img src={profile.photo} alt={t("Profile photo")} /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" /></svg>}</span>
            <div className="profile-photo-actions">
              <label className="ac upload-photo">{t("Upload photo")}<input type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 2 * 1024 * 1024) { window.alert(t("Photo must be 2 MB or less")); e.target.value = ""; return; } const reader = new FileReader(); reader.onload = () => setProfile((v) => ({ ...v, photo: String(reader.result || "") })); reader.readAsDataURL(file); }} /></label>
              {profile.photo && <button type="button" className="ac" onClick={() => setProfile((v) => ({ ...v, photo: "" }))}>{t("Remove photo")}</button>}
              <small>{t("JPG or PNG · Up to 2 MB")}</small>
            </div>
          </div>
          <div className="modal-actions"><button className="ac" onClick={() => setProfileOpen(false)}>{t("Cancel")}</button><button className="bt" onClick={() => { try { localStorage.setItem("fs-profile", JSON.stringify(profile)); setProfileOpen(false); } catch { window.alert(t("Could not save profile photo. Try a smaller image.")); } }}>{t("Save")}</button></div>
        </section>
      </div>}
      {logoutOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setLogoutOpen(false)}>
        <section className="modal-card confirm-card" role="alertdialog" aria-modal="true" aria-labelledby="logout-title">
          <div className="modal-head"><div><h2 id="logout-title">{t("Confirm")}</h2><p>{t("Log Out")}</p></div><button className="modal-close" onClick={() => setLogoutOpen(false)} aria-label={t("Close")}>×</button></div>
          <p className="modal-message">{t("Are you sure?")}</p>
          <div className="modal-actions"><button className="ac" onClick={() => setLogoutOpen(false)}>{t("Cancel")}</button><button className="bt" onClick={confirmLogout} disabled={loggingOut}>{loggingOut ? t("Logging out...") : t("Confirm")}</button></div>
        </section>
      </div>}
    </div>
  );
}

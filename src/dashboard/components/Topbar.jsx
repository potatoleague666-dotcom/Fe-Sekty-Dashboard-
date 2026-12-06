import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { p } from "../config";
import { api } from "../api/client";
import { useLanguage } from "../i18n";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const API_ORIGIN = API_URL.endsWith("/api/v1") ? API_URL.slice(0, -7) : API_URL;
const assetUrl = (value) => !value ? "" : /^https?:\/\//i.test(value) ? value : `${API_ORIGIN}${value.startsWith("/") ? value : `/${value}`}`;

export default function Topbar({ placeholder = "Search…", value, onChange, hideSearch = false }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", photo: "" });
  const [presence, setPresence] = useState("Active");
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let alive = true;
    Promise.all([api.settings.get(), api.notifications.list()])
      .then(([settingsResponse, notificationsResponse]) => {
        if (!alive) return;
        const settings = settingsResponse?.data ?? settingsResponse ?? {};
        const notifications = notificationsResponse?.data ?? notificationsResponse ?? [];
        setProfile({
          name: settings.fullName || "",
          email: settings.email || "",
          phone: settings.phone || "",
          photo: assetUrl(settings.photoUrl),
        });
        setPresence(settings.presence === "Offline" ? "Offline" : "Active");
        setUnreadCount(Array.isArray(notifications) ? notifications.filter((item) => !item.read).length : 0);
      })
      .catch(() => {
        if (alive) setProfileError(t("Could not load administrator profile."));
      });
    return () => { alive = false; };
  }, [t]);

  const submitSearch = (event) => {
    event.preventDefault();
    if (search.trim()) navigate(p("/riders?q=" + encodeURIComponent(search.trim())));
  };

  const togglePresence = async () => {
    const next = presence === "Active" ? "Offline" : "Active";
    try {
      await api.settings.save({ presence: next });
      setPresence(next);
      setMenuOpen(false);
    } catch (error) {
      setProfileError(error?.message || t("Could not update your presence."));
      setProfileOpen(true);
      setMenuOpen(false);
    }
  };

  const confirmLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try { await api.auth.logout(); }
    catch { /* local credentials are cleared in api.auth.logout */ }
    finally {
      navigate(p("/signin"), { replace: true });
      setLoggingOut(false);
      setLogoutOpen(false);
    }
  };

  const saveProfile = async () => {
    if (profileSaving) return;
    setProfileSaving(true);
    setProfileError("");
    setProfileMessage("");
    try {
      const response = await api.settings.save({ fullName: profile.name, phone: profile.phone });
      const data = response?.data ?? response ?? {};
      setProfile((old) => ({ ...old, name: data.fullName || old.name, email: data.email || old.email, phone: data.phone || old.phone }));
      setProfileMessage(t("Profile changes saved."));
      setProfileOpen(false);
    } catch (error) {
      setProfileError(error?.message || t("Could not save administrator profile."));
    } finally {
      setProfileSaving(false);
    }
  };

  const uploadPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setProfileError(t("Choose a JPG, PNG or WebP image no larger than 2 MB."));
      event.target.value = "";
      return;
    }
    setPhotoUploading(true);
    setProfileError("");
    try {
      const response = await api.settings.uploadPhoto(file);
      const data = response?.data ?? response ?? {};
      if (!data.photoUrl) throw new Error(t("The server did not return the uploaded photo URL."));
      setProfile((old) => ({ ...old, photo: assetUrl(data.photoUrl) }));
    } catch (error) {
      setProfileError(error?.message || t("Could not upload profile photo."));
    } finally {
      setPhotoUploading(false);
      event.target.value = "";
    }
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
        <Link className="icon-action notification-action" to={p("/notifications")} aria-label={unreadCount > 0 ? t("Notifications") + " · " + unreadCount + " unread" : t("Notifications")} title={t("Notifications")}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>
          {unreadCount > 0 && <span className="notification-count">{unreadCount > 99 ? "99+" : unreadCount}</span>}
        </Link>
        <div className="profile-menu-wrap">
          <button className="profile-trigger" onClick={() => setMenuOpen((v) => !v)} aria-label={t("Admin menu")} aria-expanded={menuOpen}>
            <span className="icon-action profile-action">{profile.photo ? <img src={profile.photo} alt="" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" /></svg>}</span>
            <span className={`presence-label ${presence === "Active" ? "is-active" : "is-offline"}`}><i />{t(presence)}</span>
          </button>
          {menuOpen && <div className="profile-dropdown">
            <button type="button" onClick={togglePresence}>{t("Set as")} {t(presence === "Active" ? "Offline" : "Active")}</button>
            <button type="button" onClick={() => { setMenuOpen(false); setProfileError(""); setProfileMessage(""); setProfileOpen(true); }}>{t("Edit Profile")}</button>
            <button type="button" onClick={() => { setMenuOpen(false); setLogoutOpen(true); }}>{t("Log Out")}</button>
          </div>}
        </div>
      </div>

      {profileOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setProfileOpen(false)}>
        <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="profile-title">
          <div className="modal-head"><div><h2 id="profile-title">{t("Edit Profile")}</h2><p>{t("Update your administrator profile")}</p></div><button className="modal-close" onClick={() => setProfileOpen(false)} aria-label={t("Close")}>×</button></div>
          <label className="modal-field"><span>{t("Full name")}</span><input value={profile.name} onChange={(e) => setProfile((v) => ({ ...v, name: e.target.value }))} /></label>
          <label className="modal-field" style={{ marginTop: 12 }}><span>{t("Email")}</span><input type="email" value={profile.email} readOnly aria-readonly="true" /></label>
          <label className="modal-field" style={{ marginTop: 12 }}><span>{t("Phone number")}</span><input value={profile.phone} onChange={(e) => setProfile((v) => ({ ...v, phone: e.target.value }))} /></label>
          <div className="profile-photo-field">
            <span className="profile-photo-preview">{profile.photo ? <img src={profile.photo} alt={t("Profile photo")} /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" /></svg>}</span>
            <div className="profile-photo-actions">
              <label className="ac upload-photo">{photoUploading ? t("Uploading…") : t("Upload photo")}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={photoUploading} onChange={uploadPhoto} /></label>
              <small>{t("JPG, PNG or WebP · Up to 2 MB")}</small>
            </div>
          </div>
          {profileError && <p className="api-message api-error" role="alert">{profileError}</p>}
          {profileMessage && <p className="api-message api-success" role="status">{profileMessage}</p>}
          <div className="modal-actions"><button className="ac" onClick={() => setProfileOpen(false)}>{t("Cancel")}</button><button className="bt" onClick={saveProfile} disabled={profileSaving}>{profileSaving ? t("Saving…") : t("Save")}</button></div>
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

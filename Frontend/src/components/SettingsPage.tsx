"use client";

import {useEffect, useState} from "react";
import Icon from "./Icons";
import {api} from "@/lib/api";
import {useCurrency} from "@/lib/CurrencyContext";

type Preferences = {full_name: string; currency: string; language: string; email?: string};

export default function SettingsPage() {
  const activeCurrency = useCurrency();
  const [form, setForm] = useState<Preferences>({
    full_name: "", currency: activeCurrency, language: "English",
  });
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  useEffect(() => {
    api<Preferences>("/settings").then(user => {
      setForm({full_name: user.full_name || "", currency: user.currency || "BDT", language: user.language || "English"});
      setEmail(user.email || "");
    }).catch(reason => setError(reason instanceof Error ? reason.message : "Couldn't load your profile."));
  }, []);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await api<Preferences>("/settings", {method: "PATCH", body: form});
      setForm(result);
      setMessage("Your preferences were saved.");
      window.dispatchEvent(new Event("moneynest-user-updated"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn't save preferences.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setPasswordBusy(true); setPasswordMessage(""); setPasswordError("");
    try {
      const result = await api<{message: string}>("/auth/change-password", {
        method: "POST", body: {current_password: currentPassword, new_password: newPassword},
      });
      setPasswordMessage(result.message);
      setCurrentPassword("");
      setNewPassword("");
    } catch (reason) {
      setPasswordError(reason instanceof Error ? reason.message : "Password could not be updated.");
    } finally {
      setPasswordBusy(false);
    }
  }

  return <div className="module-page">
    <div className="page-heading-row">
      <div><div className="eyebrow">MAKE THIS SPACE YOUR OWN</div>
        <h1>Settings</h1>
        <p className="page-subtitle">Your profile, security, and MoneyNest preferences in one place.</p>
      </div>
    </div>
    <div className="settings-layout">
      <div className="settings-primary">
        <section className="panel settings-panel">
          <div className="settings-intro">
            <span className="settings-icon"><Icon name="user" size={21}/></span>
            <div><h2>Personal details</h2><p>How you appear across your MoneyNest workspace.</p></div>
          </div>
          <form className="record-form settings-form" onSubmit={save}>
            <label>Full name
              <input value={form.full_name} onChange={event => setForm({...form, full_name: event.target.value})}
                minLength={2} maxLength={120} required/>
            </label>
            <label>Email address
              <input value={email} disabled aria-describedby="email-help"/>
              <small className="field-help" id="email-help">Your email address is linked to your account.</small>
            </label>
            <label>Account currency
              <select value={form.currency} onChange={event => setForm({...form, currency: event.target.value})}>
                <option value="BDT">Bangladeshi Taka (BDT · ৳)</option>
                <option value="USD">US Dollar (USD · $)</option>
                <option value="EUR">Euro (EUR · €)</option>
              </select>
              <small className="field-help">To protect historical amounts, currency can only change before you add financial records. No FX conversion is performed.</small>
            </label>
            <label>Language preference
              <select value={form.language} onChange={event => setForm({...form, language: event.target.value})}>
                <option value="English">English</option>
                <option value="বাংলা">বাংলা</option>
              </select>
              <small className="field-help">Your language preference is saved. The interface currently displays in English.</small>
            </label>
            {error && <div className="inline-alert error-alert" role="alert">{error}</div>}
            {message && <div className="inline-alert success-alert" role="status">{message}</div>}
            <div className="settings-save-row">
              <button className="button button-primary" disabled={busy}>
                <Icon name="check" size={17}/> {busy ? "Saving…" : "Save preferences"}
              </button>
            </div>
          </form>
        </section>
        <section className="panel settings-panel">
          <div className="settings-intro">
            <span className="settings-icon"><Icon name="shield" size={21}/></span>
            <div><h2>Account security</h2><p>Change your password to keep your account protected.</p></div>
          </div>
          <form className="record-form settings-form" onSubmit={changePassword}>
            <label>Current password
              <input type="password" autoComplete="current-password" value={currentPassword}
                onChange={event => setCurrentPassword(event.target.value)} required/>
            </label>
            <label>New password
              <input type="password" autoComplete="new-password" minLength={8}
                value={newPassword} onChange={event => setNewPassword(event.target.value)} required/>
              <small className="field-help">Use at least 8 characters. Changing your password signs out other sessions.</small>
            </label>
            {passwordError && <div className="inline-alert error-alert" role="alert">{passwordError}</div>}
            {passwordMessage && <div className="inline-alert success-alert" role="status">{passwordMessage}</div>}
            <div className="settings-save-row">
              <button className="button button-primary" disabled={passwordBusy}>
                <Icon name="lock" size={17}/>{passwordBusy ? "Updating…" : "Update password"}
              </button>
            </div>
          </form>
        </section>
      </div>
      <aside className="settings-aside">
        <section className="panel settings-aside-card">
          <div className="settings-aside-icon"><Icon name="shield" size={23}/></div>
          <h3>Built around your privacy.</h3>
          <p>MoneyNest keeps records scoped to your account. Your browser session is protected by an HttpOnly cookie.</p>
          <div className="settings-check"><Icon name="check" size={16}/> Private finance records</div>
          <div className="settings-check"><Icon name="check" size={16}/> Protected sign-in session</div>
          <div className="settings-check"><Icon name="check" size={16}/> Optional AI integration</div>
        </section>
        <section className="settings-aside-note">
          <Icon name="info" size={19}/>
          <p>MoneyNest is a personal tracking tool. Balances reflect your own entries, not bank connections.</p>
        </section>
      </aside>
    </div>
  </div>;
}

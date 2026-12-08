"use client";

import {useEffect, useState, type FormEvent, type ReactNode} from "react";
import Link from "next/link";
import {useRouter, useSearchParams} from "next/navigation";
import Icon from "./Icons";
import {api} from "@/lib/api";

export type AuthMode = "login" | "register" | "forgot" | "reset";

type FormFieldProps = {
  id: string;
  label: string;
  icon: string;
  type?: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  right?: ReactNode;
};

function Field({
  id, label, icon, type = "text", value, placeholder,
  onChange, autoComplete, minLength, maxLength, right,
}: FormFieldProps) {
  return <div className="circuit-field">
    <label htmlFor={id}>{label}</label>
    <div className="circuit-field-control">
      <Icon name={icon} size={18}/>
      <input id={id} type={type} value={value}
        onChange={event => onChange(event.currentTarget.value)}
        placeholder={placeholder} autoComplete={autoComplete}
        minLength={minLength} maxLength={maxLength} required/>
      {right}
    </div>
  </div>;
}

function Brand() {
  return <Link href="/login" className="circuit-brand" aria-label="MoneyNest, go to sign in">
    <span className="circuit-brand-symbol" aria-hidden="true"><span/></span>
    <span>money<b>nest</b></span>
  </Link>;
}

function CircuitBackdrop() {
  return <svg className="circuit-background" viewBox="0 0 1440 900"
    preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
    <g className="circuit-traces" strokeWidth="1.2" strokeLinejoin="round">
      <path d="M0 196H158L215 253H345"/>
      <path d="M0 271H98L152 325H292"/>
      <path d="M0 556H184L260 484H352"/>
      <path d="M0 710H130L196 644H326"/>
      <path d="M0 816H232L279 769H390"/>
      <path d="M1440 195H1274L1211 259H1114"/>
      <path d="M1440 323H1293L1238 379H1100"/>
      <path d="M1440 542H1299L1251 494H1138"/>
      <path d="M1440 686H1326L1258 620H1151"/>
      <path d="M1440 793H1202L1130 725H1032"/>
      <path d="M192 0V104L242 155H409"/>
      <path d="M1179 0V89L1112 155H1010"/>
      <path d="M232 900V833L279 786"/>
      <path d="M1226 900V823L1150 744"/>
    </g>
    <g className="circuit-nodes">
      <circle cx="158" cy="196" r="4"/>
      <circle cx="98" cy="271" r="3.5"/>
      <circle cx="184" cy="556" r="4.3"/>
      <circle cx="130" cy="710" r="3.5"/>
      <circle cx="279" cy="769" r="3"/>
      <circle cx="1274" cy="195" r="4"/>
      <circle cx="1293" cy="323" r="3.5"/>
      <circle cx="1251" cy="494" r="4"/>
      <circle cx="1326" cy="686" r="4"/>
      <circle cx="1130" cy="725" r="3"/>
      <circle cx="242" cy="155" r="3"/>
      <circle cx="1112" cy="155" r="3.5"/>
    </g>
    <g className="circuit-nodes circuit-nodes--pulse">
      <circle cx="158" cy="196" r="6"/>
      <circle cx="1251" cy="494" r="6"/>
      <circle cx="1326" cy="686" r="5"/>
    </g>
  </svg>;
}

function Story({mode}: {mode: AuthMode}) {
  const isRegister = mode === "register";
  const isForgot = mode === "forgot" || mode === "reset";
  const title = isRegister ? "CREATE YOUR ACCOUNT" : isForgot ? "YOU'RE IN GOOD HANDS" : "WELCOME BACK";
  const description = isRegister
    ? "Start a clearer way to manage your money. Your personal workspace is just a few details away."
    : isForgot
      ? "A secure reset helps you get right back to your plans, spending` and savings."
      : "One place for your money, your goals and everything you're working toward.";
  return <aside className="circuit-story" aria-label="MoneyNest welcome panel">
    <div className="circuit-story-inner">
      <span className="circuit-story-label">{isRegister ? "YOUR NEXT CHAPTER BEGIN HERE" :
        isForgot ? "RECOVER YOUR ACCOUNT" : "MONEYNEST"}</span>
      <div className="circuit-story-orbit" aria-hidden="true">
        <span className="circuit-orbit-inner"><Icon name={isForgot ? "shield" : "target"} size={31}/></span>
      </div>
      <h2 key={`story-${mode}`}>{title}</h2>
      <p>{description}</p>
      <div className="circuit-story-divider"/>
      <span className="circuit-story-foot">
        <Icon name="shield" size={16}/> YOUR FINANCES, YOUR SPACE
      </span>
      {isRegister ? <Link href="/login" className="circuit-story-link">Already have an account? <b>Sign in ↗</b></Link>
      : isForgot ? <Link href="/login" className="circuit-story-link">Remembered your password? <b>Sign in ↗</b></Link>
      : <Link href="/register" className="circuit-story-link">New to MoneyNest? <b>Join us ↗</b></Link>}
    </div>
  </aside>;
}

export default function AuthForm({mode}: {mode: AuthMode}) {
  const router = useRouter();
  const query = useSearchParams();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [name, setName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState(query.get("token") || "");
  const [visiblePassword, setVisiblePassword] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    setError("");
    setMessage("");
    setBusy(false);
  }, [mode]);

  useEffect(() => {
    const suppliedToken = query.get("token");
    if (suppliedToken) setResetToken(suppliedToken);
  }, [query]);

  const isRegister = mode === "register";
  const isRecovery = mode === "forgot" || mode === "reset";

  function visibility(key: string) {
    return <button type="button" className="circuit-password-toggle"
      aria-label={`${visiblePassword[key] ? "Hide" : "Show"} ${key} password`}
      aria-pressed={Boolean(visiblePassword[key])}
      onClick={() => setVisiblePassword(previous => ({...previous, [key]: !previous[key]}))}>
      {visiblePassword[key] ? "HIDE" : "SHOW"}
    </button>;
  }

  async function submit(event: FormEvent<HTMLFormElement>, requested: AuthMode) {
    event.preventDefault();
    if (busy || mode !== requested) return;
    if (requested === "reset" && resetPassword !== confirmPassword) {
      setError("Your passwords don't match. Please try again.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (requested === "login") {
        await api("/auth/login", {
          method: "POST",
          body: {email: loginEmail.trim(), password: loginPassword},
        });
        router.replace("/dashboard");
        router.refresh();
      } else if (requested === "register") {
        await api("/auth/register", {
          method: "POST",
          body: {full_name: name.trim(), email: registerEmail.trim(), password: registerPassword},
        });
        router.replace("/dashboard");
        router.refresh();
      } else if (requested === "forgot") {
        const result = await api<{message: string}>("/auth/forgot-password", {
          method: "POST", body: {email: recoveryEmail.trim()},
        });
        setMessage(result.message || "If your email is registered, a reset link will be sent.");
      } else {
        const result = await api<{message: string}>("/auth/reset-password", {
          method: "POST", body: {token: resetToken.trim(), password: resetPassword},
        });
        setMessage(result.message || "Your password has been updated.");
        setResetPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const alert = error ? <div className="circuit-alert circuit-alert--error" role="alert">
    <Icon name="info" size={18}/><span>{error}</span>
  </div> : null;

  const success = message && isRecovery ? <div className="circuit-success" role="status">
    <div className="circuit-success-icon"><Icon name="check" size={29}/></div>
    <h3>{mode === "forgot" ? "Check your inbox." : "Password updated."}</h3>
    <p>{message}</p>
    {mode === "forgot" && <p className="circuit-success-note">
      Check your spam folder too. Email delivery requires a configured mail service.
    </p>}
    <Link className="circuit-primary" href="/login"><span>Back to sign in</span><span aria-hidden="true">↗</span></Link>
    {mode === "forgot" && <button className="circuit-try-again" type="button"
      onClick={() => {setMessage("");setError("");}}>
      Use a different email
    </button>}
  </div> : null;

  const loginPanel = <section className="circuit-form-side circuit-form-side--left"
    aria-hidden={isRegister} inert={isRegister}
    aria-label={mode === "forgot" ? "Recover your account" : mode === "reset" ? "Set new password" : "Sign in"}>
    <div className="circuit-form-inner">
      {isRecovery ? <>
        <span className="circuit-overline">SECURE ACCESS / {mode === "forgot" ? "RECOVERY" : "NEW PASSWORD"}</span>
        <h1>{mode === "forgot" ? "Forgot password?" : "Create a new password."}</h1>
        <p className="circuit-form-intro">{mode === "forgot"
          ? "Enter your email address and we'll help you get back in."
          : "Set a new password for your MoneyNest account."}</p>
        {success || <form onSubmit={event => void submit(event, mode)} className="circuit-form" aria-busy={busy}>
          {mode === "forgot" ? <>
            <Field id="mn-recovery-email" label="EMAIL ADDRESS" icon="mail" type="email"
              value={recoveryEmail} onChange={setRecoveryEmail} placeholder="you@example.com"
              autoComplete="email" maxLength={254}/>
            <p className="circuit-form-hint">For your privacy, the confirmation will not reveal whether an account exists.</p>
          </> : <>
            <Field id="mn-new-password" label="NEW PASSWORD" icon="lock"
              type={visiblePassword["new"] ? "text" : "password"}
              value={resetPassword} onChange={setResetPassword} placeholder="At least 8 characters"
              autoComplete="new-password" minLength={8} maxLength={256} right={visibility("new")}/>
            <Field id="mn-confirm-password" label="CONFIRM PASSWORD" icon="lock"
              type={visiblePassword["confirm"] ? "text" : "password"}
              value={confirmPassword} onChange={setConfirmPassword} placeholder="Repeat password"
              autoComplete="new-password" minLength={8} maxLength={256} right={visibility("confirm")}/>
            {!query.get("token") && <Field id="mn-reset-token" label="RESET TOKEN" icon="shield"
              value={resetToken} onChange={setResetToken} placeholder="Paste the token from your email"
              autoComplete="off"/>}
          </>}
          {alert}
          <button className="circuit-primary" type="submit" disabled={busy}>
            {busy ? <span className="circuit-spinner"/> : null}
            <span>{busy ? "Working…" : mode === "forgot" ? "Send reset link" : "Update password"}</span>
            {!busy && <span aria-hidden="true">↗</span>}
          </button>
        </form>}
        <Link href="/login" className="circuit-form-footer-link">← Back to login</Link>
      </> : <>
        <span className="circuit-overline">MONEYNEST / ACCOUNT ACCESS</span>
        <h1>Login</h1>
        <p className="circuit-form-intro">Good to have you back. Your financial picture is ready.</p>
        {query.get("expired") === "1" && <div className="circuit-alert circuit-alert--info" role="status">Your session expired. Please sign in again.</div>}
        <form className="circuit-form" onSubmit={event => void submit(event, "login")} aria-busy={busy}>
          <Field id="mn-login-email" label="EMAIL ADDRESS" icon="mail" type="email"
            value={loginEmail} onChange={setLoginEmail} placeholder="you@example.com" autoComplete="email" maxLength={254}/>
          <Field id="mn-login-password" label="PASSWORD" icon="lock"
            type={visiblePassword["login"] ? "text" : "password"}
            value={loginPassword} onChange={setLoginPassword} placeholder="Enter your password"
            autoComplete="current-password" right={visibility("login")}/>
          <div className="circuit-form-options">
            <span><Icon name="shield" size={14}/> Secure sign in</span>
            <Link href="/forgot-password">Forgot password?</Link>
          </div>
          {alert}
          <button className="circuit-primary" type="submit" disabled={busy}>
            {busy ? <span className="circuit-spinner"/> : null}
            <span>{busy ? "Signing in…" : "Login to MoneyNest"}</span>
            {!busy && <span aria-hidden="true">↗</span>}
          </button>
        </form>
        <p className="circuit-form-footer-link">Don't have an account? <Link href="/register">Sign up ↗</Link></p>
      </>}
    </div>
  </section>;

  const registerPanel = <section className="circuit-form-side circuit-form-side--right"
    aria-label="Create an account" aria-hidden={!isRegister} inert={!isRegister}>
    <div className="circuit-form-inner">
      <span className="circuit-overline">MONEYNEST / A FRESH START</span>
      <h1>Sign Up</h1>
      <p className="circuit-form-intro">Make space for better money habits. Start with the essentials.</p>
      <form className="circuit-form" onSubmit={event => void submit(event, "register")} aria-busy={busy}>
        <Field id="mn-register-name" label="FULL NAME" icon="user"
          value={name} onChange={setName} placeholder="Your full name"
          autoComplete="name" minLength={2} maxLength={120}/>
        <Field id="mn-register-email" label="EMAIL ADDRESS" icon="mail" type="email"
          value={registerEmail} onChange={setRegisterEmail} placeholder="you@example.com"
          autoComplete="email" maxLength={254}/>
        <Field id="mn-register-password" label="PASSWORD" icon="lock"
          type={visiblePassword["register"] ? "text" : "password"}
          value={registerPassword} onChange={setRegisterPassword}
          placeholder="At least 8 characters" autoComplete="new-password"
          minLength={8} maxLength={256} right={visibility("register")}/>
        <div className="circuit-form-hint"><Icon name="shield" size={15}/> At least 8 characters. Use a password unique to this account.</div>
        {alert}
        <button className="circuit-primary" type="submit" disabled={busy}>
          {busy ? <span className="circuit-spinner"/> : null}
          <span>{busy ? "Creating account…" : "Create my account"}</span>
          {!busy && <span aria-hidden="true">↗</span>}
        </button>
      </form>
      <p className="circuit-form-footer-link">Already have an account? <Link href="/login">Login ↗</Link></p>
    </div>
  </section>;

  return <main className={`circuit-auth circuit-auth--${mode}`}>
    <CircuitBackdrop/>
    <div className="circuit-auth-shell">
      
      <div className="circuit-card">
        {loginPanel}
        {registerPanel}
        <div className="circuit-story-panel"><Story mode={mode}/></div>
      </div>
      <div className="circuit-below">
        <span><Icon name="shield" size={15}/> PRIVATE ACCOUNT ACCESS</span>
        <span>© {new Date().getFullYear()} MONEYNEST</span>
      </div>
    </div>
  </main>;
}

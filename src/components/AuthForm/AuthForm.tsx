"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authContent } from "@/content/auth";
import styles from "./AuthForm.module.css";

type AuthMode = "signup" | "login";

function AuthHeader() {
  return (
    <header className={styles.topBar}>
      <Link
        href="/"
        className={styles.logoLink}
        aria-label={authContent.backHomeAria}
      >
        {authContent.brandLogo}
      </Link>
    </header>
  );
}

const modeTabs: Array<{ id: AuthMode; label: string }> = [
  { id: "signup", label: authContent.signupTab },
  { id: "login", label: authContent.loginTab },
];

function ModeTabs({
  mode,
  onSelect,
}: {
  mode: AuthMode;
  onSelect: (next: AuthMode) => void;
}) {
  return (
    <div
      className={styles.tabRow}
      role="tablist"
      aria-label={authContent.modeNavAria}
    >
      {modeTabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={mode === tab.id}
          className={
            mode === tab.id
              ? `${styles.tabBtn} ${styles.tabBtnActive}`
              : styles.tabBtn
          }
          onClick={() => onSelect(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function SignupChecks() {
  const [isAdult, setIsAdult] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  return (
    <div className={styles.checkGroup}>
      <label className={styles.checkRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={isAdult}
          onChange={(e) => setIsAdult(e.target.checked)}
          required
        />
        <span>{authContent.ageLabel}</span>
      </label>
      <label className={styles.checkRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          required
        />
        <span>{authContent.termsLabel}</span>
      </label>
    </div>
  );
}

function AuthSwitch({
  mode,
  onSwitch,
}: {
  mode: AuthMode;
  onSwitch: (next: AuthMode) => void;
}) {
  const isLogin = mode === "login";
  return (
    <p className={styles.switchRow}>
      <span>
        {isLogin
          ? authContent.switchToSignupPrompt
          : authContent.switchToLoginPrompt}
      </span>{" "}
      <button
        type="button"
        className={styles.switchBtn}
        onClick={() => onSwitch(isLogin ? "signup" : "login")}
      >
        {isLogin
          ? authContent.switchToSignupLink
          : authContent.switchToLoginLink}
      </button>
    </p>
  );
}

function CodeField({
  code,
  codeSent,
  onCodeChange,
  onSendCode,
}: {
  code: string;
  codeSent: boolean;
  onCodeChange: (val: string) => void;
  onSendCode: () => void;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor="auth-code" className={styles.label}>
        {authContent.codeLabel}
      </label>
      <div className={styles.codeRow}>
        <input
          id="auth-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          className={styles.input}
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          required
        />
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={onSendCode}
        >
          {codeSent ? authContent.resendCodeBtn : authContent.sendCodeBtn}
        </button>
      </div>
    </div>
  );
}

function ContactField({
  contact,
  onContactChange,
}: {
  contact: string;
  onContactChange: (val: string) => void;
}) {
  return (
    <div className={styles.field}>
      <label htmlFor="auth-contact" className={styles.label}>
        {authContent.contactLabel}
      </label>
      <input
        id="auth-contact"
        type="text"
        autoComplete="username"
        className={styles.input}
        value={contact}
        onChange={(e) => onContactChange(e.target.value)}
        required
      />
    </div>
  );
}

function AuthFormFields({ mode }: { mode: AuthMode }) {
  const [contact, setContact] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [notice, setNotice] = useState("");
  const isSignup = mode === "signup";

  const handleSendCode = () => {
    setCodeSent(true);
    setNotice(authContent.codeSentNotice);
  };
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNotice(authContent.submitNotice);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <ContactField contact={contact} onContactChange={setContact} />
      <CodeField
        code={code}
        codeSent={codeSent}
        onCodeChange={setCode}
        onSendCode={handleSendCode}
      />
      {isSignup ? <SignupChecks /> : null}
      {notice ? (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      ) : null}
      <button type="submit" className={styles.primaryBtn}>
        {isSignup ? authContent.signupSubmit : authContent.loginSubmit}
      </button>
    </form>
  );
}

export function AuthForm() {
  const [mode, setMode] = useState<AuthMode>("signup");
  const isSignup = mode === "signup";

  useEffect(() => {
    document.title = isSignup
      ? authContent.signupPageTitle
      : authContent.loginPageTitle;
  }, [isSignup]);

  return (
    <div className={styles.page}>
      <AuthHeader />
      <main className={styles.main}>
        <div className={styles.card}>
          <ModeTabs mode={mode} onSelect={setMode} />
          <h1 className={styles.heading}>
            {isSignup ? authContent.signupHeading : authContent.loginHeading}
          </h1>
          {!isSignup ? (
            <p className={styles.subtitle}>{authContent.loginSubtitle}</p>
          ) : null}
          <AuthFormFields key={mode} mode={mode} />
          <AuthSwitch mode={mode} onSwitch={setMode} />
        </div>
      </main>
    </div>
  );
}

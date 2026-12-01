"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { authContent } from "@/content/auth";
import styles from "./AuthForm.module.css";

interface AuthFormProps {
  mode: "login" | "signup";
}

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

function AuthSwitch({ mode }: { mode: "login" | "signup" }) {
  const isLogin = mode === "login";
  return (
    <p className={styles.switchRow}>
      <span>
        {isLogin
          ? authContent.switchToSignupPrompt
          : authContent.switchToLoginPrompt}
      </span>{" "}
      <Link href={isLogin ? "/signup" : "/login"} className={styles.switchLink}>
        {isLogin
          ? authContent.switchToSignupLink
          : authContent.switchToLoginLink}
      </Link>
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
          placeholder={authContent.codePlaceholder}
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
        placeholder={authContent.contactPlaceholder}
        value={contact}
        onChange={(e) => onContactChange(e.target.value)}
        required
      />
    </div>
  );
}

function AuthFormFields({ mode }: AuthFormProps) {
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

export function AuthForm({ mode }: AuthFormProps) {
  const isSignup = mode === "signup";
  return (
    <div className={styles.page}>
      <AuthHeader />
      <main className={styles.main}>
        <div className={styles.card}>
          <h1 className={styles.heading}>
            {isSignup ? authContent.signupHeading : authContent.loginHeading}
          </h1>
          <p className={styles.subtitle}>
            {isSignup ? authContent.signupSubtitle : authContent.loginSubtitle}
          </p>
          <AuthFormFields mode={mode} />
          <AuthSwitch mode={mode} />
        </div>
      </main>
    </div>
  );
}

"use client";

import { authContent } from "@/content/auth";
import { shouldShowEmailError } from "./authClient";
import styles from "./AuthForm.module.css";

export function ContactField({
  contact,
  onContactChange,
}: {
  contact: string;
  onContactChange: (val: string) => void;
}) {
  const showEmailError = shouldShowEmailError(contact);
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
        onBlur={() => onContactChange(contact.trim())}
        aria-invalid={showEmailError || undefined}
        aria-describedby={showEmailError ? "auth-contact-error" : undefined}
        autoFocus
        required
      />
      {showEmailError ? (
        <p id="auth-contact-error" className={styles.fieldError} role="alert">
          {authContent.invalidEmailInline}
        </p>
      ) : null}
    </div>
  );
}

interface CodeFieldProps {
  code: string;
  codeSent: boolean;
  sendCodeDisabled?: boolean;
  expiryLabel?: string;
  onCodeChange: (val: string) => void;
  onSendCode: () => void;
}

export function CodeField({
  code,
  codeSent,
  sendCodeDisabled,
  expiryLabel,
  onCodeChange,
  onSendCode,
}: CodeFieldProps) {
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
          onBlur={() => onCodeChange(code.trim())}
          required
        />
        <button
          type="button"
          className={styles.secondaryBtn}
          disabled={sendCodeDisabled}
          onClick={onSendCode}
        >
          {codeSent ? authContent.resendCodeBtn : authContent.sendCodeBtn}
        </button>
      </div>
      {expiryLabel ? <p className={styles.notice}>{expiryLabel}</p> : null}
    </div>
  );
}

export function SignupChecks({
  isAdult,
  acceptedTerms,
  onAdultChange,
  onTermsChange,
}: {
  isAdult: boolean;
  acceptedTerms: boolean;
  onAdultChange: (v: boolean) => void;
  onTermsChange: (v: boolean) => void;
}) {
  return (
    <div className={styles.checkGroup}>
      <label className={styles.checkRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={isAdult}
          onChange={(e) => onAdultChange(e.target.checked)}
          required
        />
        <span>{authContent.ageLabel}</span>
      </label>
      <label className={styles.checkRow}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={acceptedTerms}
          onChange={(e) => onTermsChange(e.target.checked)}
          required
        />
        <span>{authContent.termsLabel}</span>
      </label>
    </div>
  );
}

export function StatusNotice({ notice }: { notice: string }) {
  return (
    <div role="status" aria-live="polite" aria-atomic="true">
      {notice ? <p className={styles.notice}>{notice}</p> : null}
    </div>
  );
}

export function SubmitButton({
  disabled,
  label,
}: {
  disabled: boolean;
  label: string;
}) {
  return (
    <button type="submit" className={styles.primaryBtn} disabled={disabled}>
      {label}
    </button>
  );
}

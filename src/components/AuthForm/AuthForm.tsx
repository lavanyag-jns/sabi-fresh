"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { authContent } from "@/content/auth";
import {
  fetchMe,
  formatCodeNotice,
  isValidCode,
  isValidContact,
  normalizeField,
  postAuth,
  postLogout,
  postSendCode,
  type AuthUser,
} from "./authClient";
import {
  CodeField,
  ContactField,
  SignupChecks,
  StatusNotice,
  SubmitButton,
} from "./AuthFields";
import { ModeTabs, type AuthMode } from "./ModeTabs";
import { useCodeExpiryTimer, useRetryCooldown } from "./useRetryCooldown";
import styles from "./AuthForm.module.css";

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

function SignedInCard({
  user,
  onLogout,
}: {
  user: AuthUser;
  onLogout: () => void;
}) {
  return (
    <div className={styles.card}>
      <h1 className={styles.heading}>{authContent.signedInHeading}</h1>
      <p className={styles.subtitle}>
        {authContent.signedInLabel} {user.contact}
      </p>
      <button type="button" className={styles.primaryBtn} onClick={onLogout}>
        {authContent.logoutBtn}
      </button>
      <Link href="/" className={styles.secondaryBtn}>
        {authContent.backHomeLink}
      </Link>
    </div>
  );
}

const INITIAL_FORM = {
  contact: "",
  code: "",
  isAdult: false,
  acceptedTerms: false,
};

function canSubmitForm(form: typeof INITIAL_FORM, isSignup: boolean): boolean {
  const validInputs = isValidContact(form.contact) && isValidCode(form.code);
  if (!isSignup) return validInputs;
  return validInputs && form.isAdult && form.acceptedTerms;
}

function submitAuthForm(form: typeof INITIAL_FORM, isSignup: boolean) {
  const normalized = {
    contact: normalizeField(form.contact),
    code: normalizeField(form.code),
  };
  const url = isSignup ? "/api/auth/signup" : "/api/auth/login";
  const body = isSignup ? { ...form, ...normalized } : normalized;
  return { normalized, promise: postAuth(url, body) };
}

async function runSendCode(
  contact: string,
  mode: AuthMode,
  cooldown: ReturnType<typeof useRetryCooldown>,
  expiry: ReturnType<typeof useCodeExpiryTimer>
): Promise<{ sent: boolean; notice: string }> {
  const res = await postSendCode(contact, mode);
  if (!res.ok) {
    return {
      sent: false,
      notice: cooldown.applyFailure("code", res.message, res.retryAfterSeconds),
    };
  }
  cooldown.clear();
  expiry.start(res.expiresInSeconds);
  return { sent: true, notice: formatCodeNotice(res.message, res.devCode) };
}

async function runAuthSubmit(
  form: typeof INITIAL_FORM,
  isSignup: boolean,
  cooldown: ReturnType<typeof useRetryCooldown>,
  onAuthenticated: (user: AuthUser) => void
): Promise<{ normalized: { contact: string; code: string }; notice?: string }> {
  const { normalized, promise } = submitAuthForm(form, isSignup);
  const res = await promise;
  if (res.ok && res.user) {
    onAuthenticated(res.user);
    return { normalized };
  }
  const err = res.error ?? authContent.serverError;
  return {
    normalized,
    notice: cooldown.applyFailure("submit", err, res.retryAfterSeconds),
  };
}

function useAuthFormState(
  mode: AuthMode,
  onAuthenticated: (user: AuthUser) => void
) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [codeSent, setCodeSent] = useState(false);
  const [notice, setNotice] = useState("");
  const cooldown = useRetryCooldown();
  const expiry = useCodeExpiryTimer();
  const isSignup = mode === "signup";
  const update = (patch: Partial<typeof form>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  const handleSendCode = async () => {
    const contact = normalizeField(form.contact);
    update({ contact });
    const out = await runSendCode(contact, mode, cooldown, expiry);
    if (out.sent) setCodeSent(true);
    setNotice(out.notice);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const out = await runAuthSubmit(form, isSignup, cooldown, onAuthenticated);
    update(out.normalized);
    if (out.notice !== undefined) setNotice(out.notice);
  };

  return {
    form,
    update,
    codeSent,
    isSignup,
    canSubmit: canSubmitForm(form, isSignup) && !cooldown.isSubmitCooling,
    notice: cooldown.notice || notice,
    expiryLabel: expiry.label,
    isCodeCooling: cooldown.isCodeCooling,
    handleSendCode,
    handleSubmit,
  };
}

interface AuthFormFieldsProps {
  mode: AuthMode;
  onAuthenticated: (user: AuthUser) => void;
}

function AuthFormFields({ mode, onAuthenticated }: AuthFormFieldsProps) {
  const s = useAuthFormState(mode, onAuthenticated);
  const f = s.form;
  return (
    <form
      className={styles.form}
      aria-labelledby="auth-heading"
      onSubmit={s.handleSubmit}
    >
      <ContactField
        contact={f.contact}
        onContactChange={(contact) => s.update({ contact })}
      />
      <CodeField
        code={f.code}
        codeSent={s.codeSent}
        sendCodeDisabled={s.isCodeCooling}
        expiryLabel={s.expiryLabel}
        onCodeChange={(code) => s.update({ code })}
        onSendCode={s.handleSendCode}
      />
      {s.isSignup ? (
        <SignupChecks
          isAdult={f.isAdult}
          acceptedTerms={f.acceptedTerms}
          onAdultChange={(isAdult) => s.update({ isAdult })}
          onTermsChange={(acceptedTerms) => s.update({ acceptedTerms })}
        />
      ) : null}
      <StatusNotice notice={s.notice} />
      <SubmitButton
        disabled={!s.canSubmit}
        label={s.isSignup ? authContent.signupSubmit : authContent.loginSubmit}
      />
    </form>
  );
}

function AuthCard({
  mode,
  onSelectMode,
  onAuthenticated,
}: {
  mode: AuthMode;
  onSelectMode: (next: AuthMode) => void;
  onAuthenticated: (user: AuthUser) => void;
}) {
  const isSignup = mode === "signup";
  return (
    <div className={styles.card}>
      <ModeTabs mode={mode} onSelect={onSelectMode} />
      <div
        id="auth-tabpanel"
        role="tabpanel"
        aria-labelledby={`auth-tab-${mode}`}
        className={styles.panel}
      >
        <h1 id="auth-heading" className={styles.heading}>
          {isSignup ? authContent.signupHeading : authContent.loginHeading}
        </h1>
        {!isSignup ? (
          <p className={styles.subtitle}>{authContent.loginSubtitle}</p>
        ) : null}
        <AuthFormFields
          key={mode}
          mode={mode}
          onAuthenticated={onAuthenticated}
        />
      </div>
      <AuthSwitch mode={mode} onSwitch={onSelectMode} />
    </div>
  );
}

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signup");
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    void fetchMe().then(setUser);
  }, []);

  useEffect(() => {
    document.title =
      mode === "signup"
        ? authContent.signupPageTitle
        : authContent.loginPageTitle;
  }, [mode]);

  const handleAuthenticated = (authenticatedUser: AuthUser) => {
    setUser(authenticatedUser);
    router.push("/dashboard");
  };

  const handleLogout = async () => {
    await postLogout();
    setUser(null);
  };

  return (
    <div className={styles.page}>
      <AuthHeader />
      <main className={styles.main}>
        {user ? (
          <SignedInCard user={user} onLogout={handleLogout} />
        ) : (
          <AuthCard
            mode={mode}
            onSelectMode={setMode}
            onAuthenticated={handleAuthenticated}
          />
        )}
      </main>
    </div>
  );
}

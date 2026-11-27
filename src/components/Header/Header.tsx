"use client";

import Link from "next/link";
import { useState } from "react";
import { navContent } from "@/content/nav";
import styles from "./Header.module.css";

function Logo() {
  return (
    <Link href="/" className={styles.logoLink}>
      <svg
        width="64"
        height="28"
        viewBox="0 0 64 28"
        className={styles.logoSvg}
        aria-hidden="true"
      >
        <text x="0" y="22" fontSize="24" fontWeight="bold" fill="currentColor">
          {navContent.logo}
        </text>
      </svg>
      <span className={styles.srOnly}>{navContent.logo}</span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const items = [
    { href: "/pricing", label: navContent.pricing },
    { href: "/testimonials", label: navContent.testimonials },
    { href: "/about", label: navContent.about },
    { href: "/faq", label: navContent.faq },
  ];
  return (
    <>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={styles.navLink}
          onClick={onNavigate}
        >
          {item.label}
        </Link>
      ))}
    </>
  );
}

function AuthButtons({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <Link href="/login" className={styles.loginBtn} onClick={onNavigate}>
        {navContent.login}
      </Link>
      <Link href="/signup" className={styles.signupBtn} onClick={onNavigate}>
        {navContent.signup}
      </Link>
    </>
  );
}

function MenuToggleButton({
  isOpen,
  onToggle,
}: {
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className={styles.menuToggle}
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-label={isOpen ? navContent.closeMenu : navContent.openMenu}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <line x1="3" y1="6" x2="21" y2="6" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <line x1="3" y1="18" x2="21" y2="18" />
      </svg>
    </button>
  );
}

function MobileDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <nav
      className={isOpen ? styles.mobileDrawer : styles.mobileDrawerHidden}
      aria-label={navContent.mobileNavAria}
    >
      <NavLinks onNavigate={onClose} />
      <div className={styles.mobileAuth}>
        <AuthButtons onNavigate={onClose} />
      </div>
    </nav>
  );
}

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <header className={styles.header}>
      <Logo />
      <nav className={styles.desktopNav} aria-label={navContent.mainNavAria}>
        <NavLinks />
      </nav>
      <div className={styles.desktopAuth}>
        <AuthButtons />
      </div>
      <MenuToggleButton isOpen={isOpen} onToggle={toggle} />
      <MobileDrawer isOpen={isOpen} onClose={close} />
    </header>
  );
}

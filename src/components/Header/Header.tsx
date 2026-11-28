"use client";

import Link from "next/link";
import { useState } from "react";
import { navContent } from "@/content/nav";
import styles from "./Header.module.css";

export type NavView = "hero" | "pricing" | "testimonials" | "about" | "faq";

interface HeaderProps {
  activeView?: NavView;
  onSelectView?: (view: NavView) => void;
}

function Logo({ onSelectHome }: { onSelectHome?: () => void }) {
  const handleClick = (e: React.MouseEvent) => {
    if (onSelectHome) {
      e.preventDefault();
      onSelectHome();
    }
  };

  return (
    <Link href="/" className={styles.logoLink} onClick={handleClick}>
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

const navItems: Array<{ id: NavView; label: string }> = [
  { id: "pricing", label: navContent.pricing },
  { id: "testimonials", label: navContent.testimonials },
  { id: "about", label: navContent.about },
  { id: "faq", label: navContent.faq },
];

function NavButtons({
  activeView,
  onSelectView,
  onAfterSelect,
}: {
  activeView?: NavView;
  onSelectView?: (view: NavView) => void;
  onAfterSelect?: () => void;
}) {
  const handleSelect = (id: NavView) => {
    if (onSelectView) onSelectView(id);
    if (onAfterSelect) onAfterSelect();
  };

  return (
    <>
      {navItems.map((item) => (
        <button
          key={item.id}
          type="button"
          className={
            activeView === item.id
              ? `${styles.navBtn} ${styles.navBtnActive}`
              : styles.navBtn
          }
          onClick={() => handleSelect(item.id)}
          aria-current={activeView === item.id ? "page" : undefined}
        >
          {item.label}
        </button>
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

function MenuButton({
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
  activeView,
  onSelectView,
}: {
  isOpen: boolean;
  onClose: () => void;
  activeView?: NavView;
  onSelectView?: (view: NavView) => void;
}) {
  return (
    <nav
      className={isOpen ? styles.mobileDrawer : styles.mobileDrawerHidden}
      aria-label={navContent.mobileNavAria}
    >
      <NavButtons
        activeView={activeView}
        onSelectView={onSelectView}
        onAfterSelect={onClose}
      />
      <div className={styles.mobileAuth}>
        <AuthButtons onNavigate={onClose} />
      </div>
    </nav>
  );
}

export function Header({ activeView, onSelectView }: HeaderProps = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <header className={styles.header}>
      <Logo onSelectHome={() => onSelectView?.("hero")} />
      <nav className={styles.desktopNav} aria-label={navContent.mainNavAria}>
        <NavButtons activeView={activeView} onSelectView={onSelectView} />
      </nav>
      <div className={styles.desktopAuth}>
        <AuthButtons />
      </div>
      <MenuButton isOpen={isOpen} onToggle={toggle} />
      <MobileDrawer
        isOpen={isOpen}
        onClose={close}
        activeView={activeView}
        onSelectView={onSelectView}
      />
    </header>
  );
}

"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Footer, type FooterView } from "@/components/Footer/Footer";
import { Header, type NavView } from "@/components/Header/Header";
import { homeContent } from "@/content/home";
import { metaContent } from "@/content/meta";
import { marketingContent, type MarketingViewKey } from "@/content/marketing";
import styles from "./page.module.css";

type HomeView = "hero" | MarketingViewKey;

const navViews = new Set<string>([
  "hero",
  "pricing",
  "testimonials",
  "about",
  "faq",
]);

function toNavView(view: HomeView): NavView | undefined {
  return navViews.has(view) ? (view as NavView) : undefined;
}

function HeroView() {
  return (
    <main className={styles.hero}>
      <div className={styles.heroContent}>
        <h1 className={styles.headline}>{homeContent.headline}</h1>
        <p className={styles.subheadline}>{homeContent.subheadline}</p>
        <div className={styles.ctaGroup}>
          <Link href="/signup" className={styles.primaryBtn}>
            {homeContent.primaryCta}
          </Link>
          <Link href="/login" className={styles.secondaryBtn}>
            {homeContent.secondaryCta}
          </Link>
        </div>
      </div>
    </main>
  );
}

function SectionView({
  viewKey,
  onBack,
}: {
  viewKey: MarketingViewKey;
  onBack: () => void;
}) {
  const content = marketingContent[viewKey];
  return (
    <main className={styles.marketingMain}>
      <div className={styles.marketingContent}>
        <h1 className={styles.marketingHeading}>{content.heading}</h1>
        <p className={styles.marketingDesc}>{content.description}</p>
        <p className={styles.marketingNote}>{content.note}</p>
        <button type="button" onClick={onBack} className={styles.backBtn}>
          {marketingContent.backToHome}
        </button>
      </div>
    </main>
  );
}

export function HomeClient() {
  const [activeView, setActiveView] = useState<HomeView>("hero");

  useEffect(() => {
    if (activeView === "hero") {
      document.title = metaContent.homeTitle;
    } else {
      document.title = marketingContent[activeView].title;
    }
  }, [activeView]);

  const handleSelectFooterView = (view: FooterView) => {
    setActiveView(view);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <Header activeView={toNavView(activeView)} onSelectView={setActiveView} />
      {activeView === "hero" ? (
        <HeroView />
      ) : (
        <SectionView
          viewKey={activeView}
          onBack={() => setActiveView("hero")}
        />
      )}
      <Footer activeView={activeView} onSelectView={handleSelectFooterView} />
    </>
  );
}

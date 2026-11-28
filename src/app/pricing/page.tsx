import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { marketingContent } from "@/content/marketing";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: marketingContent.pricing.title,
};

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.heading}>{marketingContent.pricing.heading}</h1>
          <p className={styles.description}>
            {marketingContent.pricing.description}
          </p>
          <div className={styles.placeholderCard}>
            <p className={styles.cardNote}>{marketingContent.pricing.note}</p>
          </div>
        </div>
      </main>
    </>
  );
}

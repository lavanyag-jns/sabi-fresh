import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { marketingContent } from "@/content/marketing";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: marketingContent.about.title,
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.heading}>{marketingContent.about.heading}</h1>
          <p className={styles.description}>
            {marketingContent.about.description}
          </p>
          <div className={styles.placeholderCard}>
            <p className={styles.cardNote}>{marketingContent.about.note}</p>
          </div>
        </div>
      </main>
    </>
  );
}

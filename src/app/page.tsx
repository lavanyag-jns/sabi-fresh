import type { Metadata } from "next";
import { metaContent } from "@/content/meta";
import { HomeClient } from "./HomeClient";

export const metadata: Metadata = {
  title: metaContent.homeTitle,
};

export default function HomePage() {
  return <HomeClient />;
}

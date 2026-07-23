import type { Metadata } from "next";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "Tentang — DuitGue",
};

export default function AboutPage() {
  return <AboutContent />;
}

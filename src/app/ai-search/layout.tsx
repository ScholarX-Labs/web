import type { Metadata } from "next";
import "./ai-search.css";
import { requireSession } from "@/lib/dal";

export const metadata: Metadata = {
  title: "ScholarX AI — AI-Powered Scholarship Search",
  description:
    "The premium discovery engine for global scholarships and academic opportunities.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireSession();
  return <>{children}</>;
}

"use client";

import { Suspense } from "react";
import Image from "next/image";
import { Zap, Sparkles } from "lucide-react";
import { Link } from "@/lib/i18n/navigation";
import { ROUTES } from "@/lib/routes";
import { motion } from "framer-motion";
import OpportunitiesSearchInput from "./OpportunitiesSearchInput";
import { useTranslations } from "next-intl";

export default function OpportunitiesHero() {
  const t = useTranslations("opportunities");

  return (
    <section
      role="region"
      aria-label={t("hero.ariaLabel")}
      className="relative flex min-h-[45vh] flex-col overflow-hidden bg-slate-950"
    >
      {/* Settled once on load — no continuous background loop */}
      <motion.div
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0"
      >
        <Image
          src="/opportunities-hero-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_40%]"
        />
      </motion.div>
      <div
        className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-slate-950/50 to-slate-950/35"
        aria-hidden="true"
      />

      <div className="container relative z-10 mx-auto flex w-full flex-1 flex-col items-center justify-center px-6 py-14 text-center sm:px-8 md:items-start md:text-start lg:px-12 lg:py-16">
        <div className="w-full max-w-4xl space-y-5">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3"
          >
            <span className="inline-block rounded-full border border-sky-300/35 bg-sky-400/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sky-100 backdrop-blur-md">
              {t("hero.badge")}
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
              {t.rich("hero.title", {
                highlight: (chunks) => (
                  <span className="text-[#7CC8EC]">{chunks}</span>
                ),
              })}
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="max-w-2xl text-lg font-medium leading-relaxed text-white/90 md:text-xl"
          >
            {t("hero.description")}
          </motion.p>

          <Suspense
            fallback={
              <div className="my-6 h-14 w-full max-w-2xl rounded-full bg-white/15 backdrop-blur-md" />
            }
          >
            <OpportunitiesSearchInput />
          </Suspense>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-wrap items-center justify-center gap-4 pt-2 md:justify-start"
          >
            <Link
              href={ROUTES.AI_SEARCH}
              className="sx-btn group inline-flex min-h-11 items-center gap-2.5 rounded-2xl border border-white/30 bg-white/12 px-5 py-2.5 text-sm font-bold text-white shadow-lg backdrop-blur-xl transition-colors hover:border-white/50 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <span className="rounded-lg bg-amber-400 p-1 text-slate-950 shadow-sm">
                <Zap size={16} fill="currentColor" aria-hidden="true" />
              </span>
              <span>{t("hero.aiSearch")}</span>
            </Link>
            <div className="hidden items-center gap-2 text-white/90 sm:flex">
              <Sparkles
                size={16}
                className="text-sky-300"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold tracking-tight">
                {t("hero.poweredBy")}
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

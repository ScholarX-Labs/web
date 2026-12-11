"use client";

import { ArrowRight, LogIn, X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { useTranslations } from "next-intl";
import SignoutButton from "@/app/auth/_components/SignoutButton";
import Image from "next/image";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";

const SCHOLARX_HORIZONTAL_LOGO =
  "/ScholarX-Logo-horizontal-Blue-Solid-Small_ScholarX.png";

interface PremiumMobileMenuProps {
  isLoggedIn: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: Array<{ label: string; href: string }>;
}

const backdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const menuVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92, y: -16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 350, damping: 30, mass: 0.9 },
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    y: -16,
    transition: { duration: 0.15, ease: "easeInOut" },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 28,
    },
  },
};

export default function PremiumMobileMenu({
  isLoggedIn,
  open,
  onOpenChange,
  navItems,
}: PremiumMobileMenuProps) {
  const pathname = usePathname();
  const t = useTranslations("common");
  const dialogRef = useRef<HTMLElement>(null);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const container = dialogRef.current;

    const getFocusable = () =>
      container
        ? Array.from(
            container.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];

    const focusables = getFocusable();
    focusables[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== "Tab") return;

      const elements = getFocusable();
      if (elements.length === 0) return;

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center pt-16"
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            onClick={close}
          />
          <motion.nav
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={t("menu.mobileNavigation")}
            className={cn(
              "relative w-[calc(100%-2rem)] max-w-sm",
              "bg-background/80 dark:bg-[#0a0f1e]/85 backdrop-blur-2xl",
              "border border-border/50 dark:border-white/[0.07]",
              "rounded-2xl shadow-xl overflow-hidden",
            )}
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <Link href={ROUTES.HOME} onClick={close}>
                <Image
                  alt={t("header.logoAlt")}
                  src={SCHOLARX_HORIZONTAL_LOGO}
                  width={100}
                  height={32}
                  className="object-contain"
                />
              </Link>
              <button
                onClick={close}
                className="p-1.5 rounded-full hover:bg-muted transition-colors"
                aria-label={t("menu.close")}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-3 pb-3 space-y-0.5">
              {navItems.map((item, i) => {
                const isActive =
                  item.href === ROUTES.HOME
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <motion.div
                    key={item.href}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.05 * i }}
                  >
                    <Link
                      href={item.href}
                      onClick={close}
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium",
                        "transition-colors duration-200",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-foreground/70 hover:text-foreground hover:bg-muted/50",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full shrink-0",
                          isActive ? "bg-primary" : "bg-transparent",
                        )}
                      />
                      {item.label}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              className="px-3 pb-3"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.05 * navItems.length }}
            >
              <div className="h-px bg-border/50 my-2" />
              {isLoggedIn ? (
                <div className="space-y-2 pt-1">
                  <Link
                    href={ROUTES.PROFILE}
                    onClick={close}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-muted/50 transition-colors duration-200"
                  >
                    <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-transparent" />
                    {t("nav.profile")}
                  </Link>
                  <SignoutButton
                    onClick={close}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-hero-blue)]/15 bg-white/80 px-4 py-3 text-sm font-semibold text-[var(--color-hero-heading)] shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-hero-blue)]/30 hover:bg-white hover:text-[var(--color-hero-blue)]"
                  >
                    {t("auth.logout")}
                  </SignoutButton>
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  <Link
                    href={ROUTES.SIGNIN}
                    onClick={close}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-hero-blue)]/15 bg-white/80 px-4 py-3 text-sm font-semibold text-[var(--color-hero-heading)] shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--color-hero-blue)]/30 hover:bg-[var(--color-hero-blue)]/6 hover:text-[var(--color-hero-blue)]"
                  >
                    <LogIn className="h-4 w-4" />
                    {t("auth.login")}
                  </Link>
                  <Link
                    href={ROUTES.SIGNUP}
                    onClick={close}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,var(--color-hero-blue)_0%,#2563eb_60%,var(--color-hero-orange)_100%)] px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_36px_-18px_rgba(51,153,204,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-20px_rgba(51,153,204,1)]"
                  >
                    {t("auth.signup")}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
              <div className="pt-3">
                <LocaleSwitcher className="w-full justify-center" />
              </div>
            </motion.div>
          </motion.nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent,
} from "react";
import Image from "next/image";
import {
  ArrowRight,
  Bot,
  Calendar,
  Compass,
  GraduationCap,
  Info,
  LogIn,
  MessageCircle,
  User,
} from "lucide-react";
import { useTranslations } from "next-intl";
import PremiumMobileMenu from "@/components/PremiumMobileMenu";
import HamburgerIcon from "@/components/HamburgerIcon";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { useScrollDirection } from "@/hooks/use-scroll-direction";
import SignoutButton from "@/app/auth/_components/SignoutButton";
import { Button } from "@/components/ui/button";
import { useCtaTracking } from "@/components/analytics/use-cta-tracking";
import { Link, usePathname } from "@/lib/i18n/navigation";
import { LocaleSwitcher } from "@/components/locale-switcher";

const SCHOLARX_HORIZONTAL_LOGO =
  "/ScholarX-Logo-horizontal-Blue-Solid-Small_ScholarX.png";

const EXPAND_SCROLL_THRESHOLD = 50;
const DOCK_EFFECT_WIDTH = 260;
const DOCK_MAX_SCALE = 1.15;
const DOCK_LIFT_MULTIPLIER = 34;
const DOCK_NEIGHBOR_PUSH = 7;
const DOCK_SPRING = { stiffness: 380, damping: 26, mass: 0.5 } as const;

function useNavItems() {
  const t = useTranslations("common");

  return [
    { label: t("nav.opportunities"), href: ROUTES.OPPORTUNITIES, icon: Compass },
    { label: t("nav.aiSearch"), href: ROUTES.AI_SEARCH, icon: Bot },
    { label: t("nav.bootcamp"), href: ROUTES.BOOTCAMP, icon: GraduationCap },
    { label: t("nav.summit"), href: ROUTES.SUMMIT, icon: Calendar },
    { label: t("nav.about"), href: ROUTES.ABOUT, icon: Info },
    { label: t("nav.contact"), href: ROUTES.CONTACT, icon: MessageCircle },
  ];
}

function DockNavItem({
  item,
  index,
  active,
  pointerX,
  itemCentersRef,
  registerItemEl,
  shouldReduceMotion,
}: {
  item: ReturnType<typeof useNavItems>[number];
  index: number;
  active: boolean;
  pointerX: MotionValue<number>;
  itemCentersRef: MutableRefObject<number[]>;
  registerItemEl: (index: number, el: HTMLDivElement | null) => void;
  shouldReduceMotion: boolean;
}) {
  const Icon = item.icon;

  const rawScale = useTransform(pointerX, (x) => {
    if (shouldReduceMotion || !Number.isFinite(x)) {
      return 1;
    }

    const centerX = itemCentersRef.current[index];
    if (centerX === undefined) {
      return 1;
    }

    const halfWidth = DOCK_EFFECT_WIDTH / 2;
    const distance = Math.abs(x - centerX);
    if (distance >= halfWidth) {
      return 1;
    }

    const factor = (1 + Math.cos((distance / halfWidth) * Math.PI)) / 2;
    return 1 + factor * (DOCK_MAX_SCALE - 1);
  });

  const rawOffsetX = useTransform(pointerX, (x) => {
    if (shouldReduceMotion || !Number.isFinite(x)) {
      return 0;
    }

    const centerX = itemCentersRef.current[index];
    if (centerX === undefined) {
      return 0;
    }

    const halfWidth = DOCK_EFFECT_WIDTH / 2;
    const signedDist = centerX - x;
    if (Math.abs(signedDist) >= halfWidth) {
      return 0;
    }

    return Math.sin((signedDist / halfWidth) * Math.PI) * DOCK_NEIGHBOR_PUSH;
  });

  const smoothScale = useSpring(rawScale, DOCK_SPRING);
  const smoothX = useSpring(rawOffsetX, DOCK_SPRING);
  const smoothY = useTransform(
    smoothScale,
    (scale) => -(scale - 1) * DOCK_LIFT_MULTIPLIER,
  );
  const lensOpacity = useTransform(smoothScale, [1.005, DOCK_MAX_SCALE], [0, 1]);
  const bloomOpacity = useTransform(
    smoothScale,
    [1.02, DOCK_MAX_SCALE],
    [0, 0.85],
  );
  const bloomScale = useTransform(smoothScale, [1, DOCK_MAX_SCALE], [0.7, 1.05]);
  const iconScale = useTransform(smoothScale, [1, DOCK_MAX_SCALE], [1, 1.08]);

  return (
    <motion.div
      ref={(el) => registerItemEl(index, el)}
      style={
        shouldReduceMotion
          ? undefined
          : { x: smoothX, y: smoothY, scale: smoothScale }
      }
      className="relative origin-bottom rounded-full"
    >
      {!shouldReduceMotion ? (
        <>
          <motion.span
            aria-hidden="true"
            style={{ opacity: bloomOpacity, scaleX: bloomScale }}
            className="pointer-events-none absolute -inset-x-1 -bottom-2.5 h-5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(51,153,204,0.4),transparent_70%)] blur-md"
          />
          <motion.span
            aria-hidden="true"
            style={{ opacity: lensOpacity }}
            className="pointer-events-none absolute inset-0 rounded-full bg-white/92 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_0_0_1px_rgba(51,153,204,0.22),0_14px_28px_-14px_rgba(51,153,204,0.55)] dark:bg-white/12 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_0_1px_rgba(125,211,252,0.22),0_16px_30px_-14px_rgba(51,153,204,0.65)]"
          />
        </>
      ) : null}
      {active ? (
        <>
          <motion.span
            layoutId="nav-indicator"
            className="absolute inset-0 rounded-full bg-[var(--color-hero-blue)]/10 ring-1 ring-inset ring-[var(--color-hero-blue)]/18 dark:bg-white/10 dark:ring-white/12"
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
          />
          <motion.span
            layoutId="nav-active-dot"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-[var(--color-hero-blue)] shadow-[0_0_8px_rgba(51,153,204,0.9)]"
          />
        </>
      ) : null}
      <Link
        href={item.href}
        title={item.label}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group/nav-item relative z-10 inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold tracking-normal",
          "cursor-pointer select-none outline-none transition-colors duration-150 ease-[var(--ease-ui)]",
          "focus-visible:ring-2 focus-visible:ring-[var(--color-hero-blue)]",
          active
            ? "text-[var(--color-hero-heading)] dark:text-white"
            : "text-foreground/75 hover:text-[var(--color-hero-heading)] dark:hover:text-white",
        )}
      >
        <motion.span
          style={shouldReduceMotion ? undefined : { scale: iconScale }}
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-xl transition-colors duration-150",
            active
              ? "bg-[var(--color-hero-blue)]/14 text-[var(--color-hero-blue-text)] ring-1 ring-[var(--color-hero-blue)]/18 dark:bg-white/14 dark:text-white dark:ring-white/12"
              : "bg-foreground/[0.045] text-foreground/60 ring-1 ring-foreground/[0.06] group-hover/nav-item:bg-[var(--color-hero-blue)]/12 group-hover/nav-item:text-[var(--color-hero-blue-text)] dark:group-hover/nav-item:text-sky-300",
          )}
          aria-hidden="true"
        >
          <Icon className="h-3.5 w-3.5" />
        </motion.span>
        {item.label}
      </Link>
    </motion.div>
  );
}

function NavLinks({
  isActive,
  navItems,
}: {
  isActive: (href: string) => boolean;
  navItems: ReturnType<typeof useNavItems>;
}) {
  const dockRef = useRef<HTMLDivElement>(null);
  const dockLeftRef = useRef(0);
  const itemElsRef = useRef<(HTMLDivElement | null)[]>([]);
  const itemCentersRef = useRef<number[]>([]);
  const pointerX = useMotionValue(Number.POSITIVE_INFINITY);
  const shouldReduceMotion = useReducedMotion() ?? false;

  const registerItemEl = useCallback(
    (index: number, el: HTMLDivElement | null) => {
      itemElsRef.current[index] = el;
    },
    [],
  );

  const measureDock = useCallback(() => {
    const dockEl = dockRef.current;
    if (!dockEl) return;

    dockLeftRef.current = dockEl.getBoundingClientRect().left;
    itemCentersRef.current = itemElsRef.current.map((el) => {
      if (!el) return 0;
      return el.offsetLeft + el.offsetWidth / 2;
    });
  }, []);

  useEffect(() => {
    measureDock();
    window.addEventListener("resize", measureDock);
    return () => window.removeEventListener("resize", measureDock);
  }, [measureDock]);

  const handlePointerEnter = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || event.pointerType !== "mouse") return;
      measureDock();
      pointerX.set(event.clientX - dockLeftRef.current);
    },
    [measureDock, pointerX, shouldReduceMotion],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (shouldReduceMotion || event.pointerType !== "mouse") return;
      pointerX.set(event.clientX - dockLeftRef.current);
    },
    [pointerX, shouldReduceMotion],
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(Number.POSITIVE_INFINITY);
  }, [pointerX]);

  return (
    <div
      ref={dockRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex items-end gap-1.5 overflow-visible rounded-full px-1 py-1"
    >
      {navItems.map((item, index) => (
        <DockNavItem
          key={item.href}
          item={item}
          index={index}
          active={isActive(item.href)}
          pointerX={pointerX}
          itemCentersRef={itemCentersRef}
          registerItemEl={registerItemEl}
          shouldReduceMotion={shouldReduceMotion}
        />
      ))}
    </div>
  );
}

function AuthButtons({ isLoggedIn }: { isLoggedIn: boolean }) {
  const t = useTranslations("common");
  const trackCta = useCtaTracking();

  if (isLoggedIn) {
    return (
      <div className="flex items-center gap-3">
        <Link
          href={ROUTES.PROFILE}
          aria-label={t("nav.profile")}
          className="p-2 rounded-full hover:bg-muted/50 transition-colors duration-200"
        >
          <User className="h-5 w-5 text-foreground/70" />
        </Link>
        <div className="hidden lg:block">
          <SignoutButton className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all duration-200 active:scale-[0.97]">
            {t("auth.logout")}
          </SignoutButton>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex items-center gap-3">
      <Link
        href={ROUTES.SIGNIN}
        onClick={() => {
          trackCta({
            ctaId: "header_login",
            ctaLabel: t("auth.login"),
            ctaPlacement: "header_auth",
            destination: ROUTES.SIGNIN,
          });
        }}
        className="sx-glass-pill sx-btn group inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-semibold text-[var(--color-hero-heading)] hover:border-[var(--color-hero-blue)]/35 hover:text-[var(--color-hero-blue-text)] dark:text-white dark:hover:text-sky-300"
      >
        <LogIn className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        {t("auth.login")}
      </Link>
      <Button
        asChild
        size="sm"
        className="sx-btn group h-10 whitespace-nowrap rounded-full bg-[linear-gradient(135deg,var(--color-hero-blue)_0%,#2563eb_60%,var(--color-hero-orange)_100%)] px-5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_14px_30px_-14px_rgba(51,153,204,0.85)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_18px_36px_-14px_rgba(51,153,204,0.95)]"
      >
        <Link
          href={ROUTES.SIGNUP}
          onClick={() => {
            trackCta({
              ctaId: "header_signup",
              ctaLabel: t("auth.signup"),
              ctaPlacement: "header_auth",
              destination: ROUTES.SIGNUP,
            });
          }}
        >
          {t("auth.signup")}
          <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
        </Link>
      </Button>
    </div>
  );
}

function DesktopHeader({
  isLoggedIn,
  isActive,
  navItems,
}: {
  isLoggedIn: boolean;
  isActive: (href: string) => boolean;
  navItems: ReturnType<typeof useNavItems>;
}) {
  const { direction, isAtTop } = useScrollDirection(15);
  const t = useTranslations("common");

  return (
    <motion.header
      className={cn(
        "fixed top-0 inset-x-0 z-50 hidden lg:flex",
        "h-[72px]",
        "items-center justify-center",
        "px-4",
      )}
      initial={{ y: 0 }}
      animate={{
        y: direction === "down" && !isAtTop ? -100 : 0,
      }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
    >
      <motion.div
        className={cn(
          "sx-glass-bar w-full max-w-7xl flex items-center justify-between",
          "h-[58px]",
          "px-4 lg:px-5",
          "rounded-full",
        )}
        initial={{ opacity: 0, y: -20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          type: "spring",
          stiffness: 250,
          damping: 25,
          mass: 1,
        }}
      >
        <Link href={ROUTES.HOME} className="inline-flex h-11 shrink-0 items-center">
          <Image
            alt={t("header.logoAlt")}
            src={SCHOLARX_HORIZONTAL_LOGO}
            width={180}
            height={32}
            style={{ width: "auto", height: "32px", objectFit: "contain" }}
            className="hover:cursor-pointer"
          />
        </Link>

        <nav aria-label={t("header.mainNavigation")} className="flex items-center gap-1">
          <NavLinks isActive={isActive} navItems={navItems} />
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher className="hidden xl:inline-flex" />
          <AuthButtons isLoggedIn={isLoggedIn} />
        </div>
      </motion.div>
    </motion.header>
  );
}

function MobileCollapsibleHeader({
  isLoggedIn,
  isActive,
  navItems,
}: {
  isLoggedIn: boolean;
  isActive: (href: string) => boolean;
  navItems: ReturnType<typeof useNavItems>;
}) {
  const t = useTranslations("common");
  const [isExpanded, setIsExpanded] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollY } = useScroll();
  const lastScrollY = useRef(0);
  const scrollPositionOnCollapse = useRef(0);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;

    if (isExpanded && latest > previous && latest > 100) {
      setIsExpanded(false);
      scrollPositionOnCollapse.current = latest;
    } else if (
      !isExpanded &&
      latest < previous &&
      scrollPositionOnCollapse.current - latest > EXPAND_SCROLL_THRESHOLD
    ) {
      setIsExpanded(true);
    }

    lastScrollY.current = latest;
  });

  const handleCollapsedTap = () => {
    setIsExpanded(true);
    setMobileMenuOpen(true);
  };

  return (
    <>
      <div className="fixed top-6 left-1/2 z-50 -translate-x-1/2 lg:hidden">
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 25 }}
          className={cn(
            "flex items-center overflow-hidden",
            "bg-background/80 dark:bg-[#0a0f1e]/80",
            "backdrop-blur-2xl",
            "border border-border/50 dark:border-white/[0.07]",
            "shadow-lg",
            "h-12",
            "rounded-full",
            "transition-all duration-[450ms] ease-[cubic-bezier(0.34,1.56,0.64,1)]",
            isExpanded
              ? "md:max-w-[680px] max-w-[600px]"
              : "max-w-12 justify-center",
          )}
        >
          {!isExpanded && (
            <div
              className="absolute inset-0 z-10 cursor-pointer rounded-full"
              onClick={handleCollapsedTap}
            />
          )}

          <div
            className={cn(
              "flex-shrink-0 flex items-center pl-4 pr-2 transition-all duration-300",
              isExpanded
                ? "opacity-100 translate-x-0 rotate-0"
                : "opacity-0 -translate-x-6 -rotate-180",
            )}
          >
            <Link href={ROUTES.HOME} onClick={(event) => event.stopPropagation()}>
              <Image
                alt={t("header.logoAlt")}
                src={SCHOLARX_HORIZONTAL_LOGO}
                width={135}
                height={24}
                style={{ width: "auto", height: "24px", objectFit: "contain" }}
              />
            </Link>
          </div>

          <div
            className={cn(
              "hidden md:flex items-center gap-0 lg:gap-1 pr-4 shrink-0 transition-all duration-300",
              isExpanded
                ? "opacity-100 translate-x-0"
                : "opacity-0 -translate-x-5 pointer-events-none",
            )}
          >
            {navItems.map((item, index) => (
              <div
                key={item.label}
                className="shrink-0"
                style={{
                  transitionDelay: isExpanded ? `${100 + index * 50}ms` : "0ms",
                }}
              >
                <Link
                  href={item.href}
                  onClick={(event) => event.stopPropagation()}
                  className={cn(
                    "text-xs lg:text-sm font-medium px-2 lg:px-3 py-1 rounded-full transition-colors whitespace-nowrap",
                    isActive(item.href)
                      ? "text-primary bg-primary/10"
                      : "text-foreground/70 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              </div>
            ))}
          </div>

          <div className={cn("flex items-center pr-3 md:hidden", !isExpanded && "sr-only")}>
            <HamburgerIcon
              open={mobileMenuOpen}
              onToggle={() => setMobileMenuOpen((previous) => !previous)}
            />
          </div>

          <div
            className={cn(
              "absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300",
              isExpanded ? "opacity-0 scale-[0.8]" : "opacity-100 scale-100",
            )}
            style={{ transitionDelay: isExpanded ? "0ms" : "150ms" }}
          >
            <div className="pointer-events-auto">
              <HamburgerIcon open={false} onToggle={handleCollapsedTap} />
            </div>
          </div>
        </motion.div>
      </div>

      <PremiumMobileMenu
        isLoggedIn={isLoggedIn}
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
        navItems={navItems.map(({ label, href }) => ({ label, href }))}
      />
    </>
  );
}

export default function PremiumHeaderClient({
  isLoggedIn,
}: {
  isLoggedIn: boolean;
}) {
  const pathname = usePathname();
  const navItems = useNavItems();

  const isActive = (href: string) => {
    if (href === ROUTES.HOME) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <DesktopHeader
        isLoggedIn={isLoggedIn}
        isActive={isActive}
        navItems={navItems}
      />
      <MobileCollapsibleHeader
        isLoggedIn={isLoggedIn}
        isActive={isActive}
        navItems={navItems}
      />
    </>
  );
}

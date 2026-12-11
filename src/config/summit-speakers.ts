import type { Locale } from "@/lib/i18n/locales";

export interface SummitSpeaker {
  id: string;
  name: string;
  role: Record<Locale, string>;
  organization: string;
  photoUrl: string;
}

export interface SummitPartner {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl?: string;
}

export interface SummitHighlightPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
}

/**
 * Approved speakers list (WEB-073). Keep empty until speaker consent & photos are confirmed.
 * SummitSpeakersSection hides itself automatically when this array is empty.
 */
export const SUMMIT_SPEAKERS: readonly SummitSpeaker[] = [];

/**
 * Approved partner logos list (WEB-073). Only brand-approved SVG/PNG assets belong here.
 * SummitPartnersSection hides itself automatically when this array is empty.
 */
export const SUMMIT_PARTNERS: readonly SummitPartner[] = [];

/**
 * Verified local highlight photos with explicit dimensions to guarantee zero CLS.
 */
export const SUMMIT_HIGHLIGHT_PHOTOS: readonly SummitHighlightPhoto[] = [
  {
    id: "highlight-1",
    src: "/about/img-1.png",
    width: 800,
    height: 600,
    alt: {
      en: "Students networking and sharing global opportunity stories at ScholarX Summit",
      ar: "طلاب يتواصلون ويشاركون قصص الفرص العالمية في قمة اسكولار اكس",
    },
  },
  {
    id: "highlight-2",
    src: "/about/img-2.png",
    width: 800,
    height: 600,
    alt: {
      en: "ScholarX community leaders and speakers engaging with attendees",
      ar: "قادة مجتمع اسكولار اكس والمتحدثون يتفاعلون مع الحضور",
    },
  },
  {
    id: "highlight-3",
    src: "/about/img-3.png",
    width: 800,
    height: 600,
    alt: {
      en: "Interactive workshop session during ScholarX Summit",
      ar: "جلسة عمل تفاعلية خلال قمة اسكولار اكس",
    },
  },
];

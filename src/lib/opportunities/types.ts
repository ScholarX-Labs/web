export enum Categories {
  Academic = "academic",
  NonAcademic = "non_academic",
}

export enum OpportunityType {
  Bachelor = "bachelor",
  Masters = "masters",
  PhD = "phd",
  Internship = "internship",
  Conference = "conference",
  Workshop = "workshop",
  Volunteering = "volunteering",
  Camp = "camp",
}

export enum Funding {
  FullyFunded = "fully_funded",
  PartiallyFunded = "partially_funded",
}

export const OpportunityTypeColors: Record<OpportunityType, string> = {
  [OpportunityType.Bachelor]: "blue",
  [OpportunityType.Masters]: "sky",
  [OpportunityType.PhD]: "slate",
  [OpportunityType.Internship]: "emerald",
  [OpportunityType.Conference]: "amber",
  [OpportunityType.Workshop]: "rose",
  [OpportunityType.Volunteering]: "cyan",
  [OpportunityType.Camp]: "teal",
};

export const FundingColors: Record<Funding, string> = {
  [Funding.FullyFunded]: "emerald",
  [Funding.PartiallyFunded]: "amber",
};

export enum TargetSegment {
  HighSchool = "high_school",
  Undergraduate = "undergraduate",
  Graduate = "graduate",
}

export type OpportunityFilterKey =
  | "category"
  | "subtype"
  | "fund_type"
  | "target_segment";

type OpportunitiesQuery = {
  query?: string;
  category?: string;
  subtype?: string;
  fund_type?: string;
  target_segment?: string;
  page?: number;
  per_page?: number;
  limit?: number;
};

interface SearchRawOpportunity {
  id?: string; // UUID assigned by the extractor (optional, may be absent in raw data)
  title: string;
  description: string;
  application_link: string;

  // Basic info
  eligibility?: string;
  country?: string[]; // Always normalized as array in the JSON provided
  location?: string;
  start_date?: string; // ISO date "YYYY-MM-DD"
  end_date?: string; // ISO date "YYYY-MM-DD"
  duration?: string;

  // Funding / benefits
  fund_type?: string[]; // Array in the JSON provided
  benefits?: string[];
  application_fee?: string | number;
  official_website?: string;

  // Deadlines / numeric criteria
  deadline?: string; // ISO date "YYYY-MM-DD" (pipeline enforces this format)
  gpa?: string | number; // String in some JSON examples
  min_age?: number | string | null;
  max_age?: number | string | null;

  // Type / category
  type?: {
    category?: string;
    subtype?: string[];
  };

  // Target & eligibility
  target_segment?: string[];
  eligible_nationalities?: "all" | string[] | string;

  // Documents & language
  documents_required?: string[]; // e.g., ["cv", "transcript", "motivation letter"]
  language_requirements?: Record<string, string>; // exam -> score or empty string, e.g. { "IELTS": "6.5", "TOEFL": "" }

  // Misc
  is_remote?: boolean;
}

interface Opportunity {
  id?: string;
  title: string;
  description: string;
  applicationLink: string;

  eligibility?: string;
  country?: string[];
  location?: string;
  startDate?: string;
  endDate?: string;
  duration?: string;

  fundType?: Funding[];
  benefits?: string[];
  applicationFee?: string | number;
  officialWebsite?: string;

  deadline?: string;
  gpa?: number;
  minAge?: number | null;
  maxAge?: number | null;

  category?: Categories;
  subtype?: OpportunityType[];

  targetSegment?: TargetSegment[];
  eligibleNationalities?: "all" | string[] | string;

  documentsRequired?: string[];
  languageRequirements?: Record<string, string>;

  isRemote?: boolean;
}

type Pagination = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
};

type OpportunitiesResponse = {
  opportunities: Opportunity[];
  pagination: Pagination;
};

type SearchRawOpportunitiesResponse = {
  opportunities: { id: string; data: SearchRawOpportunity }[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
};

export type {
  SearchRawOpportunity,
  Opportunity,
  Pagination,
  OpportunitiesResponse,
  SearchRawOpportunitiesResponse,
  OpportunitiesQuery,
};

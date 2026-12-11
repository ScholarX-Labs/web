"use client";

import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
} from "nuqs";
import { DEFAULT_OPPORTUNITIES_PAGE } from "./schema";

export const OPPORTUNITY_SEARCH_PARSERS = {
  q: parseAsString.withDefault(""),
  page: parseAsInteger.withDefault(DEFAULT_OPPORTUNITIES_PAGE),
  category: parseAsArrayOf(parseAsString, ",").withDefault([]),
  subtype: parseAsArrayOf(parseAsString, ",").withDefault([]),
  fund_type: parseAsArrayOf(parseAsString, ",").withDefault([]),
  target_segment: parseAsArrayOf(parseAsString, ",").withDefault([]),
};

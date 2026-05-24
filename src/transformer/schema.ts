import { z } from "zod";
import {
  parsePrice,
  parseTags,
  parseStatus,
  parseWebsite,
  parseEmail,
  parseCountryCode,
  parseDate,
  parseDateAsRequired,
  parseCategory,
  parseCommissionRate,
} from "./parsers.js";

export const createCleanSchema = z.object({
  // 1. ID - May be string or number, convert to String and [required]
  id: z.preprocess((val) => {
    if (!val) throw new Error("id is required");
    return String(val);
  }, z.string().min(1)),

  // 2. NAME - May contain empty or null; Must be String and [required]
  name: z.preprocess((val) => {
    if (!val) throw new Error("Name is required");
    if (typeof val !== "string") {
      throw new Error("Name must be a");
    }
    const parsed = val.trim();
    if (parsed.length === 0) throw new Error("Name cannot be empty");

    return parsed;
  }, z.string().min(1)),

  // 3. CURRENCY - if null set to "UNKNOWN"
  currency: z.preprocess((val) => {
    if (val === null || val === undefined) return "UNKNOWN";
    if (typeof val === "string" && val.trim() === "") return "UNKNOWN";
    return val;
  }, z.string()),

  // 4. PRICE
  price: z.preprocess(parsePrice, z.number().positive()),

  // 5. WEBSITE
  website: z.preprocess(parseWebsite, z.string().nullable()),

  // 6. LAST_UPDATED
  last_updated: z.preprocess(parseDateAsRequired, z.date().nullable()),

  // 7. CATEGORY
  category: z.preprocess(parseCategory, z.string().nullable()),

  // 8. COMMISSION_RATE
  commission_rate: z.preprocess(parseCommissionRate, z.number().nullable()),

  // 9. STATUS
  status: z.preprocess(
    parseStatus,
    z.enum(["active", "inactive", "suspended"]).nullable(),
  ),

  // 10. CONTACT_EMAIL
  contact_email: z.preprocess(parseEmail, z.string().nullable()),

  // 11. TAGS
  tags: z.preprocess(parseTags, z.array(z.string()).nullable()),

  // 12. COUNTRY_CODE
  country_code: z.preprocess(parseCountryCode, z.string().length(2).nullable()),

  // 13. CREATED_AT
  created_at: z.preprocess(parseDate, z.date().nullable()),

  // 14. PROVIDER_METADATA (node_id & checksum) - both fields required
  provider_metadata: z.object({
    node_id: z.string().trim().min(1),
    checksum: z.string().trim().min(1),
  }),
});

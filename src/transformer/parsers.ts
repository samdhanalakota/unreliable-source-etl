import validator from "validator";

// Rule: Parse to number; if number keep it; must be positive; May contain comma-separated string instead of a decimal
export const parsePrice = (value: unknown): number => {
  if (typeof value === "number" && value > 0) return value;
  if (typeof value === "string") {
    const clean = value.replace(/,/g, "");
    const parsedVal = parseFloat(clean);
    if (!isNaN(parsedVal) && parsedVal > 0) return parsedVal;
  }
  throw new Error("Invalid price");
};

// Rule: If string with comma separated values, convert to an array; if array, keep it; otherwise null
export const parseTags = (value: unknown): string[] | null => {
  if (value === null || value === undefined || value === "") return [];
  if (Array.isArray(value)) {
    const normalized = value
      .filter((v): v is string => typeof v === "string")
      .map((tag) => tag.trim())
      .filter(Boolean);
    return normalized;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((item): item is string => typeof item === "string")
            .map((tag) => tag.trim())
            .filter(Boolean);
        }
      } catch {
        // Fall through to string parsing
      }
    }
    const tags = value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    return tags.length > 0 ? tags : null;
  }
  return null;
};

// Rule: If 1/"1" OR "active/Active" set to "active"; If 0/"0" OR "inactive/InActive" set to "inactive"; if "suspended/Suspended" set to "suspended"; otherwise set to null
export const parseStatus = (
  value: unknown,
): "active" | "inactive" | "suspended" | null => {
  if (value === null || value === undefined) return null;
  if (value === 1 || value === "1") return "active";
  if (value === 0 || value === "0") return "inactive";

  if (typeof value === "string") {
    const lower = value.toLowerCase();
    if (lower === "active") return "active";
    if (lower === "inactive") return "inactive";
    if (lower === "suspended") return "suspended";
  }

  return null;
};

// Rule: If multiple urls in a string, take first one; If multiple in an array take first, if null/invalid URL/any other type set to null
export const parseWebsite = (value: unknown): string | null => {
  if (!value) return null;

  if (Array.isArray(value) && value.length > 0) {
    // Parses the first item recursively
    return parseWebsite(value[0]);
  }

  if (typeof value === "string") {
    const firstUrl = value.split(",")[0]?.trim();

    if (typeof firstUrl === "string") {
      return validator.isURL(firstUrl) ? firstUrl : null;
    }
  }

  return null;
};

// Rule: email validation OR null
export const parseEmail = (value: unknown): string | null => {
  if (!value) return null;
  if (typeof value !== "string") return null;

  if (value && validator.isEmail(value)) {
    return value;
  }
  return null;
};

// Rule: Must be two letters (upper case); otherwise null
export const parseCountryCode = (value: unknown): string | null => {
  if (!value) return null;
  if (typeof value !== "string") return null;
  const upper = value.toUpperCase();
  if (upper.length === 2 && /^[A-Z]{2}$/.test(upper)) {
    return upper;
  }

  return null;
};

// Rule: Parse to date value; if future value, set to null; otherwise set to null
export const parseDate = (value: unknown): Date | null => {
  if (!value) return null;
  try {
    const date = new Date(value as string);

    // Check if valid date
    if (isNaN(date.getTime())) return null;

    // Return null if in the future
    if (date > new Date()) return null;

    return date;
  } catch {
    return null;
  }
};

export const parseDateAsRequired = (value: unknown) => {
  if (!value) throw new Error("last_updated is required");
  const date = new Date(value as string);
  if (isNaN(date.getTime())) throw new Error("Invalid last_updated date");
  return date;
};

// Rule: if not invalid set to "null"
export const parseCategory = (value: unknown): string | null => {
  if (!value) return null;
  if (typeof value === "string" && value.trim().length > 0) {
    return value.trim();
  }
  return null;
};

// Rule: > 1.0 then 1.0; < 0 then 0; otherwise null
export const parseCommissionRate = (value: unknown): number | null => {
  if (value === null || value === undefined) return null;
  const parsedVal =
    typeof value === "number" ? value : parseFloat(value as string);

  if (!Number.isFinite(parsedVal)) return null;

  return Math.max(0, Math.min(1.0, parsedVal));
};

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATETIME_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?$/;
const TIME_24H_REGEX = /^([01]?\d|2[0-3]):([0-5]\d)$/;

/**
 * Normalizes a date input into UTC midnight Date and canonical YYYY-MM-DD string.
 * Rejects invalid calendar dates (e.g., 2027-02-30) and unparseable strings.
 */
export const normalizeUtcDate = (input) => {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) {
      return null;
    }
    const year = input.getUTCFullYear();
    const month = input.getUTCMonth() + 1;
    const day = input.getUTCDate();
    return buildUtcDate(year, month, day);
  }

  if (typeof input !== "string") {
    return null;
  }

  const trimmed = input.trim();
  const dateOnlyMatch = DATE_ONLY_REGEX.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    return buildUtcDate(year, month, day);
  }

  if (!ISO_DATETIME_REGEX.test(trimmed)) {
    return null;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return buildUtcDate(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth() + 1,
    parsed.getUTCDate()
  );
};

const buildUtcDate = (year, month, day) => {
  if (year < 1970 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const date = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
  // Guard against JS Date rollover (e.g. Feb 30 -> Mar 2)
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  const dateKey = `${String(year).padStart(4, "0")}-${String(month).padStart(
    2,
    "0"
  )}-${String(day).padStart(2, "0")}`;

  return { date, dateKey };
};

/**
 * Validates and normalizes 24-hour time string (HH:MM).
 * Returns normalized "HH:MM" or null if invalid.
 */
export const normalizeTimeString = (input) => {
  if (typeof input !== "string") return null;
  const match = TIME_24H_REGEX.exec(input.trim());
  if (!match) return null;

  const hours = String(Number(match[1])).padStart(2, "0");
  const minutes = match[2];
  return `${hours}:${minutes}`;
};

export const timeToMinutes = (timeStr) => {
  const normalized = normalizeTimeString(timeStr);
  if (!normalized) return null;
  const [hours, minutes] = normalized.split(":").map(Number);
  return hours * 60 + minutes;
};

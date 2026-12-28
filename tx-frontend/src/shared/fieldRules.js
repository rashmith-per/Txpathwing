/**
 * Input validation rules, matched to what each placeholder asks for.
 * Spread onto a field: <input {...FIELD_RULES.email} />. The browser shows the
 * message, so no markup or styling changes. Empty optional fields still pass.
 * Patterns are compiled by the browser with the "v" flag: escape "-" in classes.
 */
const rule = (pattern, title, extra) => ({ pattern, title, ...extra });

export const FIELD_RULES = {
  email: rule("\\s*[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}\\s*", "Enter a valid email address, e.g. name@example.com", { maxLength: 254 }),
  phone: rule("\\s*(?=(?:\\D*\\d){10,13}\\D*$)\\+?[\\d \\(\\)\\-]+\\s*", "Enter a phone number with 10 to 13 digits, e.g. +91 98765 43210", { maxLength: 18, inputMode: "tel" }),
  personName: rule("\\s*\\p{L}[\\p{L}\\p{M} .,&'\\-]+", "Enter a name using letters only (at least 2)", { maxLength: 80 }),
  orgName: rule("\\s*(?=.*\\p{L}).{2,}", "Enter a name with at least 2 characters, including a letter", { maxLength: 120 }),
  title: rule("\\s*(?=.*\\p{L}).{3,}", "Enter at least 3 characters, including a letter", { maxLength: 150 }),
  place: rule("\\s*\\p{L}[\\p{L}\\p{M} .,'\\(\\)\\-]+", "Enter a place name using letters, e.g. Hyderabad, Telangana", { maxLength: 100 }),
  url: rule("\\s*https?://[^\\s\\/]+\\.[^\\s]{2,}\\s*", "Enter a full web address, e.g. https://example.com"),
  linkedin: rule("\\s*https?://([a-z]+\\.)?linkedin\\.com/[^\\s]+\\s*", "Enter a LinkedIn link, e.g. https://linkedin.com/in/your-name"),
  github: rule("\\s*https?://(www\\.)?github\\.com/[^\\s]+\\s*", "Enter a GitHub link, e.g. https://github.com/your-name"),
  passOutYear: rule("\\s*(19|20)\\d{2}\\s*", "Enter a 4-digit year, e.g. 2026", { maxLength: 4, inputMode: "numeric" }),
  score: rule("\\s*(100(\\.0+)?|\\d{1,2}(\\.\\d{1,2})?)\\s*%?\\s*", "Enter a CGPA (0 to 10) or percentage (up to 100)", { maxLength: 7 }),
  code: rule("\\s*[A-Za-z0-9\\-]{2,20}\\s*", "Use 2 to 20 letters, numbers or hyphens, e.g. FSE-2026", { maxLength: 20 }),
  certificateId: rule("\\s*[Pp][Ww]-\\d{4}-[A-Za-z0-9]{4}-[A-Za-z0-9]{4}\\s*", "Use the format PW-2026-4F19-AK73"),
  duration: rule("\\s*\\d+(\\.\\d+)?\\s*([Mm]ins?|[Mm]inutes?|[Hh]ours?|[Hh]rs?|[Dd]ays?|[Ww]eeks?|[Mm]onths?)\\s*", "Enter a number and a unit, e.g. 12 weeks"),
  price: rule("\\s*(₹\\s?)?\\d[\\d,]*(\\.\\d{1,2})?\\s*", "Enter an amount, e.g. ₹4,999"),
  dateText: rule(".*\\d.*", "Enter a date or time, e.g. 25 Nov 2026, 10:00 AM"),
  timeRange: rule("\\s*([01]?\\d|2[0-3]):[0-5]\\d\\s*[\\-–]\\s*([01]?\\d|2[0-3]):[0-5]\\d\\s*", "Enter a time range, e.g. 09:00 – 17:00"),
  schedule: rule(".*(Mon|Tue|Wed|Thu|Fri|Sat|Sun|Weekend|Daily).*\\d{1,2}:\\d{2}\\s*[AaPp][Mm].*", "Enter days and time, e.g. Mon, Wed, Fri · 6:00 PM"),
  contract: rule("\\s*[A-Z][a-z]{2} \\d{2}\\s*[\\-–]\\s*[A-Z][a-z]{2} \\d{2}\\s*", "Enter a period, e.g. Jun 26 – May 27"),
};

/** For buttons outside a <form>: shows the first invalid field's message. */
export const fieldsAreValid = (container) =>
  [...container.querySelectorAll("input, textarea")].every((field) => field.reportValidity());

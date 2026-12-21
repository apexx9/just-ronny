export function formatMonth(date: string) {
  if (!date) return "Draft";
  const d = new Date(date.length === 10 ? `${date}T12:00:00Z` : date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}

export const minutes = (readingTime: string) => readingTime.replace(" read", "");

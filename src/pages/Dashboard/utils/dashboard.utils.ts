

export const TIME_ZONE = "America/Lima";

export function getLimaDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find((p) => p.type === "year")?.value),
    month: Number(parts.find((p) => p.type === "month")?.value),
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}

export function getTodayRange() {
  const { year, month, day } = getLimaDateParts(new Date());

  return {
    from: new Date(Date.UTC(year, month - 1, day, 5)),
    to: new Date(Date.UTC(year, month - 1, day + 1, 5)),
  };
}

export function isTodayInLima(date: string | Date) {
  const selected = getLimaDateParts(new Date(date));
  const today = getLimaDateParts(new Date());

  return (
    selected.year === today.year &&
    selected.month === today.month &&
    selected.day === today.day
  );
}

export const dashboardDateFormatter = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: TIME_ZONE,
});

export const dashboardTimeFormatter = new Intl.DateTimeFormat("es-PE", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

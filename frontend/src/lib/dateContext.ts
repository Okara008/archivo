function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftLocalDate(date: Date, days: number) {
  return formatLocalDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

/** Dashboard date ranges are derived on-device using the user's local calendar. */
export function getClientDateContext(now = new Date()) {
  const currentDate = formatLocalDate(now);
  return {
    currentDate,
    weeklyPeriodStart: shiftLocalDate(now, -6),
    weeklyPeriodEnd: currentDate,
  };
}

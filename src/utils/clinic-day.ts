const cairoDay = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' });

// Today in the clinic as "yyyy-MM-dd", whatever the time zone of the device
export function clinicToday(): string {
  return cairoDay.format(new Date());
}

export function addDays(day: string, count: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

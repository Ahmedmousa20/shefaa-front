// The API reads and writes a TimeSpan as "HH:mm:ss"

// "17:30" (a time input) or "05:30 PM" (the available-slots end point) -> "17:30:00"
export function toTimeSpan(value: string): string {
  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(value.trim());
  if (!match) throw new Error(`Invalid time: ${value}`);

  const [, hourText, minutes, seconds = '00', period] = match;
  let hours = Number(hourText);
  if (period) hours = (hours % 12) + (period.toUpperCase() === 'PM' ? 12 : 0);
  return `${String(hours).padStart(2, '0')}:${minutes}:${seconds}`;
}

// "17:30:00" -> "17:30" (the value of a time input)
export function toTimeInput(timeSpan: string | undefined): string {
  return timeSpan?.slice(0, 5) ?? '';
}

// "05:30 PM", "17:30" or "17:30:00" -> 1050. Null when it isn't a time.
export function toMinutes(value: string | null | undefined): number | null {
  try {
    const [hours, minutes] = toTimeSpan(value ?? '').split(':').map(Number);
    return hours * 60 + minutes;
  } catch {
    return null;
  }
}

// 1050 -> "05:30 PM"
export function toTime12(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(hours % 12 || 12)}:${pad(minutes % 60)} ${hours < 12 ? 'AM' : 'PM'}`;
}

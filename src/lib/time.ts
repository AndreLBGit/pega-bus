const HHMM_PATTERN = /^(\d{1,2}):(\d{2})$/;

export function formatMinutes(minutes: number | null): string {
  if (minutes === null) return '--';
  if (minutes <= 0) return 'agora';
  return `${minutes} min`;
}

/**
 * Compara dois horários "HH:MM" no fuso do servidor e devolve a diferença em
 * minutos. Previsões que viraram o dia (00:03 com consulta às 23:58) contam
 * como o próximo dia; horários já passados viram 0.
 */
export function minutesUntil(referenceTime: string, targetTime: string): number | null {
  const reference = parseHHMM(referenceTime);
  const target = parseHHMM(targetTime);
  if (reference === null || target === null) return null;

  let difference = target - reference;
  if (difference < -60) difference += 24 * 60;
  return Math.max(0, difference);
}

function parseHHMM(value: string): number | null {
  const match = HHMM_PATTERN.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatClock(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

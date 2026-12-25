import { ScheduleItem } from "@/types/radio";

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((v) => parseInt(v, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

export function getActiveAndNextShow(
  schedule: ScheduleItem[],
  now: Date = new Date()
): { activeShow: ScheduleItem | null; nextShow: ScheduleItem | null } {
  const currentDay = now.getDay();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const activeShow =
    schedule.find((item) => {
      if (item.day !== currentDay) return false;
      const start = timeToMinutes(item.startTime);
      const end = timeToMinutes(item.endTime);
      return currentMinutes >= start && currentMinutes < end;
    }) ?? null;

  // Chercher la prochaine émission aujourd'hui, sinon les jours suivants
  const todayUpcoming = schedule
    .filter((item) => item.day === currentDay && timeToMinutes(item.startTime) > currentMinutes)
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  if (todayUpcoming.length > 0) {
    return { activeShow, nextShow: todayUpcoming[0] };
  }

  for (let offset = 1; offset <= 7; offset++) {
    const targetDay = (currentDay + offset) % 7;
    const nextDayShows = schedule
      .filter((item) => item.day === targetDay)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
    if (nextDayShows.length > 0) {
      return { activeShow, nextShow: nextDayShows[0] };
    }
  }

  return { activeShow, nextShow: null };
}

export const DAY_LABELS: Record<number, { short: string; full: string }> = {
  1: { short: "Lun", full: "Lundi" },
  2: { short: "Mar", full: "Mardi" },
  3: { short: "Mer", full: "Mercredi" },
  4: { short: "Jeu", full: "Jeudi" },
  5: { short: "Ven", full: "Vendredi" },
  6: { short: "Sam", full: "Samedi" },
  0: { short: "Dim", full: "Dimanche" },
};

export const ORDERED_DAYS = [1, 2, 3, 4, 5, 6, 0];

import type { Activity, Job } from './types';

function parseDeDateToTimestamp(date: string): number | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(date.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed.getTime();
}

function getLatestActivityDate(
  activities: Activity[],
  fallbackDate: string
): string {
  const latest = activities.reduce<{ ts: number; date: string } | null>(
    (acc, activity) => {
      const ts = parseDeDateToTimestamp(activity.date);
      if (ts === null) return acc;
      if (!acc || ts > acc.ts) return { ts, date: activity.date };
      return acc;
    },
    null
  );

  return latest?.date || fallbackDate;
}

export function linkActivities(jobs: Job[], activities: Activity[]): Job[] {
  return jobs.map((job) => {
    const jobActivities = activities.filter((activity) => activity.job_id === job.id);
    return {
      ...job,
      activities: jobActivities,
      latest_event_date: getLatestActivityDate(jobActivities, job.date_applied),
    };
  });
}

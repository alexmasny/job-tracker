import type { Activity, Job } from './types';

export function linkActivities(jobs: Job[], activities: Activity[]): Job[] {
    return jobs.map(job => ({
        ...job,
        activities: activities.filter(activity => activity.job_id === job.id)
    }));
}

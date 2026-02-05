import type { JobStage, JobStatus } from './jobConstants';

export interface Activity {
    id: string;
    job_id: string;
    date: string;
    action: string;
    notes: string;
}

export interface Job {
    id: string;
    company: string;
    role: string;
    status: JobStatus;
    stage: JobStage;
    link: string;
    date_applied: string;
    notes: string;
    description: string;
    activities: Activity[];
}

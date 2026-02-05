import { describe, expect, it } from 'vitest';
import { linkActivities } from './storeUtils';
import type { Activity, Job } from './types';

describe('linkActivities', () => {
    it('returns new job objects with linked activities', () => {
        const jobs: Job[] = [
            {
                id: 'job-1',
                company: 'Acme',
                role: 'Engineer',
                status: 'Waiting',
                stage: 'CV',
                link: '',
                date_applied: '01.01.2025',
                notes: '',
                description: '',
                activities: []
            }
        ];
        const activities: Activity[] = [
            {
                id: 'act-1',
                job_id: 'job-1',
                date: '01.01.2025',
                action: 'Applied',
                notes: ''
            }
        ];

        const result = linkActivities(jobs, activities);

        expect(result).toHaveLength(1);
        expect(result[0]).not.toBe(jobs[0]);
        expect(result[0].activities).toHaveLength(1);
        expect(jobs[0].activities).toHaveLength(0);
    });
});

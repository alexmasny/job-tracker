import { describe, expect, it } from 'vitest';

import { linkActivities } from './storeUtils';
import type { Activity, Job } from './types';

describe('linkActivities', () => {
  it('returns new job objects with linked activities and latest date', () => {
    const jobs: Job[] = [
      {
        id: 'job-1',
        company: 'Acme',
        role: 'Engineer',
        status: 'Waiting',
        stage: 'CV',
        link: '',
        date_applied: '01.01.2025',
        latest_event_date: '01.01.2025',
        notes: '',
        description: '',
        activities: [],
      },
    ];
    const activities: Activity[] = [
      {
        id: 'act-1',
        job_id: 'job-1',
        date: '01.01.2025',
        action: 'Applied',
        notes: '',
      },
    ];

    const result = linkActivities(jobs, activities);

    expect(result).toHaveLength(1);
    expect(result[0]).not.toBe(jobs[0]);
    expect(result[0].activities).toHaveLength(1);
    expect(result[0].latest_event_date).toBe('01.01.2025');
    expect(jobs[0].activities).toHaveLength(0);
  });

  it('uses the latest activity date when activities are unsorted', () => {
    const jobs: Job[] = [
      {
        id: 'job-1',
        company: 'Acme',
        role: 'Engineer',
        status: 'Waiting',
        stage: 'CV',
        link: '',
        date_applied: '10.01.2025',
        latest_event_date: '10.01.2025',
        notes: '',
        description: '',
        activities: [],
      },
    ];
    const activities: Activity[] = [
      {
        id: 'act-1',
        job_id: 'job-1',
        date: '12.01.2025',
        action: 'Phone screen',
        notes: '',
      },
      {
        id: 'act-2',
        job_id: 'job-1',
        date: '20.01.2025',
        action: 'Interview',
        notes: '',
      },
      {
        id: 'act-3',
        job_id: 'job-1',
        date: '15.01.2025',
        action: 'Follow up',
        notes: '',
      },
    ];

    const result = linkActivities(jobs, activities);

    expect(result[0].latest_event_date).toBe('20.01.2025');
  });

  it('falls back to date_applied when there are no activities', () => {
    const jobs: Job[] = [
      {
        id: 'job-1',
        company: 'Acme',
        role: 'Engineer',
        status: 'Waiting',
        stage: 'CV',
        link: '',
        date_applied: '10.01.2025',
        latest_event_date: '',
        notes: '',
        description: '',
        activities: [],
      },
    ];

    const result = linkActivities(jobs, []);

    expect(result[0].latest_event_date).toBe('10.01.2025');
  });

  it('ignores invalid activity dates and uses valid latest date', () => {
    const jobs: Job[] = [
      {
        id: 'job-1',
        company: 'Acme',
        role: 'Engineer',
        status: 'Waiting',
        stage: 'CV',
        link: '',
        date_applied: '10.01.2025',
        latest_event_date: '',
        notes: '',
        description: '',
        activities: [],
      },
    ];
    const activities: Activity[] = [
      {
        id: 'act-1',
        job_id: 'job-1',
        date: '31.02.2025',
        action: 'Broken date',
        notes: '',
      },
      {
        id: 'act-2',
        job_id: 'job-1',
        date: '22.01.2025',
        action: 'Interview',
        notes: '',
      },
    ];

    const result = linkActivities(jobs, activities);

    expect(result[0].latest_event_date).toBe('22.01.2025');
  });

  it('falls back to date_applied when all activity dates are invalid', () => {
    const jobs: Job[] = [
      {
        id: 'job-1',
        company: 'Acme',
        role: 'Engineer',
        status: 'Waiting',
        stage: 'CV',
        link: '',
        date_applied: '10.01.2025',
        latest_event_date: '',
        notes: '',
        description: '',
        activities: [],
      },
    ];
    const activities: Activity[] = [
      {
        id: 'act-1',
        job_id: 'job-1',
        date: 'invalid',
        action: 'Broken date',
        notes: '',
      },
    ];

    const result = linkActivities(jobs, activities);

    expect(result[0].latest_event_date).toBe('10.01.2025');
  });
});

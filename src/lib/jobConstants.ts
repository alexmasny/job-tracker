export const JOB_STATUSES = [
    'Planned',
    'Waiting',
    'Interviewing',
    'Decision needed',
    'No hire',
    'Done',
    'No answer'
] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

/**
 * Describe on which stage a job was rejected
 */
export const JOB_STAGES = [
    'CV',
    '1st interview',
    '2nd interview',
    'Tech Challenge',
    'Last Interview',
    'Offer'
] as const;

export type JobStage = (typeof JOB_STAGES)[number];

export const DEFAULT_ACTIVE_STATUSES: JobStatus[] = ['Waiting', 'Interviewing', 'Planned'];

export type JobWorkflowItem = {
    label: string;
    status: JobStatus | null;
    stage: JobStage | null;
};

export const JOB_WORKFLOW: JobWorkflowItem[] = [
    {
        label: '📞 1. Kennenlerngespräch',
        status: 'Interviewing',
        stage: '1st interview'
    },
    {
        label: '💻 Tech-Interview / Challenge',
        status: 'Interviewing',
        stage: 'Tech Challenge'
    },
    {
        label: '📞 2. Vertiefungsgespräch',
        status: 'Interviewing',
        stage: '2nd interview'
    },
    {
        label: '🏁 Finales Interview',
        status: 'Interviewing',
        stage: 'Last Interview'
    },
    {
        label: '🤝 Angebot erhalten',
        status: 'Decision needed',
        stage: 'Offer'
    },
    {
        label: '📝 Follow-up Email gesendet',
        status: null,
        stage: null
    },
    {
        label: '❌ Absage (Ablehnung)',
        status: 'No hire',
        stage: null
    },
    {
        label: '❌ Ghosting / Keine Antwort',
        status: 'No answer',
        stage: null
    }
];

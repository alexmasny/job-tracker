import { useState, useEffect, useRef, useCallback } from 'react';
import { useForm } from '@tanstack/react-form';
import { toGermanDateFromIso, toInputDate } from '@/lib/dateUtils';
import type { Job } from '@/lib/types';
import type { JobStatus, JobStage, JobWorkflowItem } from '@/lib/jobConstants';

type AddActivityPayload = {
    type: 'ADD_ACTIVITY';
    date: string;
    action: string;
    notes: string;
    updateStatus?: JobStatus | null;
    updateStage?: JobStage | null;
};

export function useJobDetail(id: string) {
    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Edit Mode State
    const [editForm, setEditForm] = useState({ company: '', role: '', link: '', date_applied: '', description: '' });

    // Pending Logic for Quick Actions in Add Activity
    const [pendingUpdates, setPendingUpdates] = useState<{ status?: JobStatus | null, stage?: JobStage | null }>({});

    // Ref to scroll to notes
    const notesInputRef = useRef<HTMLTextAreaElement>(null);

    const fetchJob = useCallback(async () => {
        try {
            const res = await fetch(`/api/jobs/${id}`);
            const json = await res.json();

            if (json.success) {
                const safeJob: Job = {
                    ...json.data,
                    activities: Array.isArray(json.data.activities) ? json.data.activities : []
                };

                setJob(safeJob);

                setEditForm({
                    company: json.data.company,
                    role: json.data.role,
                    link: json.data.link,
                    date_applied: toInputDate(json.data.date_applied),
                    description: json.data.description || ''
                });
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchJob();
    }, [fetchJob]);

    // TanStack Form for Adding Activity
    const form = useForm({
        defaultValues: {
            date: '',
            action: '',
            notes: ''
        },
        onSubmit: async ({ value }) => {
            if (!job) return;
            setIsSubmitting(true);

            const rawDate = value.date ? new Date(value.date) : new Date();
            const formattedDate = rawDate.toLocaleDateString('de-DE');

            const payload: AddActivityPayload = {
                type: 'ADD_ACTIVITY',
                date: formattedDate,
                action: value.action,
                notes: value.notes,
                updateStatus: pendingUpdates.status,
                updateStage: pendingUpdates.stage
            };

            // Optimistic UI Update
            if (pendingUpdates.status || pendingUpdates.stage) {
                setJob((prev: any) => prev ? ({
                    ...prev,
                    status: pendingUpdates.status || prev.status,
                    stage: pendingUpdates.stage || prev.stage
                }) : null);
            }

            try {
                await fetch(`/api/jobs/${id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                await fetchJob();
                form.reset();
                setPendingUpdates({});
            } catch (e) {
                console.error("Failed to add activity", e);
            } finally {
                setIsSubmitting(false);
            }
        }
    });

    const saveJobDetails = async () => {
        if (!job) return;
        setIsSubmitting(true);

        const displayDate = toGermanDateFromIso(editForm.date_applied) || job.date_applied;

        // Optimistic Update
        setJob({ ...job, ...editForm, date_applied: displayDate });

        try {
            await fetch(`/api/jobs/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'UPDATE_JOB',
                    company: editForm.company,
                    role: editForm.role,
                    link: editForm.link,
                    date_applied: editForm.date_applied,
                    description: editForm.description
                }),
            });
            await fetchJob();
            setIsEditing(false);
        } catch (e) {
            console.error(e);
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateJobField = async (field: 'status' | 'stage', value: JobStatus | JobStage) => {
        if (!job) return;
        setJob({ ...job, [field]: value });
        try {
            await fetch(`/api/jobs/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'UPDATE_JOB', [field]: value }),
            });
        } catch (e) {
            console.error(e);
        }
    };

    const handleQuickActionClick = (workflowItem: JobWorkflowItem) => {
        form.setFieldValue('action', workflowItem.label);
        form.setFieldValue('notes', '');
        setPendingUpdates({
            status: workflowItem.status,
            stage: workflowItem.stage
        });
        setTimeout(() => {
            notesInputRef.current?.focus();
        }, 50);
    };

    return {
        job,
        loading,
        isSubmitting,
        isEditing,
        setIsEditing,
        editForm,
        setEditForm,
        form,
        saveJobDetails,
        updateJobField,
        handleQuickActionClick,
        notesInputRef
    };
}

// src/app/jobs/[id]/page.tsx
'use client';
import { useEffect, useState, use, useRef } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import { useForm } from '@tanstack/react-form';
import { useTranslations } from 'next-intl';
import { JOB_STAGES, JOB_STATUSES, JOB_WORKFLOW } from '@/lib/jobConstants';
import type { JobStage, JobStatus, JobWorkflowItem } from '@/lib/jobConstants';
import type { Activity, Job } from '@/lib/types';
import { toGermanDateFromIso, toInputDate } from '@/lib/dateUtils';

type AddActivityPayload = {
    type: 'ADD_ACTIVITY';
    date: string;
    action: string;
    notes: string;
    updateStatus?: JobStatus | null;
    updateStage?: JobStage | null;
};

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const t = useTranslations('JobDetail');
    const tStatus = useTranslations('JobStatus');
    const tStage = useTranslations('JobStage');

    const [job, setJob] = useState<Job | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Edit Mode State - ADDED date_applied
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ company: '', role: '', link: '', date_applied: '', description: '' });

    // Pending Logic for Quick Actions
    const [pendingUpdates, setPendingUpdates] = useState<{ status?: JobStatus | null, stage?: JobStage | null }>({});

    // TanStack Form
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

    // Ref to scroll to notes when "Ablehnung" is clicked
    const notesInputRef = useRef<HTMLTextAreaElement>(null);

    // Initial Date Set
    useEffect(() => {
        // Set default date to today
        /* const today = new Date().toISOString().split('T')[0];
           form.setFieldValue('date', today);
           // NOTE: TanStack form defaultValues handled initial empty state, 
           // but if we want today's date prefilled: 
        */
    }, []);

    const fetchJob = async () => {
        try {
            const res = await fetch(`/api/jobs/${id}`);
            const json = await res.json();

            if (json.success) {
                // CLEAN FIX: Sanitize data here. Ensure activities is ALWAYS an array.
                const safeJob: Job = {
                    ...json.data,
                    activities: Array.isArray(json.data.activities) ? json.data.activities : []
                };

                setJob(safeJob);

                // Initialize edit form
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
    };

    useEffect(() => {
        fetchJob();
    }, [id]);

    // Save Job Details
    const saveJobDetails = async () => {
        if (!job) return;
        setIsSubmitting(true);

        // Convert Input "YYYY-MM-DD" back to "DD.MM.YYYY" for display/API
        const displayDate = toGermanDateFromIso(editForm.date_applied) || job.date_applied;

        // Optimistic Update
        setJob({ ...job, ...editForm, date_applied: displayDate });

        await fetch(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'UPDATE_JOB',
                company: editForm.company,
                role: editForm.role,
                link: editForm.link,
                date_applied: editForm.date_applied, // Send YYYY-MM-DD, backend handles conversion
                description: editForm.description
            }),
        });

        // Refresh to get the synced activity updates
        await fetchJob();

        setIsEditing(false);
        setIsSubmitting(false);
    };

    // Update Status/Stage
    const updateJobField = async (field: 'status' | 'stage', value: JobStatus | JobStage) => {
        if (!job) return;
        setJob({ ...job, [field]: value });
        await fetch(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'UPDATE_JOB', [field]: value }),
        });
    };

    // Smart Quick Action Handler
    const handleQuickClick = (workflowItem: JobWorkflowItem) => {
        // Prefill form
        form.setFieldValue('action', workflowItem.label);
        form.setFieldValue('notes', ''); // Clear notes for fresh start

        // Set pending updates
        setPendingUpdates({
            status: workflowItem.status,
            stage: workflowItem.stage
        });

        // Focus notes immediately
        setTimeout(() => {
            notesInputRef.current?.focus();
        }, 50);
    };

    if (loading) return <div className="p-12 text-center text-gray-500">{t('loading')}</div>;
    if (!job) return <div className="p-12 text-center text-red-500">{t('notFound')}</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-background p-6 md:p-10">
            <div className="max-w-5xl mx-auto">
                <Link href="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition">
                    {t('backToDashboard')}
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">

                        {/* Header Card */}
                        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6">
                            {!isEditing ? (
                                // VIEW MODE
                                <>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h1 className="text-3xl font-bold text-gray-900 dark:text-foreground">{job.company}</h1>
                                            <h2 className="text-lg text-gray-600 dark:text-muted-foreground font-medium">{job.role}</h2>
                                        </div>
                                        <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 p-2">
                                            {t('edit')}
                                        </button>
                                    </div>
                                    <div className="mb-6">
                                        {job.link && (
                                            <a href={job.link} target="_blank" className="text-blue-600 dark:text-blue-400 hover:underline text-sm block">{t('jobAdvertisement')}</a>
                                        )}
                                        <span className="text-sm text-gray-400 block mt-1">{t('applied', { date: job.date_applied })}</span>
                                    </div>
                                </>
                            ) : (
                                // EDIT MODE
                                <div className="space-y-4 mb-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase">{t('company')}</label>
                                            <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                                value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase">{t('date')}</label>
                                            <input type="date" className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                                value={editForm.date_applied} onChange={e => setEditForm({ ...editForm, date_applied: e.target.value })} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">{t('role')}</label>
                                        <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                            value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">{t('link')}</label>
                                        <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                            value={editForm.link} onChange={e => setEditForm({ ...editForm, link: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">{t('description')}</label>
                                        <textarea className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2 font-mono text-xs"
                                            rows={6}
                                            value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button onClick={saveJobDetails} disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">{t('save')}</button>
                                        <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm">{t('cancel')}</button>
                                    </div>
                                </div>
                            )}
                            {/* ... Status Controls ... */}
                            <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-muted/50 p-4 rounded-lg border border-gray-100 dark:border-border">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('status')}</label>
                                    <select
                                        value={job.status}
                                        onChange={(e) => updateJobField('status', e.target.value as JobStatus)}
                                        className="w-full bg-white dark:bg-card border border-gray-300 dark:border-border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {JOB_STATUSES.map(s => (
                                            <option key={s} value={s}>{tStatus(s)}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">{t('stage')}</label>
                                    <select
                                        value={job.stage}
                                        onChange={(e) => updateJobField('stage', e.target.value as JobStage)}
                                        className="w-full bg-white dark:bg-card border border-gray-300 dark:border-border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {JOB_STAGES.map(s => (
                                            <option key={s} value={s}>{tStage(s)}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Description Card */}
                        {job.description && (
                            <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6 mb-6">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-foreground mb-4">{t('jobDescription')}</h3>
                                <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                                    <ReactMarkdown>{job.description}</ReactMarkdown>
                                </div>
                            </div>
                        )}

                        {/* Activity Log */}
                        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-foreground mb-6">{t('activityLog')}</h3>
                            <div className="relative border-l-2 border-gray-100 dark:border-border ml-3 space-y-8">
                                {job.activities.slice().reverse().map((act: Activity) => (
                                    <div key={act.id} className="relative pl-8">
                                        <div className="absolute -left-2.25 top-1 w-4 h-4 bg-blue-100 dark:bg-blue-900 border-2 border-blue-500 rounded-full"></div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                                            <span className="font-semibold text-gray-900 dark:text-foreground">{act.action}</span>
                                            <span className="text-xs text-gray-500">{act.date}</span>
                                        </div>
                                        {act.notes && act.notes !== 'Initial entry' && (
                                            <div className="text-sm text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-muted/50 p-3 rounded mt-1 border border-gray-100 dark:border-border whitespace-pre-wrap">{act.notes}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN (Add Activity) */}
                    <div className="space-y-6">
                        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6 sticky top-6">
                            <h3 className="font-bold text-gray-800 dark:text-foreground mb-4">{t('addNewActivity')}</h3>
                            <form onSubmit={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                form.handleSubmit();
                            }}>
                                <div className="mb-3">
                                    <form.Field
                                        name="date"
                                        children={(field) => (
                                            <>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">{t('date')}</label>
                                                <input
                                                    type="date"
                                                    disabled={isSubmitting}
                                                    name={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                    className="w-full border border-gray-300 dark:border-border dark:bg-background rounded px-3 py-2 text-sm"
                                                />
                                            </>
                                        )}
                                    />
                                </div>
                                <div className="mb-3">
                                    <form.Field
                                        name="action"
                                        validators={{
                                            onChange: ({ value }) => !value ? t('actionRequired') : undefined
                                        }}
                                        children={(field) => (
                                            <>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">{t('action')}</label>
                                                <input
                                                    type="text"
                                                    required
                                                    disabled={isSubmitting}
                                                    name={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                    className="w-full border border-gray-300 dark:border-border dark:bg-background rounded px-3 py-2 text-sm"
                                                />
                                                {field.state.meta.errors ? (
                                                    <em role="alert" className="text-red-500 text-xs">{field.state.meta.errors.join(', ')}</em>
                                                ) : null}
                                            </>
                                        )}
                                    />
                                </div>
                                <div className="mb-4">
                                    <form.Field
                                        name="notes"
                                        children={(field) => (
                                            <>
                                                <label className="block text-xs font-medium text-gray-500 mb-1">{t('notes')}</label>
                                                <textarea
                                                    rows={3}
                                                    ref={notesInputRef}
                                                    disabled={isSubmitting}
                                                    name={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    onChange={(e) => field.handleChange(e.target.value)}
                                                    className="w-full border border-gray-300 dark:border-border dark:bg-background rounded px-3 py-2 text-sm"
                                                />
                                            </>
                                        )}
                                    />
                                </div>
                                <form.Subscribe
                                    selector={(state) => [state.canSubmit, state.isSubmitting]}
                                    children={([canSubmit, isSubmitting]) => (
                                        <button
                                            type="submit"
                                            disabled={!canSubmit || isSubmitting}
                                            className="w-full bg-blue-600 text-white font-medium py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
                                        >
                                            {isSubmitting ? t('adding') : t('addLogEntry')}
                                        </button>
                                    )}
                                />
                            </form>

                            {/* NEW DYNAMIC BUTTONS */}
                            <div className="flex flex-col gap-2 mt-6">
                                {JOB_WORKFLOW.map((item) => (
                                    <button
                                        key={item.label}
                                        onClick={() => handleQuickClick(item)}
                                        disabled={isSubmitting}
                                        className="text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-muted hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 rounded border border-gray-200 dark:border-border transition flex justify-between items-center group"
                                    >
                                        <span>{item.label}</span>
                                        {/* Hint on hover */}
                                        {(item.status || item.stage) && (
                                            <span className="text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                                → {item.status && tStatus(item.status) + (item.stage ? ` / ${tStage(item.stage)}` : '')}
                                                {!item.status && item.stage ? `→ ${tStage(item.stage)}` : ''}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

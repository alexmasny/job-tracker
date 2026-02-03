// src/app/jobs/[id]/page.tsx
'use client';
import { useEffect, useState, use, useRef } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';

// --- CONFIGURATION: Workflow Map ---
// Hier definieren wir die Aktionen und deren Auswirkung auf Status und Phase
const JOB_WORKFLOW = [
    {
        label: "📞 1. Kennenlerngespräch",
        status: "Interviewing",
        stage: "1st interview"
    },
    {
        label: "💻 Tech-Interview / Challenge",
        status: "Interviewing",
        stage: "Tech Challenge"
    },
    {
        label: "📞 2. Vertiefungsgespräch",
        status: "Interviewing",
        stage: "2nd interview"
    },
    {
        label: "🏁 Finales Interview",
        status: "Interviewing",
        stage: "Last Interview"
    },
    {
        label: "🤝 Angebot erhalten",
        status: "Decision needed",
        stage: "Offer"
    },
    {
        label: "📝 Follow-up Email gesendet",
        status: null, // null means "do not change status"
        stage: null
    },
    {
        label: "❌ Absage (Ablehnung)",
        status: "No hire",
        stage: "Rejected"
    },
    {
        label: "❌ Ghosting / Keine Antwort",
        status: "No answer",
        stage: "Rejected"
    }
];

interface Activity {
    id: string;
    date: string;
    action: string;
    notes: string;
}

interface JobDetail {
    id: string;
    company: string;
    role: string;
    status: string;
    stage: string;
    link: string;
    date_applied: string;
    notes: string;
    description: string;
    activities: Activity[]; // We strictly expect an array
}

// Helper: Convert "15.01.2025" -> "2025-01-15" for HTML Input
const toInputDate = (deDate: string) => {
    if (!deDate) return '';
    const parts = deDate.split('.');
    if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
    return '';
};

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Edit Mode State - ADDED date_applied
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ company: '', role: '', link: '', date_applied: '', description: '' });

    // Activity Form State
    const [activityForm, setActivityForm] = useState({
        date: '',
        action: '',
        notes: ''
    });

    // Ref to scroll to notes when "Ablehnung" is clicked
    const notesInputRef = useRef<HTMLTextAreaElement>(null);

    const fetchJob = async () => {
        try {
            const res = await fetch(`/api/jobs/${id}`);
            const json = await res.json();

            if (json.success) {
                // CLEAN FIX: Sanitize data here. Ensure activities is ALWAYS an array.
                const safeJob = {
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
        let displayDate = job.date_applied;
        if (editForm.date_applied) {
            const [y, m, d] = editForm.date_applied.split('-');
            displayDate = `${d}.${m}.${y}`;
        }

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
    const updateJobField = async (field: 'status' | 'stage', value: string) => {
        if (!job) return;
        setJob({ ...job, [field]: value });
        await fetch(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'UPDATE_JOB', [field]: value }),
        });
    };

    // Add Activity Handler
    const handleAddActivity = async (e?: React.FormEvent, quickActionLabel?: string, updateStatus?: string | null, updateStage?: string | null) => {
        if (e) e.preventDefault();
        if (!job) return;

        setIsSubmitting(true);

        const rawDate = activityForm.date ? new Date(activityForm.date) : new Date();
        const formattedDate = rawDate.toLocaleDateString('de-DE');
        const actionText = quickActionLabel || activityForm.action;

        // payload creation
        const payload: any = {
            type: 'ADD_ACTIVITY',
            date: formattedDate,
            action: actionText,
            notes: activityForm.notes,
            updateStatus: updateStatus,
            updateStage: updateStage
        };

        // Optimistic UI Update (if we have status instructions)
        if (updateStatus || updateStage) {
            setJob((prev: any) => prev ? ({
                ...prev,
                status: updateStatus || prev.status,
                stage: updateStage || prev.stage
            }) : null);
        }

        await fetch(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        setActivityForm({ date: '', action: '', notes: '' });
        await fetchJob();
        setIsSubmitting(false);
    };

    // Smart Quick Action Handler
    const handleQuickClick = (workflowItem: typeof JOB_WORKFLOW[0]) => {
        // If Rejection ("Absage") or "No Answer" -> Pre-fill form so user can add notes optionally
        // We check 'No hire' status or 'Rejected' stage to identify these cases roughly, or just rely on manual check
        // For now, let's say if it maps to "No hire" or "No answer" status, we pause for notes.
        const isNegative = workflowItem.status === 'No hire' || workflowItem.status === 'No answer';

        if (isNegative) {
            setActivityForm(prev => ({ ...prev, action: workflowItem.label, notes: '' }));
            // Focus the notes field
            setTimeout(() => notesInputRef.current?.focus(), 100);

            // Note: The user still needs to click "Add Log Entry" to submit, 
            // BUT we need to make sure `handleAddActivity` picks up the status changes from this specific item.
            // This is tricky because `handleAddActivity` normally uses `activityForm` state which doesn't store the target status.

            // SOLUTON: We will just submit it immediately for now to follow the requested "Click -> Done" flow.
            // If the user *wants* to add notes for rejection, they can do it via the standard form or we just auto-submit.
            // The user request implied "Click button -> we know status -> send request".
            // So to match the requested solution exactly:
            handleAddActivity(undefined, workflowItem.label, workflowItem.status, workflowItem.stage);

        } else {
            // Otherwise submit immediately
            handleAddActivity(undefined, workflowItem.label, workflowItem.status, workflowItem.stage);
        }
    };

    if (loading) return <div className="p-12 text-center text-gray-500">Loading...</div>;
    if (!job) return <div className="p-12 text-center text-red-500">Job not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-background p-6 md:p-10">
            <div className="max-w-5xl mx-auto">
                <Link href="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition">
                    ← Back to Dashboard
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
                                            ✏️ Edit
                                        </button>
                                    </div>
                                    <div className="mb-6">
                                        {job.link && (
                                            <a href={job.link} target="_blank" className="text-blue-600 dark:text-blue-400 hover:underline text-sm block">Job Advertisement ↗</a>
                                        )}
                                        <span className="text-sm text-gray-400 block mt-1">Applied: {job.date_applied}</span>
                                    </div>
                                </>
                            ) : (
                                // EDIT MODE
                                <div className="space-y-4 mb-6">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase">Company</label>
                                            <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                                value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase">Date Applied</label>
                                            <input type="date" className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                                value={editForm.date_applied} onChange={e => setEditForm({ ...editForm, date_applied: e.target.value })} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Role</label>
                                        <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                            value={editForm.role} onChange={e => setEditForm({ ...editForm, role: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Link</label>
                                        <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                                            value={editForm.link} onChange={e => setEditForm({ ...editForm, link: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Description</label>
                                        <textarea className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2 font-mono text-xs"
                                            rows={6}
                                            value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button onClick={saveJobDetails} disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Save</button>
                                        <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm">Cancel</button>
                                    </div>
                                </div>
                            )}
                            {/* ... Status Controls ... */}
                            <div className="grid grid-cols-2 gap-4 bg-gray-50 dark:bg-muted/50 p-4 rounded-lg border border-gray-100 dark:border-border">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status</label>
                                    <select
                                        value={job.status}
                                        onChange={(e) => updateJobField('status', e.target.value)}
                                        className="w-full bg-white dark:bg-card border border-gray-300 dark:border-border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {['Planned', 'Waiting', 'Interviewing', 'Decision needed', 'No hire', 'Done', 'No answer'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Stage</label>
                                    <select
                                        value={job.stage}
                                        onChange={(e) => updateJobField('stage', e.target.value)}
                                        className="w-full bg-white dark:bg-card border border-gray-300 dark:border-border rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {['CV', '1st interview', '2nd interview', 'Tech Challenge', 'Last Interview', 'Offer', 'Rejected'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Description Card */}
                        {job.description && (
                            <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6 mb-6">
                                <h3 className="text-lg font-bold text-gray-800 dark:text-foreground mb-4">Job Description</h3>
                                <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                                    <ReactMarkdown>{job.description}</ReactMarkdown>
                                </div>
                            </div>
                        )}

                        {/* Activity Log */}
                        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6">
                            <h3 className="text-lg font-bold text-gray-800 dark:text-foreground mb-6">Activity Log</h3>
                            <div className="relative border-l-2 border-gray-100 dark:border-border ml-3 space-y-8">
                                {job.activities.slice().reverse().map((act: any) => (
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
                            <h3 className="font-bold text-gray-800 dark:text-foreground mb-4">Add New Activity</h3>
                            <form onSubmit={(e) => handleAddActivity(e)}>
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
                                    <input type="date" className="w-full border border-gray-300 dark:border-border dark:bg-background rounded px-3 py-2 text-sm"
                                        value={activityForm.date} onChange={e => setActivityForm({ ...activityForm, date: e.target.value })} />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Action</label>
                                    <input type="text" className="w-full border border-gray-300 dark:border-border dark:bg-background rounded px-3 py-2 text-sm" required
                                        value={activityForm.action} onChange={e => setActivityForm({ ...activityForm, action: e.target.value })} />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
                                    <textarea rows={3} ref={notesInputRef} className="w-full border border-gray-300 dark:border-border dark:bg-background rounded px-3 py-2 text-sm"
                                        value={activityForm.notes} onChange={e => setActivityForm({ ...activityForm, notes: e.target.value })} />
                                </div>
                                <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-medium py-2 rounded hover:bg-blue-700 transition disabled:opacity-50">Add Log Entry</button>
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
                                                → {item.status && item.status + (item.stage ? ` / ${item.stage}` : '')}
                                                {!item.status && item.stage ? `→ ${item.stage}` : ''}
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
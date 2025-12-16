// src/app/jobs/[id]/page.tsx
'use client';
import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// --- CONFIGURATION: Quick Actions ---
const QUICK_ACTIONS = [
    "📞 Erstes Vorstellungsgespräch",
    "📞 Zweites Tech-Interview",
    "💻 Tech Challenge",
    "🤝 Angebot erhalten",
    "📝 Follow-up Email sent",
    "❌ Ablehnung",
    "❌ Absage meinerseits"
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
    activities: Activity[];
}

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
    // Unwrap params using React.use() for Next.js 15+ compatibility
    const { id } = use(params);

    const [job, setJob] = useState<JobDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Activity Form State
    const [activityForm, setActivityForm] = useState({
        date: '',
        action: '',
        notes: ''
    });

    // Fetch Data
    const fetchJob = async () => {
        try {
            const res = await fetch(`/api/jobs/${id}`);
            const json = await res.json();
            if (json.success) setJob(json.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJob();
    }, [id]);

    // Update Status/Stage
    const updateJobField = async (field: 'status' | 'stage', value: string) => {
        if (!job) return;

        // Optimistic UI Update (Change it instantly on screen)
        setJob({ ...job, [field]: value });

        // Send to backend
        await fetch(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'UPDATE_JOB', [field]: value }),
        });
    };

    // Add Activity Handler
    const handleAddActivity = async (e?: React.FormEvent, quickAction?: string) => {
        if (e) e.preventDefault();
        if (!job) return;

        setIsSubmitting(true);

        // Logic: Use picked date OR Today's date (German format: DD.MM.YYYY)
        const rawDate = activityForm.date ? new Date(activityForm.date) : new Date();
        const formattedDate = rawDate.toLocaleDateString('de-DE');

        const actionText = quickAction || activityForm.action;

        // Submit
        await fetch(`/api/jobs/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'ADD_ACTIVITY',
                date: formattedDate,
                action: actionText,
                notes: activityForm.notes
            }),
        });

        // Reset and Refresh
        setActivityForm({ date: '', action: '', notes: '' });
        await fetchJob();
        setIsSubmitting(false);
    };

    if (loading) return <div className="p-12 text-center text-gray-500">Loading details...</div>;
    if (!job) return <div className="p-12 text-center text-red-500">Job not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="max-w-5xl mx-auto">

                {/* Navigation */}
                <Link href="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition">
                    ← Back to Dashboard
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* LEFT COLUMN: Job Info */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* 1. Header Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">{job.company}</h1>
                                    <h2 className="text-lg text-gray-600 font-medium">{job.role}</h2>
                                </div>
                                <div className="text-right text-sm text-gray-400">
                                    Applied: {job.date_applied}
                                </div>
                            </div>

                            {job.link && (
                                <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm inline-flex items-center gap-1 mb-6">
                                    Job Advertisement ↗
                                </a>
                            )}

                            {/* Status Controls */}
                            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status</label>
                                    <select
                                        value={job.status}
                                        onChange={(e) => updateJobField('status', e.target.value)}
                                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {['Waiting', 'Interviewing', 'Decision needed', 'No hire', 'Done', 'No answer'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Stage</label>
                                    <select
                                        value={job.stage}
                                        onChange={(e) => updateJobField('stage', e.target.value)}
                                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {['CV', '1st interview', '2nd interview', 'Tech Challenge', 'Offer', 'Rejected'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* 2. Activity Log */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-6">Activity Log</h3>

                            <div className="relative border-l-2 border-gray-100 ml-3 space-y-8">
                                {job.activities.length === 0 && (
                                    <p className="text-gray-400 text-sm pl-6">No activities recorded yet.</p>
                                )}

                                {/* Render Activities (Reversed chronologically) */}
                                {job.activities.slice().reverse().map((act) => (
                                    <div key={act.id} className="relative pl-8">
                                        {/* Timeline Dot */}
                                        <div className="absolute -left-[9px] top-1 w-4 h-4 bg-blue-100 border-2 border-blue-500 rounded-full"></div>

                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                                            <span className="font-semibold text-gray-900">{act.action}</span>
                                            <span className="text-xs text-gray-500">{act.date}</span>
                                        </div>

                                        {act.notes && act.notes !== 'Initial entry' && (
                                            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded mt-1 border border-gray-100 whitespace-pre-wrap">
                                                {act.notes}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: Action Panel */}
                    <div className="space-y-6">

                        {/* New Activity Form */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
                            <h3 className="font-bold text-gray-800 mb-4">Add New Activity</h3>

                            <form onSubmit={(e) => handleAddActivity(e)}>
                                {/* Date Picker */}
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Date (Leave empty for Today)</label>
                                    <input
                                        type="date"
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                                        value={activityForm.date}
                                        onChange={e => setActivityForm({...activityForm, date: e.target.value})}
                                    />
                                </div>

                                {/* Action Input */}
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Action / Event</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Call with Recruiter"
                                        required
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                                        value={activityForm.action}
                                        onChange={e => setActivityForm({...activityForm, action: e.target.value})}
                                    />
                                </div>

                                {/* Notes Input */}
                                <div className="mb-4">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
                                    <textarea
                                        rows={3}
                                        placeholder="Details..."
                                        className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-blue-500 focus:border-blue-500"
                                        value={activityForm.notes}
                                        onChange={e => setActivityForm({...activityForm, notes: e.target.value})}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full bg-blue-600 text-white font-medium py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Saving...' : 'Add Log Entry'}
                                </button>
                            </form>

                            {/* Divider */}
                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                                <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400">Or Quick Add</span></div>
                            </div>

                            {/* Quick Actions */}
                            <div className="flex flex-col gap-2">
                                {QUICK_ACTIONS.map(action => (
                                    <button
                                        key={action}
                                        onClick={() => handleAddActivity(undefined, action)}
                                        disabled={isSubmitting}
                                        className="text-left px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 rounded border border-gray-200 transition"
                                    >
                                        {action}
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
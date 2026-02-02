// src/app/jobs/[id]/page.tsx
'use client';
import { useEffect, useState, use, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// --- CONFIGURATION: Quick Actions ---
const QUICK_ACTIONS = [
    "📞 Erstes Vorstellungsgespräch",
    "📞 Zweites Tech-Interview",
    "💻 Tech Challenge",
    "🎗️ Erinnerung von meiner Seite",
    "📝 Follow-up Email gesendet",
    "❌ Ablehnung",
    "❌ Keine Antwort",
    "🤝 Angebot erhalten"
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
    const [editForm, setEditForm] = useState({ company: '', role: '', link: '', date_applied: '' });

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
          date_applied: toInputDate(json.data.date_applied)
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
                date_applied: editForm.date_applied // Send YYYY-MM-DD, backend handles conversion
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
    const handleAddActivity = async (e?: React.FormEvent, quickAction?: string) => {
        if (e) e.preventDefault();
        if (!job) return;

        setIsSubmitting(true);

        const rawDate = activityForm.date ? new Date(activityForm.date) : new Date();
        const formattedDate = rawDate.toLocaleDateString('de-DE');
        const actionText = quickAction || activityForm.action;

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

        setActivityForm({ date: '', action: '', notes: '' });
        await fetchJob();
        setIsSubmitting(false);
    };

    // Smart Quick Action Handler
    const handleQuickClick = (action: string) => {
        // If Rejection or Withdrawal -> Pre-fill form so user can add notes
        if (action.includes('❌') || action.includes('📞')) {
            //  || action.includes("Keine Antwort")
            setActivityForm(prev => ({ ...prev, action: action, notes: '' }));
            // Focus the notes field to encourage pasting the email
            setTimeout(() => notesInputRef.current?.focus(), 100);
        } else {
            // Otherwise submit immediately
            handleAddActivity(undefined, action);
        }
    };

    if (loading) return <div className="p-12 text-center text-gray-500">Loading...</div>;
    if (!job) return <div className="p-12 text-center text-red-500">Job not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-10">
            <div className="max-w-5xl mx-auto">
                <Link href="/" className="inline-flex items-center text-gray-500 hover:text-blue-600 mb-6 transition">
                    ← Back to Dashboard
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">

                        {/* Header Card */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            {!isEditing ? (
                                // VIEW MODE
                                <>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h1 className="text-3xl font-bold text-gray-900">{job.company}</h1>
                                            <h2 className="text-lg text-gray-600 font-medium">{job.role}</h2>
                                        </div>
                                        <button onClick={() => setIsEditing(true)} className="text-gray-400 hover:text-blue-600 p-2">
                                            ✏️ Edit
                                        </button>
                                    </div>
                                    <div className="mb-6">
                                        {job.link && (
                                            <a href={job.link} target="_blank" className="text-blue-600 hover:underline text-sm block">Job Advertisement ↗</a>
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
                                            <input className="w-full border border-gray-300 rounded p-2"
                                                   value={editForm.company} onChange={e => setEditForm({...editForm, company: e.target.value})} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase">Date Applied</label>
                                            <input type="date" className="w-full border border-gray-300 rounded p-2"
                                                   value={editForm.date_applied} onChange={e => setEditForm({...editForm, date_applied: e.target.value})} />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Role</label>
                                        <input className="w-full border border-gray-300 rounded p-2"
                                               value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase">Link</label>
                                        <input className="w-full border border-gray-300 rounded p-2"
                                               value={editForm.link} onChange={e => setEditForm({...editForm, link: e.target.value})} />
                                    </div>
                                    <div className="flex gap-2 pt-2">
                                        <button onClick={saveJobDetails} disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">Save</button>
                                        <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm">Cancel</button>
                                    </div>
                                </div>
                            )}
                            {/* ... Status Controls remain the same ... */}
                            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status</label>
                                    <select
                                        value={job.status}
                                        onChange={(e) => updateJobField('status', e.target.value)}
                                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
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
                                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                    >
                                        {['CV', '1st interview', '2nd interview', 'Tech Challenge', 'Last Interview', 'Offer', 'Rejected'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Activity Log */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-6">Activity Log</h3>
                            <div className="relative border-l-2 border-gray-100 ml-3 space-y-8">
                                {job.activities.slice().reverse().map((act: any) => (
                                    <div key={act.id} className="relative pl-8">
                                        <div className="absolute -left-[9px] top-1 w-4 h-4 bg-blue-100 border-2 border-blue-500 rounded-full"></div>
                                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                                            <span className="font-semibold text-gray-900">{act.action}</span>
                                            <span className="text-xs text-gray-500">{act.date}</span>
                                        </div>
                                        {act.notes && act.notes !== 'Initial entry' && (
                                            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded mt-1 border border-gray-100 whitespace-pre-wrap">{act.notes}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN (Add Activity) - Keep existing code */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
                            <h3 className="font-bold text-gray-800 mb-4">Add New Activity</h3>
                            <form onSubmit={(e) => handleAddActivity(e)}>
                                {/* ... Keep form inputs ... */}
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
                                    <input type="date" className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                           value={activityForm.date} onChange={e => setActivityForm({...activityForm, date: e.target.value})} />
                                </div>
                                <div className="mb-3">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Action</label>
                                    <input type="text" className="w-full border border-gray-300 rounded px-3 py-2 text-sm" required
                                           value={activityForm.action} onChange={e => setActivityForm({...activityForm, action: e.target.value})} />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Notes</label>
                                    <textarea rows={3} className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                                              value={activityForm.notes} onChange={e => setActivityForm({...activityForm, notes: e.target.value})} />
                                </div>
                                <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-medium py-2 rounded hover:bg-blue-700 transition disabled:opacity-50">Add Log Entry</button>
                            </form>
                            <div className="flex flex-col gap-2 mt-6">
                                {QUICK_ACTIONS.map(action => (
                                    <button key={action} onClick={() => handleQuickClick(action)} disabled={isSubmitting}
                                            className="text-left px-3 py-2 text-sm text-gray-700 bg-gray-50 hover:bg-blue-50 rounded border border-gray-200">{action}</button>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
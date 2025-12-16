'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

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

export default function JobDetailPage({ params }: { params: { id: string } }) {
    const [job, setJob] = useState<JobDetail | null>(null);
    const [loading, setLoading] = useState(true);

    // Form State for new Activity
    const [newActivity, setNewActivity] = useState({ date: '', action: '', notes: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchJob = async () => {
        const res = await fetch(`/api/jobs/${params.id}`);
        const json = await res.json();
        if (json.success) setJob(json.data);
        setLoading(false);
    };

    useEffect(() => {
        fetchJob();
    }, [params.id]);

    const updateStatus = async (field: 'status' | 'stage', value: string) => {
        if (!job) return;
        // Optimistic Update (update UI immediately)
        setJob({ ...job, [field]: value });

        await fetch(`/api/jobs/${job.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'UPDATE_JOB', [field]: value }),
        });
    };

    const addActivity = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!job) return;
        setIsSubmitting(true);

        const dateToSave = newActivity.date || new Date().toLocaleDateString('de-DE');

        await fetch(`/api/jobs/${job.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: 'ADD_ACTIVITY',
                date: dateToSave,
                action: newActivity.action,
                notes: newActivity.notes
            }),
        });

        setNewActivity({ date: '', action: '', notes: '' });
        await fetchJob(); // Refresh list
        setIsSubmitting(false);
    };

    if (loading) return <div className="p-8">Loading details...</div>;
    if (!job) return <div className="p-8">Job not found</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-4xl mx-auto">
                <Link href="/public" className="text-blue-600 hover:underline mb-4 inline-block">← Back to Dashboard</Link>

                {/* Header Card */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">{job.company}</h1>
                            <p className="text-xl text-gray-600">{job.role}</p>
                            {job.link && (
                                <a href={job.link} target="_blank" className="text-blue-500 hover:underline text-sm mt-1 block">
                                    View Job Ad ↗
                                </a>
                            )}
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-500 mb-1">Date Applied: {job.date_applied}</div>
                        </div>
                    </div>

                    <hr className="my-6" />

                    {/* Controls */}
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
                            <select
                                value={job.status}
                                onChange={(e) => updateStatus('status', e.target.value)}
                                className="block w-full rounded border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                            >
                                <option>Waiting</option>
                                <option>Interviewing</option>
                                <option>Decision needed</option>
                                <option>No hire</option>
                                <option>No answer</option>
                                <option>Done</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Current Stage</label>
                            <select
                                value={job.stage}
                                onChange={(e) => updateStatus('stage', e.target.value)}
                                className="block w-full rounded border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-2 border"
                            >
                                <option>CV</option>
                                <option>1st interview</option>
                                <option>2nd interview</option>
                                <option>Tech Challenge</option>
                                <option>Offer</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Timeline / Activities */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-bold mb-6">Activity Log</h2>

                    {/* Add New Activity Form */}
                    <form onSubmit={addActivity} className="bg-gray-50 p-4 rounded mb-8 border border-gray-200">
                        <h3 className="text-sm font-bold text-gray-700 mb-3">Add New Activity</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <input
                                type="text"
                                placeholder="Action (e.g. Call with HR)"
                                className="border p-2 rounded"
                                required
                                value={newActivity.action}
                                onChange={e => setNewActivity({...newActivity, action: e.target.value})}
                            />
                            <input
                                type="text"
                                placeholder="Notes (optional)"
                                className="border p-2 rounded"
                                value={newActivity.notes}
                                onChange={e => setNewActivity({...newActivity, notes: e.target.value})}
                            />
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="bg-blue-600 text-white rounded p-2 hover:bg-blue-700"
                            >
                                {isSubmitting ? 'Adding...' : 'Add Log'}
                            </button>
                        </div>
                    </form>

                    {/* List */}
                    <div className="space-y-6">
                        {job.activities.length === 0 && <p className="text-gray-400">No activities recorded yet.</p>}

                        {job.activities.slice().reverse().map((activity) => (
                            <div key={activity.id} className="relative pl-8 border-l-2 border-gray-200 last:border-0 pb-6">
                                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-500 border-2 border-white"></div>
                                <div className="text-sm text-gray-500 mb-1">{activity.date}</div>
                                <div className="font-semibold text-gray-900">{activity.action}</div>
                                {activity.notes && <div className="text-gray-600 text-sm mt-1 bg-gray-50 p-2 rounded">{activity.notes}</div>}
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
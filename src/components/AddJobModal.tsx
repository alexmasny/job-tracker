// src/components/AddJobModal.tsx
import React, { useState } from 'react';

interface AddJobModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AddJobModal({ isOpen, onClose, onSuccess }: AddJobModalProps) {
    const [loading, setLoading] = useState(false);

    // Initialize with Today's date (YYYY-MM-DD format for HTML input)
    const [formData, setFormData] = useState({
        company: '',
        role: '',
        link: '',
        notes: '',
        date: new Date().toISOString().split('T')[0], // Default to today
        status: 'Waiting',
        description: ''
    });

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('/api/jobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                // Reset form (keep date as today for next time)
                setFormData({
                    company: '',
                    role: '',
                    link: '',
                    notes: '',
                    date: new Date().toISOString().split('T')[0],
                    status: 'Waiting',
                    description: ''
                });
                onSuccess();
                onClose();
            } else {
                alert('Error adding job');
            }
        } catch (error) {
            console.error(error);
            alert('Error adding job');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card text-foreground rounded-lg shadow-xl w-full max-w-md p-6 relative border border-border">
                <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                    ✕
                </button>

                <h2 className="text-xl font-bold mb-4">Add New Application</h2>

                <form onSubmit={handleSubmit} className="space-y-4">

                    {/* NEW DATE FIELD */}
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Date Applied</label>
                        <input
                            type="date"
                            required
                            className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.date}
                            onChange={e => setFormData({ ...formData, date: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Company Name</label>
                        <input
                            required
                            className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.company}
                            onChange={e => setFormData({ ...formData, company: e.target.value })}
                            placeholder="e.g. Google"
                        />
                    </div>

                    {/* Status Selector */}
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Initial Status</label>
                        <div className="flex gap-4">
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    name="status"
                                    className="mr-2"
                                    checked={formData.status === 'Waiting'}
                                    onChange={() => setFormData({ ...formData, status: 'Waiting' })}
                                />
                                <span className="text-sm bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-2 py-0.5 rounded">Waiting (Applied)</span>
                            </label>
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="radio"
                                    name="status"
                                    className="mr-2"
                                    checked={formData.status === 'Planned'}
                                    onChange={() => setFormData({ ...formData, status: 'Planned' })}
                                />
                                <span className="text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded">Planned (To do)</span>
                            </label>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Role / Position</label>
                        <input
                            required
                            className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.role}
                            onChange={e => setFormData({ ...formData, role: e.target.value })}
                            placeholder="e.g. Frontend Engineer"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Link to Job Ad</label>
                        <input
                            type="url"
                            className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                            value={formData.link}
                            onChange={e => setFormData({ ...formData, link: e.target.value })}
                            placeholder="https://..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">
                            Job Description <span className="text-xs text-muted-foreground">(Markdown supported)</span>
                        </label>
                        <textarea
                            className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xs"
                            rows={5}
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            placeholder="## Responsibilities..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Notes</label>
                        <textarea
                            className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                            rows={3}
                            value={formData.notes}
                            onChange={e => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="Referral, salary range, tech stack..."
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-muted-foreground hover:bg-muted rounded"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Add Application'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
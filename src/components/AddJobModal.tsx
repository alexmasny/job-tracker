// src/components/AddJobModal.tsx
import React, { useState } from 'react';
import { useForm } from '@tanstack/react-form';
import { useTranslations } from 'next-intl';

interface AddJobModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AddJobModal({ isOpen, onClose, onSuccess }: AddJobModalProps) {
    const t = useTranslations('AddJobModal');
    const [loading, setLoading] = useState(false);

    const form = useForm({
        defaultValues: {
            date: new Date().toISOString().split('T')[0], // Default to today
            company: '',
            role: '',
            link: '',
            notes: '',
            status: 'Waiting',
            description: ''
        },
        onSubmit: async ({ value }) => {
            setLoading(true);

            try {
                const res = await fetch('/api/jobs', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(value),
                });

                if (res.ok) {
                    form.reset();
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
        }
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-card text-foreground rounded-lg shadow-xl w-full max-w-md p-6 relative border border-border overflow-y-auto max-h-[90vh]">
                <button onClick={onClose} className="absolute top-4 right-4 text-muted-foreground hover:text-foreground">
                    ✕
                </button>

                <h2 className="text-xl font-bold mb-4">{t('title')}</h2>

                <form onSubmit={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    form.handleSubmit();
                }} className="space-y-4">

                    {/* 1. DATE FIELD */}
                    <div>
                        <form.Field
                            name="date"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">{t('dateApplied')}</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                    />
                                </>
                            )}
                        />
                    </div>

                    {/* 2. ROLE / POSITION (Moved up) */}
                    <div>
                        <form.Field
                            name="role"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">{t('role')}</label>
                                    <input
                                        required
                                        className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="e.g. Frontend Engineer"
                                    />
                                </>
                            )}
                        />
                    </div>

                    {/* 3. COMPANY NAME */}
                    <div>
                        <form.Field
                            name="company"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">{t('company')}</label>
                                    <input
                                        required
                                        className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="e.g. Google"
                                    />
                                </>
                            )}
                        />
                    </div>

                    {/* 4. LINK */}
                    <div>
                        <form.Field
                            name="link"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">{t('link')}</label>
                                    <input
                                        type="url"
                                        className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="https://..."
                                    />
                                </>
                            )}
                        />
                    </div>

                    {/* 5. DESCRIPTION */}
                    <div>
                        <form.Field
                            name="description"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">
                                        Job Description <span className="text-xs text-muted-foreground">(Markdown supported)</span>
                                    </label>
                                    <textarea
                                        className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xs"
                                        rows={5}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="## Responsibilities..."
                                    />
                                </>
                            )}
                        />
                    </div>

                    {/* 6. NOTES */}
                    <div>
                        <form.Field
                            name="notes"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">{t('notes')}</label>
                                    <textarea
                                        className="w-full px-3 py-2 bg-background border border-border rounded text-foreground focus:ring-2 focus:ring-blue-500 outline-none"
                                        rows={3}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="Referral, salary range, tech stack..."
                                    />
                                </>
                            )}
                        />
                    </div>

                    {/* 7. STATUS SELECTOR (At the end) */}
                    <div>
                        <form.Field
                            name="status"
                            children={(field) => (
                                <>
                                    <label className="block text-sm font-medium text-muted-foreground mb-1">{t('status')}</label>
                                    <div className="flex gap-4">
                                        <label className="flex items-center cursor-pointer">
                                            <input
                                                type="radio"
                                                name="status"
                                                className="mr-2"
                                                checked={field.state.value === 'Waiting'}
                                                onChange={() => field.handleChange('Waiting')}
                                            />
                                            <span className="text-sm bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-2 py-0.5 rounded">Waiting (Applied)</span>
                                        </label>
                                        <label className="flex items-center cursor-pointer">
                                            <input
                                                type="radio"
                                                name="status"
                                                className="mr-2"
                                                checked={field.state.value === 'Planned'}
                                                onChange={() => field.handleChange('Planned')}
                                            />
                                            <span className="text-sm bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded">Planned (To do)</span>
                                        </label>
                                    </div>
                                </>
                            )}
                        />
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-muted-foreground hover:bg-muted rounded"
                        >
                            {t('cancel')}
                        </button>
                        <form.Subscribe
                            selector={(state) => [state.canSubmit, state.isSubmitting]}
                            children={([canSubmit, isSubmitting]) => (
                                <button
                                    type="submit"
                                    disabled={!canSubmit || loading}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {loading ? t('adding') : t('add')}
                                </button>
                            )}
                        />
                    </div>
                </form>
            </div>
        </div>
    );
}
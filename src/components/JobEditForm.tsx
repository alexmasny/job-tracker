import React from 'react';
import { useTranslations } from 'next-intl';

interface JobEditFormProps {
    editForm: {
        company: string;
        role: string;
        link: string;
        date_applied: string;
        description: string;
    };
    isSubmitting: boolean;
    onSave: () => void;
    onCancel: () => void;
    onChange: (field: string, value: string) => void;
}

export default function JobEditForm({ editForm, isSubmitting, onSave, onCancel, onChange }: JobEditFormProps) {
    const t = useTranslations('JobDetail');

    return (
        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6 mb-6">
            <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase">{t('company')}</label>
                        <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                            value={editForm.company} onChange={e => onChange('company', e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase">{t('date')}</label>
                        <input type="date" className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                            value={editForm.date_applied} onChange={e => onChange('date_applied', e.target.value)} />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase">{t('role')}</label>
                    <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                        value={editForm.role} onChange={e => onChange('role', e.target.value)} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase">{t('link')}</label>
                    <input className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2"
                        value={editForm.link} onChange={e => onChange('link', e.target.value)} />
                </div>
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase">{t('description')}</label>
                    <textarea className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 rounded p-2 font-mono text-xs"
                        rows={6}
                        value={editForm.description} onChange={e => onChange('description', e.target.value)} />
                </div>
                <div className="flex gap-2 pt-2">
                    <button onClick={onSave} disabled={isSubmitting} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">{t('save')}</button>
                    <button onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm">{t('cancel')}</button>
                </div>
            </div>
        </div>
    );
}

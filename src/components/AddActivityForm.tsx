import React, { MutableRefObject } from 'react';
import { useTranslations } from 'next-intl';
import { JOB_WORKFLOW, JobStatus, JobStage, JobWorkflowItem } from '@/lib/jobConstants';
import { useJobDetail } from '@/hooks/useJobDetail';

interface AddActivityFormProps {
    form: ReturnType<typeof useJobDetail>['form'];
    isSubmitting: boolean;
    notesInputRef: MutableRefObject<HTMLTextAreaElement | null>;
    onQuickAction: (item: JobWorkflowItem) => void;
    tStatus: (key: string) => string;
    tStage: (key: string) => string;
}

export default function AddActivityForm({ form, isSubmitting, notesInputRef, onQuickAction, tStatus, tStage }: AddActivityFormProps) {
    const t = useTranslations('JobDetail');

    return (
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
                                    value={field.state.value as string}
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
                            onChange: ({ value }: { value: string }) => !value ? t('actionRequired') : undefined
                        }}
                        children={(field) => (
                            <>
                                <label className="block text-xs font-medium text-gray-500 mb-1">{t('action')}</label>
                                <input
                                    type="text"
                                    required
                                    disabled={isSubmitting}
                                    name={field.name}
                                    value={field.state.value as string}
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
                                    value={field.state.value as string}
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

            {/* QUICK ACTIONS */}
            <div className="flex flex-col gap-2 mt-6">
                {JOB_WORKFLOW.map((item) => (
                    <button
                        key={item.label}
                        onClick={() => onQuickAction(item)}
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
    );
}

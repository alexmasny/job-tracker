'use client';

import { use } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { useJobDetail } from '@/hooks/useJobDetail';
import JobHeader from '@/components/JobHeader';
import JobEditForm from '@/components/JobEditForm';
import JobDescription from '@/components/JobDescription';
import ActivityLog from '@/components/ActivityLog';
import AddActivityForm from '@/components/AddActivityForm';

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const t = useTranslations('JobDetail');
    const tStatus = useTranslations('JobStatus');
    const tStage = useTranslations('JobStage');

    const {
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
    } = useJobDetail(id);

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

                        {/* Header or Edit Form */}
                        {!isEditing ? (
                            <JobHeader
                                job={job}
                                onEditClick={() => setIsEditing(true)}
                                onUpdateStatus={(status) => updateJobField('status', status)}
                                onUpdateStage={(stage) => updateJobField('stage', stage)}
                            />
                        ) : (
                            <JobEditForm
                                editForm={editForm}
                                isSubmitting={isSubmitting}
                                onSave={saveJobDetails}
                                onCancel={() => setIsEditing(false)}
                                onChange={(field, value) => setEditForm(prev => ({ ...prev, [field]: value }))}
                            />
                        )}

                        {/* Description Card */}
                        <JobDescription description={job.description || ''} />

                        {/* Activity Log */}
                        <ActivityLog activities={job.activities} />
                    </div>

                    {/* RIGHT COLUMN (Add Activity) */}
                    <div className="space-y-6">
                        <AddActivityForm
                            form={form}
                            isSubmitting={isSubmitting}
                            notesInputRef={notesInputRef}
                            onQuickAction={handleQuickActionClick}
                            tStatus={tStatus}
                            tStage={tStage}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

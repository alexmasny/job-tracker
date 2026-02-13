'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { use } from 'react';

import ActivityLog from '@/components/ActivityLog';
import AddActivityForm from '@/components/AddActivityForm';
import JobDescription from '@/components/JobDescription';
import JobEditForm from '@/components/JobEditForm';
import JobHeader from '@/components/JobHeader';
import { useJobDetail } from '@/hooks/useJobDetail';

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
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
    saveDescription,
    updateActivity,
    handleQuickActionClick,
    notesInputRef,
  } = useJobDetail(id);

  if (loading)
    return <div className="p-12 text-center text-gray-500">{t('loading')}</div>;
  if (!job)
    return <div className="p-12 text-center text-red-500">{t('notFound')}</div>;

  return (
    <div className="dark:bg-background min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center text-gray-500 transition hover:text-blue-600"
        >
          {t('backToDashboard')}
        </Link>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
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
                onChange={(field, value) =>
                  setEditForm((prev) => ({ ...prev, [field]: value }))
                }
              />
            )}

            {/* Description Card */}
            <JobDescription
              description={job.description || ''}
              isSubmitting={isSubmitting}
              onSave={saveDescription}
            />

            {/* Activity Log */}
            <ActivityLog
              activities={job.activities}
              isSubmitting={isSubmitting}
              onSaveActivity={updateActivity}
            />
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

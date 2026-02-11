import { useTranslations } from 'next-intl';
import React from 'react';
import ReactMarkdown from 'react-markdown';

interface JobDescriptionProps {
  description: string;
}

export default function JobDescription({ description }: JobDescriptionProps) {
  const t = useTranslations('JobDetail');

  if (!description) return null;

  return (
    <div className="dark:bg-card dark:text-foreground dark:border-border mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <h3 className="dark:text-foreground mb-4 text-lg font-bold text-gray-800">
        {t('jobDescription')}
      </h3>
      <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-gray-700 dark:text-gray-300">
        <ReactMarkdown>{description}</ReactMarkdown>
      </div>
    </div>
  );
}

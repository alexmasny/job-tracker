import React from 'react';
import ReactMarkdown from 'react-markdown';
import { useTranslations } from 'next-intl';

interface JobDescriptionProps {
    description: string;
}

export default function JobDescription({ description }: JobDescriptionProps) {
    const t = useTranslations('JobDetail');

    if (!description) return null;

    return (
        <div className="bg-white dark:bg-card dark:text-foreground rounded-xl shadow-sm border border-gray-200 dark:border-border p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 dark:text-foreground mb-4">{t('jobDescription')}</h3>
            <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                <ReactMarkdown>{description}</ReactMarkdown>
            </div>
        </div>
    );
}

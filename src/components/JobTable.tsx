import React, { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    flexRender,
    createColumnHelper,
    SortingState,
    OnChangeFn,
} from '@tanstack/react-table';
import type { Job } from '@/lib/types';

interface JobTableProps {
    jobs: Job[];
    sorting: SortingState;
    onSortingChange: OnChangeFn<SortingState>;
    onRowClick: (id: string) => void;
}

export default function JobTable({ jobs, sorting, onSortingChange, onRowClick }: JobTableProps) {
    const t = useTranslations('HomePage');
    const tStatus = useTranslations('JobStatus');

    const columnHelper = createColumnHelper<Job>();

    const columns = useMemo(() => [
        columnHelper.accessor('company', {
            header: t('table.companyAndRole'),
            cell: info => (
                <div>
                    <div className="font-medium text-foreground">{info.getValue()}</div>
                    <div className="text-sm text-muted-foreground">{info.row.original.role}</div>
                </div>
            ),
        }),
        columnHelper.accessor('status', {
            header: t('table.status'),
            cell: info => (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${info.getValue() === 'Interviewing' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                        info.getValue() === 'Waiting' ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                            info.getValue() === 'No hire' ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400' :
                                'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300'}`}>
                    {tStatus(info.getValue())}
                </span>
            ),
        }),
        columnHelper.accessor('stage', {
            header: t('table.stage'),
            cell: info => <span className="text-sm text-foreground">{info.getValue()}</span>,
        }),
        columnHelper.accessor('date_applied', {
            header: t('table.dateApplied'),
            cell: info => <span className="text-sm text-muted-foreground">{info.getValue()}</span>,
        }),
    ], [columnHelper, t, tStatus]);

    const table = useReactTable({
        data: jobs,
        columns,
        state: {
            sorting,
        },
        onSortingChange: onSortingChange,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });

    return (
        <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
                <thead className="bg-muted text-muted-foreground text-xs uppercase font-semibold tracking-wider">
                    {table.getHeaderGroups().map(headerGroup => (
                        <tr key={headerGroup.id}>
                            {headerGroup.headers.map(header => (
                                <th key={header.id} className="px-6 py-4 border-b border-border cursor-pointer hover:bg-muted/80 transition-colors select-none"
                                    onClick={header.column.getToggleSortingHandler()}>
                                    <div className="flex items-center gap-2">
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                        {{
                                            asc: ' 🔼',
                                            desc: ' 🔽',
                                        }[header.column.getIsSorted() as string] ?? null}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    ))}
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {table.getRowModel().rows.map(row => (
                        <tr
                            key={row.id}
                            onClick={(e) => {
                                const target = e.target as HTMLElement;
                                if (target.closest('a') || target.closest('button')) return;
                                onRowClick(row.original.id);
                            }}
                            className="hover:bg-blue-50 dark:hover:bg-blue-900/20 transition group cursor-pointer"
                        >
                            {row.getVisibleCells().map(cell => (
                                <td key={cell.id} className="px-6 py-4">
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

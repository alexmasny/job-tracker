import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  OnChangeFn,
  SortingState,
  useReactTable,
} from '@tanstack/react-table';
import { useTranslations } from 'next-intl';
import React, { useMemo } from 'react';

import type { Job } from '@/lib/types';

function parseDeDateToTimestamp(date: string): number {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(date.trim());
  if (!match) return Number.NEGATIVE_INFINITY;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return Number.NEGATIVE_INFINITY;
  }

  return parsed.getTime();
}

interface JobTableProps {
  jobs: Job[];
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
  onRowClick: (id: string) => void;
}

export default function JobTable({
  jobs,
  sorting,
  onSortingChange,
  onRowClick,
}: JobTableProps) {
  const t = useTranslations('HomePage');
  const tStatus = useTranslations('JobStatus');

  const columnHelper = createColumnHelper<Job>();

  const columns = useMemo(
    () => [
      columnHelper.accessor('company', {
        header: t('table.companyAndRole'),
        cell: (info) => (
          <div>
            <div className="text-foreground font-medium">{info.getValue()}</div>
            <div className="text-muted-foreground text-sm">
              {info.row.original.role}
            </div>
          </div>
        ),
      }),
      columnHelper.accessor('status', {
        header: t('table.status'),
        cell: (info) => (
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
              info.getValue() === 'Interviewing'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                : info.getValue() === 'Waiting'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                  : info.getValue() === 'No hire'
                    ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
            }`}
          >
            {tStatus(info.getValue())}
          </span>
        ),
      }),
      columnHelper.accessor('stage', {
        header: t('table.stage'),
        cell: (info) => (
          <span className="text-foreground text-sm">{info.getValue()}</span>
        ),
      }),
      columnHelper.accessor('latest_event_date', {
        header: t('table.latestEventDate'),
        sortingFn: (rowA, rowB, columnId) =>
          parseDeDateToTimestamp(String(rowA.getValue(columnId))) -
          parseDeDateToTimestamp(String(rowB.getValue(columnId))),
        cell: (info) => (
          <span className="text-muted-foreground text-sm">
            {info.getValue()}
          </span>
        ),
      }),
    ],
    [columnHelper, t, tStatus]
  );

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
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-collapse text-left">
        <thead className="bg-muted text-muted-foreground text-xs font-semibold tracking-wider uppercase">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className="border-border hover:bg-muted/80 cursor-pointer border-b px-6 py-4 transition-colors select-none"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  <div className="flex items-center gap-2">
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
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
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              onClick={(e) => {
                const target = e.target as HTMLElement;
                if (target.closest('a') || target.closest('button')) return;
                onRowClick(row.original.id);
              }}
              className="group cursor-pointer transition hover:bg-blue-50 dark:hover:bg-blue-900/20"
            >
              {row.getVisibleCells().map((cell) => (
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

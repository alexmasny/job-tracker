import { vi } from 'vitest';

type RowValues = Record<string, string>;

export type MockSheetRow = {
  _rawData: string[];
  get: (key: string) => string;
  set: (key: string, value: string) => void;
  save: () => Promise<void>;
  values: RowValues;
};

export function createMockRow(
  initialValues: RowValues,
  rawData: string[] = []
): MockSheetRow {
  const values: RowValues = { ...initialValues };

  return {
    _rawData: rawData,
    get: (key: string) => values[key] || '',
    set: (key: string, value: string) => {
      values[key] = value;
    },
    save: vi.fn(async () => undefined),
    values,
  };
}

export function createMockSheet(rows: MockSheetRow[] = []) {
  return {
    loadHeaderRow: vi.fn(async () => undefined),
    getRows: vi.fn(async () => rows),
    addRow: vi.fn(async () => undefined),
  };
}

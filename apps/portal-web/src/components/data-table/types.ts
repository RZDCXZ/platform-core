import type { Table } from "@tanstack/react-table";
import type { z } from "zod";

export interface UpdateFieldDto {
  rowIndex: number;
  columnId: string;
  value: unknown;
}

export type ValueTransform = (value: unknown) => unknown;

export interface EditableCellProps {
  columnId: string;
  rowIndex: number;
  value: unknown;
  error?: string;
  schema: z.ZodTypeAny;
  updateField: (props: UpdateFieldDto) => void;
  valueTransForm?: ValueTransform;
  table: TableType;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- The table component is generic and can accept any data type
export type TableType = Table<any>;

export interface TableContext {
  disableEdit?: boolean;
}

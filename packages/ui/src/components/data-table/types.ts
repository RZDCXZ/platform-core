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

export type TableType = Table<any>;

export type TableContext = {
  disableEdit?: boolean;
};

"use client";

interface DgcGenRecordTableToolbarProps {
  pagination?: React.ReactNode;
}

export function DgcGenRecordTableToolbar({
  pagination,
}: DgcGenRecordTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}

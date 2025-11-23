"use client";

export function AbuseReportTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}


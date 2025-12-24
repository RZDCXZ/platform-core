"use client";

export function AgentTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="inline-flex items-center gap-3">
      </div>
      {pagination}
    </div>
  );
}


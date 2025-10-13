"use client";

import { type Table } from "@tanstack/react-table";
import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Leads } from "@/features/website-content";

interface LeadsTableToolbarProps {
  table?: Table<Leads>;
  pagination?: React.ReactNode;
}

export function LeadsTableToolbar({ pagination }: LeadsTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none items-center justify-between border-b-[0.5px] p-4">
      <Button
        variant="outline"
        size="sm"
        className="h-8 gap-2 rounded-md px-3 text-xs"
      >
        <Download size={16} />
        导出
      </Button>
      {pagination}
    </div>
  );
}

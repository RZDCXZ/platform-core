"use client";

import { type Table } from "@tanstack/react-table";

import { DeviceSeries } from "@/features/device-series";

interface SeriesTableToolbarProps {
  table?: Table<DeviceSeries>;
  pagination?: React.ReactNode;
}

export function SeriesTableToolbar({ pagination }: SeriesTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}

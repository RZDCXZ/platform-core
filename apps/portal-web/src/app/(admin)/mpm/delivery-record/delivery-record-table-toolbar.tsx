"use client";

import { type Table } from "@tanstack/react-table";

import { type DeliveryRecord } from "@/features/push/delivery-record";

interface DeliveryRecordTableToolbarProps {
  table?: Table<DeliveryRecord>;
  pagination?: React.ReactNode;
}

export function DeliveryRecordTableToolbar({
  pagination,
}: DeliveryRecordTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}

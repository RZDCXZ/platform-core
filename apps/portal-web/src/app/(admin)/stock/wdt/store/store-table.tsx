"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { useStoreColumns } from "./store-columns";
import { StoreTableToolbar } from "./store-table-toolbar";
import { useStore } from "./use-store";

export function StoreTable() {
  const { storeList, canEdit } = useStore();

  const columns = useStoreColumns();

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">

      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={columns}
          data={storeList}
          showPagination={false}
          tableScroll={false}
          context={{ disableEdit: !canEdit }}
          toolbarComponent={StoreTableToolbar}
        />
      </div>
    </NakedCard>
  );
}


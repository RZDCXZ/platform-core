"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useMessageColumns } from "./message-columns";
import { MessageTableToolbar } from "./message-table-toolbar";
import { useMessages } from "./use-message";

function MessageTable() {
  const {
    messages,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useMessages();

  const columns = useMessageColumns();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={messages}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            tableScroll={false}
            showPagination={false}
            toolbarComponent={MessageTableToolbar}
          />
        </div>
      </NakedCard>
    </>
  );
}

export { MessageTable };

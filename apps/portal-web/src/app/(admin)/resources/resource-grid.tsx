"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledPagination } from "@/components/controlled-pagination";

import { CreateResourceModal } from "./create-resource";
import { ResourceCard } from "./resource-card";
import { useResource } from "./use-resource";

interface ResourceGridProps {
  toolbarComponent: React.ComponentType<{
    pagination?: React.ReactNode;
    labelId?: string;
  }>;
}

function ResourceGrid({
  toolbarComponent: ToolbarComponent,
}: ResourceGridProps) {
  const {
    resource,
    pageIndex,
    pageSize,
    total,
    handlePageChange,
    initialLabelId,
  } = useResource();

  const paginationComponent = (
    <ControlledPagination
      current={pageIndex}
      onPageChange={handlePageChange}
      pageSize={pageSize}
      showSizeChanger
      showTotal
      total={total}
    />
  );

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <ToolbarComponent
          pagination={paginationComponent}
          labelId={initialLabelId || ""}
        />
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="bg-card relative h-full w-full overflow-auto">
            <div className="p-6">
              {resource.length > 0 ? (
                <div className="flex flex-wrap gap-6">
                  {resource.map((item) => (
                    <ResourceCard key={item.id} resource={item} />
                  ))}
                </div>
              ) : (
                <div className="flex h-24 items-center justify-center text-center text-sm">
                  暂无数据
                </div>
              )}
            </div>
          </div>
        </div>
      </NakedCard>
      <CreateResourceModal />
    </>
  );
}

export { ResourceGrid };

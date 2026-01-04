"use client";

import { ControlledPagination } from "@/components/controlled-pagination";
import { ResponsiveContainer } from "@/components/ui/responsive-container";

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
      <div className="bg-card border-border flex size-full min-h-0 flex-col gap-0 rounded-lg border-[0.5px] shadow-card">
        <ResponsiveContainer>
          <ToolbarComponent
            pagination={paginationComponent}
            labelId={initialLabelId || ""}
          />
        </ResponsiveContainer>
        <div className="bg-card min-h-0 grow overflow-hidden">
          <div className="h-full overflow-auto">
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
      </div>
      <CreateResourceModal />
    </>
  );
}

export { ResourceGrid };

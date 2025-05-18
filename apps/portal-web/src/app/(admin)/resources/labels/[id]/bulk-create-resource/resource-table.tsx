"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { getResourceCreationColumns } from "./resource-columns";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourceTable() {
  const {
    isLoading,
    setStage,
    retry,
    label,
    handleUpdateField,
    handleRemove,
    handleCreate,
    resourcesTobeCreate,
  } = useBulkCreateResource();
  const resourceCreationColumns = getResourceCreationColumns({
    retry,
    remove: handleRemove,
    loading: isLoading,
    handleUpdate: handleUpdateField,
  });
  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-start gap-2">
            <div>为标签</div>
            <Badge className="!text-base-content/80">{label.name}</Badge>
            <div>批量插入资源</div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              color="primary"
              disabled={isLoading || !resourcesTobeCreate.length}
              onClick={handleCreate}
              size="sm"
            >
              导入
            </Button>
            <Button
              disabled={isLoading}
              onClick={() => {
                setStage("file-picker");
              }}
              size="sm"
            >
              取消
            </Button>
          </div>
        </div>
        <ControlledDataTable
          columns={resourceCreationColumns}
          data={resourcesTobeCreate}
          showPagination={false}
        />
      </CardContent>
    </Card>
  );
}

export { ResourceTable };

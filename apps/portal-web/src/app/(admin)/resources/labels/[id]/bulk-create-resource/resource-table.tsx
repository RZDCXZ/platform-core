"use client";

import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";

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
      <CardBody>
        <div className="flex justify-between items-center">
          <div className="flex justify-start gap-2 items-center">
            <div>为标签</div>
            <Badge className="!text-base-content/80" size="md">
              {label.name}
            </Badge>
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
          loading={isLoading}
          showPagination={false}
        />
      </CardBody>
    </Card>
  );
}

export { ResourceTable };

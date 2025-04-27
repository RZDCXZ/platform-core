"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";
import { X, Plus } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { routes } from "@/lib/route";

import { getResourceColumns } from "./resource-columns";
import { useResource } from "./use-resource";

function ResourceTable() {
  const {
    resource,
    resourceDeleteConfirmationRef,
    resourceToBeDelete,
    handleDeleteResource,
    showDeleteResourceConfirmation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useResource();

  const resourceColumns = getResourceColumns({
    onDelete: showDeleteResourceConfirmation,
  });
  return (
    <>
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-3" />
            <PermissionGuard
              requiredPermissions={routes.apps.resource.create.permissions}
            >
              <div className="inline-flex items-center gap-3">
                <Link
                  aria-label="Create resource link"
                  href={routes.apps.resource.create.path}
                >
                  <Button className="hidden md:flex" color="primary" size="sm">
                    <Plus size={16} />
                    <span>新建资源</span>
                  </Button>
                </Link>
              </div>
            </PermissionGuard>
          </div>
          <ControlledDataTable
            columns={resourceColumns}
            data={resource}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
          />
        </CardBody>
      </Card>
      <Modal backdrop ref={resourceDeleteConfirmationRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="absolute right-2 top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="h-4" />
          </Button>
        </form>
        <ModalHeader className="font-bold">确认删除</ModalHeader>
        <ModalBody>
          您即将删除资源 <b>{resourceToBeDelete?.name}</b>。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button color="primary" onClick={handleDeleteResource} size="sm">
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </>
  );
}

export { ResourceTable };

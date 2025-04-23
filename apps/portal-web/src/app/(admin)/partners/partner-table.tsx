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

import { getPartnerColumns } from "./partner-columns";
import { usePartners } from "./use-partners";

function PartnerTable() {
  const {
    partners,
    partnerDeleteConfirmationRef,
    partnerToBeDelete,
    handleDeletePartner,
    showDeletePartnerConfirmation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = usePartners();

  const partnerColumns = getPartnerColumns({
    onDelete: showDeletePartnerConfirmation,
  });

  return (
    <>
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-3" />
            <PermissionGuard
              requiredPermissions={routes.apps.partner.create.permissions}
            >
              <div className="inline-flex items-center gap-3">
                <Link
                  aria-label="Create partner link"
                  href={routes.apps.partner.create.path}
                >
                  <Button className="hidden md:flex" color="primary" size="sm">
                    <Plus size={16} />
                    <span>新建合作伙伴</span>
                  </Button>
                </Link>
              </div>
            </PermissionGuard>
          </div>
          <ControlledDataTable
            columns={partnerColumns}
            data={partners}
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
      <Modal backdrop ref={partnerDeleteConfirmationRef}>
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
          您即将删除合作伙伴 <b>{partnerToBeDelete?.name}</b>。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button
              color="error"
              data-cy="delete-confirmation-cancel"
              size="sm"
            >
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-confirmation"
              onClick={handleDeletePartner}
              size="sm"
            >
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </>
  );
}

export { PartnerTable };

"use client";

import { Plus } from "@repo/ui/icons";
import Link from "next/link";

import { ControlledDataTable } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";
import { routes } from "@/lib/route";

import { getPartnerColumns } from "./partner-columns";
import { usePartners } from "./use-partners";

function PartnerTable() {
  const {
    partners,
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
        <CardContent>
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
        </CardContent>
      </Card>

      <AlertDialog open={!!partnerToBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除合作伙伴 <b>{partnerToBeDelete?.name}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showDeletePartnerConfirmation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePartner}>
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { PartnerTable };

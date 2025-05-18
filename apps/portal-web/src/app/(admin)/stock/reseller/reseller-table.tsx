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

import { getResellerColumns } from "./reseller-columns";
import { useReseller } from "./use-reseller";

function ResellerTable() {
  const {
    resellers,
    resellerToBeDelete,
    showDeleteResellerConfirmation,
    handleDeleteReseller,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useReseller();

  const resellerColumns = getResellerColumns({
    onDelete: showDeleteResellerConfirmation,
  });
  return (
    <>
      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-3" />
            <PermissionGuard
              requiredPermissions={
                routes.apps.stock.reseller.create.permissions
              }
            >
              <div className="inline-flex items-center gap-3">
                <Link
                  aria-label="Create reseller link"
                  href={routes.apps.stock.reseller.create.path}
                >
                  <Button className="hidden md:flex" color="primary" size="sm">
                    <Plus size={16} />
                    <span>新增</span>
                  </Button>
                </Link>
              </div>
            </PermissionGuard>
          </div>
          <ControlledDataTable
            columns={resellerColumns}
            data={resellers}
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

      <AlertDialog open={!!resellerToBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除经销商 <b>{resellerToBeDelete?.name}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showDeleteResellerConfirmation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteReseller}>
              删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { ResellerTable };

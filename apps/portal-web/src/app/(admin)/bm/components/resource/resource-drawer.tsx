"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Plus } from "lucide-react";

import { useResource } from "@/app/(admin)/bm/components/use-resource";
import { useMaterial } from "@/app/(admin)/bm/context";
import { PermissionGuard } from "@/components/permission-guard";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Uploader, UploadResult } from "@/components/uploader";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { DeleteResourceModal } from "./delete-resource";
import { ResourceTable } from "./resource-table";

export function ResourceDrawer() {
  const { openDrawer, setOpenDrawer, currentMaterial, archived } =
    useMaterial();
  const { handleCreateResource } = useResource();
  const toast = useToast();

  const handleUploadDone = async (result: UploadResult) => {
    try {
      if (result.url) {
        await handleCreateResource(result.name || "未命名文件", result.url);
      }
    } catch (error) {
      toast.error("上传资源时发生错误");
    }
  };
  return (
    <Sheet
      open={openDrawer === "resource"}
      onOpenChange={() => setOpenDrawer(false)}
    >
      <SheetContent className="left-auto right-0 top-0 mt-0 min-w-[666px] rounded-none pb-4">
        <SheetHeader className="px-6">
          <SheetTitle className="text-sm font-medium">{`${currentMaterial?.name ?? ""} 的资源`}</SheetTitle>
        </SheetHeader>
        {!archived && (
          <div className="flex items-center justify-start gap-3 px-6 pb-3">
            <PermissionGuard
              requiredPermissions={[permissions.bm.material.create]}
            >
              <div className="flex items-center gap-3">
                <Uploader
                  multiple
                  maxFileSize={40 * 1024 * 1024}
                  layout={{
                    showList: false,
                    selectorConfigs: {
                      button: {
                        text: "添加",
                        icon: <Plus />,
                        help: "文件大小不超过40M",
                      },
                    },
                  }}
                  upload={{
                    uploadDir: uploadPaths.material.resource(
                      currentMaterial?.id
                    ),
                  }}
                  context={{
                    callbacks: {
                      onSuccess: handleUploadDone,
                      onValidationFailed: (_file, reason) => {
                        toast.error(reason);
                      },
                    },
                  }}
                />
              </div>
            </PermissionGuard>
          </div>
        )}

        <ResourceTable />
      </SheetContent>
      <DeleteResourceModal />
    </Sheet>
  );
}

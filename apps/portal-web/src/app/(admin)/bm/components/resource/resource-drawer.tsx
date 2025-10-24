"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Loader2, Plus } from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";

import { useResource } from "@/app/(admin)/bm/components/use-resource";
import { useMaterial } from "@/app/(admin)/bm/context";
import { FileUpload, UploadFile } from "@/components/file-upload";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { permissions } from "@/lib/route";

import { DeleteResourceModal } from "./delete-resource";
import { ResourceTable } from "./resource-table";

export function ResourceDrawer() {
  const {
    openDrawer,
    setOpenDrawer,
    currentMaterial,
    archived
  } = useMaterial();
  const { handleCreateResourceFromFile } = useResource();
  const [isUploading, setIsUploading] = useState(false);
  const processingRef = useRef(false);
  const [uploadKey, setUploadKey] = useState(0);

  const handleUploadDone = async (files: UploadFile[]) => {
    if (files.length > 0 && currentMaterial && !processingRef.current) {
      processingRef.current = true;
      setIsUploading(true);
      try {
        const uploadFile = files[0];
        // 调用创建资源的方法
        await handleCreateResourceFromFile(uploadFile);
        setUploadKey(prev => prev + 1);
      } finally {
        processingRef.current = false;
        setIsUploading(false);
      }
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
                <FileUpload
                  key={uploadKey}
                  mode="button"
                  maxFiles={2}
                  multiple={false}
                  fileFilter={(_file, _index, files) => {
                    const maxSize = 40 * 1024 * 1024; // 40MB
                    // 过滤出有效的文件
                    const validFiles = files.filter(
                      (file) => file instanceof File);
                    // 检查是否有文件超过大小限制
                    const oversizedFiles = validFiles.filter((file) =>
                      (file as File).size > maxSize);
                    if (oversizedFiles.length > 0) {
                      toast.error("文件大小不能超过40MB");
                      return false;
                    }
                    return true;
                  }}
                  dir={uploadPaths.material.resource(currentMaterial?.id)}
                  onUploadDone={handleUploadDone}
                  uploadInputClassName="outline-hidden!"
                  customButton={
                    <Button
                      className="flex items-center gap-[10px]
                     !rounded-lg hover:bg-transparent !px-0"
                      size="sm"
                    >
                      {isUploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus />
                      )}
                      添加
                    </Button>
                  }
                  className="[&>div:last-child]:hidden"
                  defaultFiles={[]}
                />
                <span className="text-sm text-foreground/40">
                  文件大小不超过40M
                </span>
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

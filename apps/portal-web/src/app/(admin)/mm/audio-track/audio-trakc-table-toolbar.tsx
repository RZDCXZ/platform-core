"use client";

import { Upload } from "lucide-react";
import { useRouter } from "next/navigation";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions, routes } from "@/lib/route";

export function AudioTrackTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex gap-2">
        <PermissionGuard requiredPermissions={[permissions.mm.audioTrack.edit]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() =>
              router.push(routes.apps.mm.audioTrack.bulkUpload.path)
            }
          >
            <Upload size={16} />
            上传音乐
          </Button>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}

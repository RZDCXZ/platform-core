import { type Table } from "@tanstack/react-table";
import { Download, Upload } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Voice } from "@/features/voice";
import { permissions } from "@/lib/route";

import { useVoice } from "./use-voices";

interface VoiceToolbarProps {
  table?: Table<Voice>;
  pagination?: React.ReactNode;
}
export function VoiceToolbar({ pagination }: VoiceToolbarProps) {
  const { isAllListed, showAllAccessPolicyOperation, isAllUnlisted } =
    useVoice();
  return (
    <div className="bg-card border-border-table flex items-center justify-between gap-3 border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.cdcc.publish]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              showAllAccessPolicyOperation("put");
            }}
            size="sm"
          >
            <Upload size={16} />
            <span>该页全上架</span>
          </Button>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllUnlisted}
            onClick={() => {
              showAllAccessPolicyOperation("remove");
            }}
            size="sm"
          >
            <Download size={16} />
            <span>该页全下架</span>
          </Button>
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}

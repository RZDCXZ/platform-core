import { type Table } from "@tanstack/react-table";
import { ArrowUpDown, Download, Upload } from "lucide-react";
import { useMemo } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ShelfStatus } from "@/features/common/shelf";
import { type Voice } from "@/features/voice";
import { permissions } from "@/lib/route";

import { useVoice } from "./use-voices";

interface VoiceToolbarProps {
  table?: Table<Voice>;
  pagination?: React.ReactNode;
}
export function VoiceToolbar({ pagination }: VoiceToolbarProps) {
  const { voices, showAllAccessPolicyOperation, setShowSortVoiceModal } =
    useVoice();

  const listedCount = useMemo(
    () => voices.filter((char) => char.accessPolicy).length,
    [voices],
  );

  const isAllListed = useMemo(() => {
    if (!voices.length) return true;
    return voices.every((char) => char.accessPolicy);
  }, [voices]);

  const isAllUnlisted = useMemo(() => {
    if (!voices.length) return true;
    return voices.every((char) => !char.accessPolicy);
  }, [voices]);

  return (
    <div className="bg-card border-border-table flex items-center justify-between gap-3 border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.cdcc.publish]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              showAllAccessPolicyOperation(ShelfStatus.LIST);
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
              showAllAccessPolicyOperation(ShelfStatus.UNLIST);
            }}
            size="sm"
          >
            <Download size={16} />
            <span>该页全下架</span>
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.cdcc.sort]}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show voices"
                className="gap-1.5 rounded-lg"
                variant="outline"
                disabled={!listedCount}
                onClick={() => {
                  setShowSortVoiceModal(true);
                }}
                size="sm"
              >
                <ArrowUpDown size={24} />
                <span>调整顺序</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="rounded-lg">
              {listedCount > 0
                ? "调整已上架声音展示顺序"
                : "仅可对已上架声音进行顺序调整"}
            </TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}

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
import { type Character } from "@/features/character";
import { ShelfStatus } from "@/features/common/shelf";
import { permissions } from "@/lib/route";

import { useCharactersInSeries } from "./use-characters";
interface CharacterToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}
export function CharacterTableToolbar({ pagination }: CharacterToolbarProps) {
  const {
    characters,
    showAllAccessPolicyOperation,
    setShowSortCharacterModal,
  } = useCharactersInSeries();

  const isAllListed = useMemo(() => {
    if (!characters.length) return true;
    return characters.every((character) => character.accessPolicy);
  }, [characters]);

  const isAllUnlisted = useMemo(() => {
    if (!characters.length) return true;
    return characters.every((character) => !character.accessPolicy);
  }, [characters]);

  const listedCount = useMemo(
    () => characters.filter((character) => character.accessPolicy).length,
    [characters],
  );

  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.dcps.edit]}>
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
        <PermissionGuard requiredPermissions={[permissions.dcps.edit]}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                className="gap-1.5 rounded-lg"
                variant="outline"
                disabled={!listedCount}
                onClick={() => {
                  setShowSortCharacterModal(true);
                }}
                size="sm"
              >
                <ArrowUpDown size={24} />
                <span>调整顺序</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {listedCount > 0
                ? "调整已上架角色展示顺序"
                : "仅可对已上架角色进行顺序调整"}
            </TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}

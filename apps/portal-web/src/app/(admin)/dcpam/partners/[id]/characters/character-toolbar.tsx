import { type Table } from "@tanstack/react-table";
import { Download, Upload } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Character } from "@/features/character";
import { permissions } from "@/lib/route";

import { useCharacters } from "./use-characters";

interface CharacterToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}

export function CharacterToolbar({ pagination }: CharacterToolbarProps) {
  const { isAllListed, isAllUnlisted, showAllResourcePolicyOperation } =
    useCharacters();

  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="flex items-center justify-center gap-3">
        <PermissionGuard requiredPermissions={[permissions.dcpam.edit]}>
          <Button
            className="gap-1.5 rounded-lg"
            variant="outline"
            disabled={isAllListed}
            onClick={() => {
              showAllResourcePolicyOperation("put");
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
              showAllResourcePolicyOperation("remove");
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

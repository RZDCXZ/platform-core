"use client";

import { useMemo } from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { ColumnDef, ControlledDataTable } from "@repo/ui/data-table";
import { Plus } from "@repo/ui/icons";

import CharacterTab from "@/app/(admin)/dce/character/character-tab";
import { useCharacter } from "@/app/(admin)/dce/character/use-character";
import { PermissionGuard } from "@/components/permission-guard";
import { stringToSortingState } from "@/helpers/search";
import { permissions } from "@/lib/route";
import { CreateCharacterModal } from "./create-character";
import { DeleteCharacterModal } from "./delete-character";
import { Character } from "@/features/character";

export function CharacterTable({
  columns,
}: {
  columns: ColumnDef<Character, any>[];
}) {
  const {
    characters,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    createRef,
    isLoading,
  } = useCharacter();

  return (
    <>
      <Card className="flex flex-col flex-grow overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-between items-center flex-none">
            <CharacterTab />
            <PermissionGuard requiredPermissions={[permissions.dce.create]}>
              <Button
                className="!no-underline !outline-none"
                onClick={() => createRef.current?.showModal()}
                startIcon={<Plus size={16} />}
                variant="link"
              >
                新增
              </Button>
            </PermissionGuard>
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={characters}
              loading={isLoading}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
            />
          </div>
        </CardBody>
      </Card>
      <CreateCharacterModal />
      <DeleteCharacterModal />
    </>
  );
}

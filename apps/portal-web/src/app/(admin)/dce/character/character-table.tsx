"use client";

import { useCallback, useMemo, useState } from "react";

import {
  ControlledDataTable,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { type Character } from "@/features/character";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { updateCharacterAction } from "./action";
import { getCharacterColumns } from "./character-columns";
import { CharacterShelf } from "./character-shelf";
import { CharacterTableToolbar } from "./character-table-toolbar";
import { DeleteCharacterModal } from "./delete-character";
import { useCharacter } from "./use-character";

export function CharacterTable({ currentTab }: { currentTab: string }) {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });
  const { hasPermission: canView } = usePermission({
    requiredPermissions: [permissions.dce.view],
  });
  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dce.shelf],
  });

  const {
    characters,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    tagOptions,
    tunedLlmOptions,
    voiceOptions,
    setCharacter,
    setOpenDrawer,
  } = useCharacter();

  const [toBeDeleteCharacter, setToBeDeleteCharacter] = useState<
    Character | undefined
  >();
  const [showShelfDrawer, setShowShelfDrawer] = useState(false);
  const [shelfCharacter, setShelfCharacter] = useState<Character | undefined>();

  const handleUpdateCharacter = useCallback(
    async ({ rowIndex, columnId, value }: UpdateFieldDto) => {
      const _character = characters[rowIndex];
      try {
        // 处理批量更新
        const updatePayload =
          columnId === "_batch"
            ? (value as Record<string, unknown>)
            : { [columnId]: value };

        const response = await updateCharacterAction(
          _character.id,
          updatePayload,
        );
        if (response.success) {
          toaster.success("角色列表更新成功");
        } else {
          toaster.error(response.message || "角色列表更新失败");
        }
      } catch {
        toaster.error("更新失败，请重试");
      }
    },
    [characters, toaster],
  );

  const showDeleteConfirm = useCallback(
    (id?: Character["id"]) => {
      if (!id) {
        setToBeDeleteCharacter(undefined);
      } else {
        setToBeDeleteCharacter(characters.find(({ id: cid }) => cid === id));
      }
    },
    [characters],
  );

  const handleShowShelfDrawer = useCallback(
    (open: boolean, character?: Character) => {
      setShelfCharacter(character);
      setShowShelfDrawer(open);
    },
    [],
  );

  const columns = useMemo(
    () =>
      getCharacterColumns({
        handleUpdate: handleUpdateCharacter,
        tagOptions,
        canDelete,
        canEdit,
        canView,
        onDelete: showDeleteConfirm,
        tunedLlmOptions,
        voiceOptions,
        setCharacter,
        setOpenDrawer,
        handleShowShelfDrawer,
        canShelf,
      }),
    [
      handleUpdateCharacter,
      tagOptions,
      canDelete,
      canEdit,
      canView,
      showDeleteConfirm,
      tunedLlmOptions,
      voiceOptions,
      setCharacter,
      setOpenDrawer,
      handleShowShelfDrawer,
      canShelf,
    ],
  );

  const columnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {};

    columns.forEach((column) => {
      if (column.id) {
        const isVisible = column.meta?.tabs?.includes(currentTab) ?? false;
        visibility[column.id] = isVisible;
      }
    });

    return visibility;
  }, [columns, currentTab]);

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={characters}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              context={{ disableEdit: !canEdit }}
              showPagination={false}
              toolbarComponent={CharacterTableToolbar}
              columnVisibility={columnVisibility}
            />
          </div>
        </CardContent>
      </Card>
      <DeleteCharacterModal
        character={toBeDeleteCharacter}
        onClose={() => setToBeDeleteCharacter(undefined)}
      />
      <CharacterShelf
        open={showShelfDrawer}
        onOpenChange={setShowShelfDrawer}
        character={shelfCharacter}
        canShelf={canShelf}
      />
    </>
  );
}

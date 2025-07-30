"use client";

import { useMemo } from "react";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { getCharacterColumns } from "./character-columns";
import { CharacterTableToolbar } from "./character-table-toolbar";
import { CreateCharacterModal } from "./create-character";
import { DeleteCharacterModal } from "./delete-character";
import { useCharacter } from "./use-character";

export function CharacterTable({ currentTab }: { currentTab: string }) {
  const {
    characters,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    canEdit,
    canView,
    showDeleteConfirm,
    canDelete,
    handleUpdateCharacter,
    tagOptions,
    seriesOptions,
    genderOptions,
    typeOptions,
    tunedLlmOptions,
    voiceOptions,
    setCharacter,
    setOpenDrawer,
    skipNextScrollResetRef,
  } = useCharacter();

  const columns = useMemo(
    () =>
      getCharacterColumns({
        handleUpdate: handleUpdateCharacter,
        tagOptions,
        canDelete,
        canEdit,
        canView,
        onDelete: showDeleteConfirm,
        seriesOptions,
        genderOptions,
        typeOptions,
        tunedLlmOptions,
        voiceOptions,
        setCharacter,
        setOpenDrawer,
      }),
    [
      canDelete,
      canEdit,
      canView,
      handleUpdateCharacter,
      seriesOptions,
      showDeleteConfirm,
      tagOptions,
      genderOptions,
      typeOptions,
      tunedLlmOptions,
      voiceOptions,
      setCharacter,
      setOpenDrawer,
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
              skipNextScrollResetRef={skipNextScrollResetRef}
            />
          </div>
        </CardContent>
      </Card>
      <CreateCharacterModal />
      <DeleteCharacterModal />
    </>
  );
}

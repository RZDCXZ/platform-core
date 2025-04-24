"use client";

import { Card, CardBody } from "@repo/ui/cards";
import { ControlledDataTable } from "@repo/ui/data-table";

import { stringToSortingState } from "@/helpers/search";

import { useVoice } from "@/app/(admin)/dce/voice/use-voice";
import { VoiceCreateModal, VoiceDeleteModal } from "../voice-modals";
import { VoiceAddButton, VoiceTab } from "../voice-tab-button";
import { getVoiceBaseInfoColumns } from "./base-info-columns";
export function VoiceBaseInfoTable() {
  const {
    voices,
    handlePageChange,
    handleSortChange,
    total,
    pageIndex,
    pageSize,
    sorting,
    isLoading,
    handleUpdateVoice,
    createRef,
    canDelete,
    showDeleteConfirm,
    deleteConfirmRef,
    toBeDelete,
    handleDelete,
    control,
    handleCreateVoice,
    ttsModelOptions,
  } = useVoice();
  const voiceBaseInfoColumns = getVoiceBaseInfoColumns({
    handleUpdate: handleUpdateVoice,
    canDelete,
    onDelete: showDeleteConfirm,
  });
  return (
    <>
      <Card className="flex flex-col flex-grow overflow-hidden">
        <CardBody className="h-full !pb-0">
          <div className="flex justify-between items-center">
            <VoiceTab />
            <VoiceAddButton createRef={createRef} />
          </div>

          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={voiceBaseInfoColumns}
              data={voices}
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
      <VoiceDeleteModal
        deleteConfirmRef={deleteConfirmRef}
        voice={toBeDelete}
        onDelete={handleDelete}
      />
      <VoiceCreateModal
        control={control}
        createRef={createRef}
        ttsModelOptions={ttsModelOptions}
        onCreateVoice={handleCreateVoice}
      />
    </>
  );
}

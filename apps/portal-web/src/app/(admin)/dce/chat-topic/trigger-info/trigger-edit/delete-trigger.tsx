import { Button } from "@repo/ui/button";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";
import { useTrigger } from "@/app/(admin)/dce/chat-topic/trigger-info/use-trigger";

export function DeleteTriggerModal() {
  const { deleteTriggerConfirmRef, toBeDelete, handleDelete } = useTrigger();
  return (
    <Modal backdrop ref={deleteTriggerConfirmRef}>
      <form method="dialog">
        <Button
          aria-label="Close modal"
          className="absolute right-2 top-2"
          color="ghost"
          shape="circle"
          size="sm"
        >
          <X className="h-4" />
        </Button>
      </form>
      <ModalHeader className="font-bold">确认删除</ModalHeader>
      <ModalBody>
        您即将删除触发器 <b>{toBeDelete?.description}</b>。您确定要继续吗？
      </ModalBody>
      <ModalActions>
        <form method="dialog">
          <Button color="error" data-cy="delete-confirmation-cancel" size="sm">
            取消
          </Button>
        </form>
        <form method="dialog">
          <Button
            color="primary"
            data-cy="delete-confirmation"
            onClick={handleDelete}
            size="sm"
          >
            删除
          </Button>
        </form>
      </ModalActions>
    </Modal>
  );
}

"use client";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { Divider } from "@repo/ui/divider";
import { X } from "@repo/ui/icons";
import { Modal, ModalActions, ModalBody, ModalHeader } from "@repo/ui/modal";

import { NamespaceTree } from "./namespace-tree";
import { usePartnerProfile } from "./use-partner-profile";
import { UserTable } from "./user-table";

function PartnerProfileCard() {
  const {
    userDeleteConfirmationRef,
    userToBeDelete,
    handleDeleteUser,
    namespaceDeleteConfirmationRef,
    namespaceToBeDelete,
    handleDeleteNamespace,
  } = usePartnerProfile();

  return (
    <>
      <Card
        bordered={false}
        className="bg-base-100"
        data-cy="organization-table"
      >
        <CardBody className="p-0">
          <div className="flex justify-start items-start overflow-x-auto">
            <NamespaceTree className="w-[200px] flex-shrink-0 h-full" />
            <Divider className="flex-shrink-0 mx-0" horizontal />
            <UserTable className="flex-grow min-w-[400px]" />
          </div>
        </CardBody>
      </Card>
      <Modal backdrop ref={userDeleteConfirmationRef}>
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
          您即将删除用户 <b>{userToBeDelete?.nickname}</b>。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-user-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-user-confirm"
              onClick={handleDeleteUser}
              size="sm"
            >
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
      <Modal backdrop ref={namespaceDeleteConfirmationRef}>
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
          您即将删除组织 <b>{namespaceToBeDelete?.name}</b>。您确定要继续吗？
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button color="error" data-cy="delete-namespace-cancel" size="sm">
              取消
            </Button>
          </form>
          <form method="dialog">
            <Button
              color="primary"
              data-cy="delete-namespace-confirm"
              onClick={handleDeleteNamespace}
              size="sm"
            >
              删除
            </Button>
          </form>
        </ModalActions>
      </Modal>
    </>
  );
}

export { PartnerProfileCard };

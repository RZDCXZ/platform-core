"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput } from "@repo/ui/forms";
import { Loader2 } from "lucide-react";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useVoice } from "./use-voice";

export function CreateVoiceModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    control,
    handleCreateVoice,
    isLoading,
  } = useVoice();
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <form onSubmit={handleCreateVoice}>
          <DialogHeader>
            <DialogTitle>创建声音</DialogTitle>
            <FormLayout>
              <FormContainer className="gap-8">
                <FormItem>
                  <FormLabel htmlFor="name" title="声音名称" />
                  <FormInput
                    className="w-full !border-0 focus:!outline-0"
                    control={control}
                    id="name"
                    name="name"
                    placeholder="声音名称"
                    size="sm"
                  />
                </FormItem>
              </FormContainer>
            </FormLayout>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary">
                取消
              </Button>
            </DialogClose>
            <Button
              color="primary"
              disabled={isLoading}
              size="sm"
              type="submit"
            >
              {isLoading ? <Loader2 className="mr-2 animate-spin" /> : null}
              确定
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

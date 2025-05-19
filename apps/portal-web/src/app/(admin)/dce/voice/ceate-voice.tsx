"use client";

import { Loader2 } from "lucide-react";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";

import { useVoice } from "./use-voice";

export function CreateVoiceModal() {
  const {
    showCreateModal,
    setShowCreateModal,
    form,
    handleCreateVoice,
    isLoading,
  } = useVoice();
  return (
    <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
      <DialogContent>
        <Form {...form}>
          <form onSubmit={handleCreateVoice}>
            <DialogHeader>
              <DialogTitle>创建声音</DialogTitle>
              <FormInput
                name="name"
                placeholder="声音名称"
                control={form.control}
              />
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
        </Form>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

import { createPodcastAction } from "./action";
import { createPodcastSchema, type CreatePodcastSchemaType } from "./schema";
import { usePodcast } from "./use-podcast";

interface CreatePodcastModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreatePodcastModal({
  open,
  onOpenChange,
}: CreatePodcastModalProps) {
  const toaster = useToast();
  const { reset: resetSearch } = usePodcast();
  const [isLoading, setIsLoading] = useState(false);

  const createForm = useForm<CreatePodcastSchemaType>({
    resolver: zodResolver(createPodcastSchema),
    defaultValues: {
      title: "",
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreatePodcast = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    const response = await createPodcastAction({
      ...data,
    });
    if (response.success) {
      toaster.success("播客创建成功");
      resetCreate();
      resetSearch();
      onOpenChange(false);
    } else if (response.errors) {
      Object.entries(response.errors).forEach(([key, value]) => {
        setErrorCreate(key as keyof CreatePodcastSchemaType, {
          message: value,
        });
      });
    } else {
      toaster.error(response.message || "播客创建失败");
    }
    setIsLoading(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card gap-0 p-0">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建播客</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreatePodcast} className="contents">
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormInput
                  name="title"
                  label="播客标题"
                  control={createForm.control}
                  placeholder="请输入"
                />
              </div>
            </DialogBody>
            <DialogFooter className="gap-3 px-5 py-3">
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              >
                {isLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                确定
              </Button>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
                >
                  <X className="size-4" />
                  取消
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

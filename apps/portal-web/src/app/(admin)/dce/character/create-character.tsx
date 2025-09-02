import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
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
import { typeOptions } from "@/features/character/dto";
import { useToast } from "@/hooks/use-toast";

import { createCharacterAction } from "./action";
import {
  createCharacterSchema,
  type CreateCharacterSchemaType,
} from "./schema";
import { useCharacter } from "./use-character";

interface CreateCharacterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateCharacterModal({
  open,
  onOpenChange,
}: CreateCharacterModalProps) {
  const toaster = useToast();
  const { reset: resetSearch } = useCharacter();
  const [isLoading, setIsLoading] = useState(false);

  const createForm = useForm<CreateCharacterSchemaType>({
    resolver: zodResolver(createCharacterSchema),
    defaultValues: {
      name: "",
      type: undefined,
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
  } = createForm;

  const handleCreateCharacter = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    try {
      const response = await createCharacterAction({
        ...data,
      });
      if (response.success) {
        toaster.success("角色创建成功");
        resetCreate();
        resetSearch();
        onOpenChange(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateCharacterSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "角色创建失败");
      }
    } finally {
      setIsLoading(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card gap-0 p-0 flex flex-col">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建角色</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateCharacter} className="contents">
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormInput
                  name="name"
                  label="角色名"
                  control={createForm.control}
                  placeholder="请输入"
                />
                <FormCombobox
                  label="角色类型"
                  control={createForm.control}
                  name="type"
                  options={typeOptions}
                  placeholder="请选择"
                  allowClear
                  placeholderClassName="text-sm"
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
                  <Loader2 size={16} className="size-4 animate-spin" />
                ) : (
                  <Check size={16} className="size-4" />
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
                  <X size={16} className="size-4" />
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

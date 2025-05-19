"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { updateResourceLabelById } from "@/app/(admin)/resources/labels/action";
import { type ResourceLabel } from "@/features/resource-label/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

const editResourceLabelSchema = z.object({
  name: z.string().min(1, "标签名不能为空"),
  key: z.string(),
  description: z.string().optional(),
  color: z.string().optional(),
  partnerId: z.string().trim().min(1, { message: "partner不能为空" }),
});

type EditResourceLabelSchema = z.infer<typeof editResourceLabelSchema>;

interface HookProp {
  resourceLabel: ResourceLabel;
  id: string;
}

const useHook = ({ resourceLabel, id }: HookProp) => {
  const router = useRouter();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isColorPicker, setIsColorPicker] = useState(false);
  const colorInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<EditResourceLabelSchema>({
    resolver: zodResolver(editResourceLabelSchema),
    defaultValues: {
      name: resourceLabel.name,
      key: resourceLabel.key,
      description: resourceLabel.description ?? "",
      color: resourceLabel.color ?? "",
      partnerId: id,
    },
  });

  const { handleSubmit, setError } = form;

  const setErrors = (errors: Record<string, string>) => {
    Object.entries(errors).forEach(([key, value]) => {
      setError(key as keyof EditResourceLabelSchema, { message: value });
    });
  };

  const handleColorFocus = () => {
    setIsColorPicker(true);
    setTimeout(() => {
      colorInputRef.current?.focus();
      colorInputRef.current?.click();
    }, 0);
  };

  const handleColorBlur = () => {
    setIsColorPicker(false);
  };

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    try {
      const submitData = {
        ...data,
        ...(data.color ? {} : { color: undefined }),
        ...(data.key ? {} : { key: undefined }),
      };
      const response = await updateResourceLabelById(
        resourceLabel.id,
        submitData,
      );

      if (response.success && response.data) {
        toaster.success("标签更新成功");
        router.push(routes.apps.resourceLabels.show.path(resourceLabel.id));
      } else if (response.errors) {
        setErrors(response.errors);
      } else {
        toaster.error(response.message || "标签更新失败");
      }
    } catch (error) {
      toaster.error("标签更新失败");
    } finally {
      setIsLoading(false);
    }
  });

  const handleCancel = () => {
    router.back();
  };

  return {
    form,
    onSubmit,
    handleCancel,
    isLoading,
    isColorPicker,
    colorInputRef,
    handleColorFocus,
    handleColorBlur,
  };
};

const [useEditResourceLabel, EditResourceLabelProvider] =
  createHookedContext(useHook);

export { useEditResourceLabel, EditResourceLabelProvider };

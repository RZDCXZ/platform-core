"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, X } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { createMaterialAction, suggestCodeAction } from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
import { createMaterialSchema, CreateMaterialSchemaType } from "@/app/(admin)/bm/schema";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormDatePicker } from "@/components/forms/date-picker";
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
import dayjs from "@/dayjs-config";
import { materialTypeTreeOptions } from "@/features/material/dto";
import { useToast } from "@/hooks/use-toast";

export function CreateMaterialDialog() {
  const {
    createDialogOpen,
    setCreateDialogOpen,
    isLoading,
    setIsLoading
  } = useMaterial();
  const toaster = useToast();

  const createForm = useForm<CreateMaterialSchemaType>({
    resolver: zodResolver(createMaterialSchema),
    defaultValues: {
      name: "",
      type: undefined,
      week: undefined,
      code: undefined,
    },
  });

  const {
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    setError: setErrorCreate,
    watch,
  } = createForm;

  const watchedType = watch("type");
  const watchedWeek = watch("week");

  useEffect(() => {
    const fetchSuggestedCode = async () => {
      if (watchedType) {
        try {
          const response = await suggestCodeAction(watchedType);

          if (response.success && response.data) {
            // 去掉前四位前缀
            const codePart = response.data.substring(4);
            createForm.setValue("code", codePart);
            createForm.clearErrors("code");
          } else if (response.errorCode === "MATERIAL_CODE_OVER_LIMIT_CODE") {
            // 检查是否是物料号超过9999的错误
            createForm.setValue("code", "0001A");
            createForm.clearErrors("code");
          } else {
            // 其他错误，设置表单错误
            createForm.setError("code", {
              message: response.message || "获取物料号失败",
            });
          }
        } catch (error) {
          console.error("获取物料号失败:", error);
          createForm.setError("code", {
            message: "获取物料号失败",
          });
        }
      } else {
        // 如果没有选择分类，清空编码
        createForm.setValue("code", "");
        createForm.clearErrors("code");
      }
    };

    fetchSuggestedCode();
  }, [watchedType, createForm]);

  const handleCreateMaterial = handleSubmitCreate(async (data) => {
    setIsLoading(true);
    try {
      // 获取分类前缀（前四位）并拼接完整的物料号
      const typePrefix = data.type ?? "";
      const fullCode = `${typePrefix}${data.code}`;

      const response = await createMaterialAction({
        name: data.name,
        type: data.type,
        week: data.week ?? undefined,
        code: fullCode,
      });

      if (response.success) {
        toaster.success("物料创建成功");
        resetCreate();
        setCreateDialogOpen(false);
      } else if (response.errors) {
        Object.entries(response.errors).forEach(([key, value]) => {
          setErrorCreate(key as keyof CreateMaterialSchemaType, {
            message: value,
          });
        });
      } else {
        toaster.error(response.message || "物料创建失败");
      }
    } catch (error) {
      console.error("创建物料失败:", error);
      toaster.error("物料创建失败");
    } finally {
      setIsLoading(false);
    }
  });

  const handleClose = () => {
    resetCreate();
    setCreateDialogOpen(false);
  };

  return (
    <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
      <DialogContent className="bg-card gap-0 p-0 w-[460px]">
        <DialogHeader className="border-b-[0.5px] border-[#2222220D] px-5 py-4">
          <DialogTitle className="text-sm font-medium">新建物料</DialogTitle>
        </DialogHeader>
        <Form {...createForm}>
          <form onSubmit={handleCreateMaterial} className="contents">
            <DialogBody className="p-0">
              <div className="flex flex-col gap-6 border-b-[0.5px] border-[#2222220D] p-5">
                <FormInput
                  label="物料名称"
                  name="name"
                  placeholder="请输入"
                  control={createForm.control}
                />
                <FormCombobox
                  label="分类"
                  name="type"
                  placeholder="请选择"
                  control={createForm.control}
                  options={materialTypeTreeOptions}
                  treeMode
                />
                <FormInput
                  label="物料号"
                  name="code"
                  placeholder="请输入"
                  prefix={`${createForm.watch("type") ?? "选择分类"} -`}
                  control={createForm.control}
                />
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-4">
                    {/* 日期选择器 */}
                    <div className="flex-1">
                      <FormDatePicker
                        label="周次日期"
                        placeholder="请选择"
                        name={"week"}
                        control={createForm.control}
                        allowClear={true}
                        showTime={false}
                        classNames={{
                          wrapper: "h-9 border-border border-[0.5px] py-2 text-sm",
                        }}
                      />
                    </div>

                    {/* 周次显示 */}
                    <div className="text-sm text-muted-foreground min-w-[80px] pt-6">
                      周次: {watchedWeek ? `${dayjs(watchedWeek).diff("2023-12-31", "weeks")}周` : ""}
                    </div>
                  </div>
                </div>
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
                  onClick={handleClose}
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

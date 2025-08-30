"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X, Loader2, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm, useFormContext } from "react-hook-form";

import { upsertMenu } from "@/app/(admin)/portal-website-config/action";
import { FormInput } from "@/components/forms/input";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { PortalMenuItem } from "@/features/portal-website-config";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { menuformSchema, MenuFormSchemaType } from "./schema";
interface HookProp {
  menuItems?: PortalMenuItem[];
}
export function EditPortalMenu({ menuItems }: HookProp) {
  const router = useRouter();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const formMethods = useForm<MenuFormSchemaType>({
    resolver: zodResolver(menuformSchema),
    defaultValues: {
      items: menuItems || [
        {
          title: "",
          url: "",
          children: [],
        },
      ],
    },
  });
  const { control, handleSubmit, setError } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const setErrors = (errors: Record<string, string>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
    Object.entries(errors).forEach(([key, value]: any[]) => {
      setError(key, { message: value });
    });
  };
  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await upsertMenu(data.items);
    if (response.success) {
      toaster.success("portal 菜单已更新");
      router.push(routes.apps.portalWebsiteConfig.menu.index.path);
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "portal 菜单更新失败");
    }
    setIsLoading(false);
  });
  return (
    <Form {...formMethods}>
      <form onSubmit={onSubmit}>
        <Card className="w-fit min-w-[744px] max-w-[1200px] rounded-lg">
          <CardContent>
            <div className="space-y-4">
              {/* 新增一级菜单 */}
              <PermissionGuard
                requiredPermissions={[permissions.portalWebsiteConfig.create]}
              >
                <Button
                  className="bg-card cursor-pointer rounded-lg text-sm font-medium"
                  data-cy="add-main-menu"
                  onClick={() => {
                    append({ title: "", url: "", children: [] });
                  }}
                  size="sm"
                  type="button"
                  color="ghost"
                  variant="outline"
                >
                  <Plus size={12} />
                  新增一级菜单
                </Button>
              </PermissionGuard>

              {/* 渲染每个菜单项 */}
              {fields.map((field, index) => (
                <MenuItemComponent
                  key={field.id}
                  index={index}
                  parentPath="items"
                  onRemove={() => {
                    remove(index);
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="mt-6 flex items-center gap-3">
          <Button
            className="w-full cursor-pointer rounded-lg md:w-auto"
            color="primary"
            data-cy="save-button"
            disabled={isLoading}
            size="sm"
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="mr-2 animate-spin" />
            ) : (
              <Save size={12} />
            )}
            保存
          </Button>
          <Button
            className="w-full cursor-pointer rounded-lg md:w-auto"
            color="secondary"
            data-cy="cancel-button"
            size="sm"
            type="button"
            variant="outline"
            onClick={() => {
              router.push(routes.apps.portalWebsiteConfig.menu.index.path);
            }}
          >
            <X size={12} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}

// 通用菜单项组件
function MenuItemComponent({
  index,
  parentPath,
  onRemove,
}: {
  index: number;
  parentPath: string;
  onRemove: () => void;
}) {
  const { control } = useFormContext();

  const {
    fields: childrenFields,
    append: appendChild,
    remove: removeChild,
  } = useFieldArray({
    control,
    name: `${parentPath}.${index}.children`,
  });

  const isTopLevel = parentPath === "items";

  return (
    <div
      className={isTopLevel ? "" : "mt-4"}
      data-cy={isTopLevel ? "menu-item" : "submenu-item"}
    >
      <div className="flex items-start gap-2">
        <div className="grid flex-1 grid-cols-3">
          <div>
            <FormInput
              control={control}
              classNames={{
                input: "text-foreground/60",
                wrapper: "rounded-r-none bg-card",
              }}
              id={`${parentPath}.${index}.title`}
              name={`${parentPath}.${index}.title`}
              placeholder="请输入菜单名"
            />
          </div>
          <div className="col-span-2">
            <FormInput
              control={control}
              classNames={{
                input: "text-foreground/60",
                wrapper: "rounded-l-none border-l-0 bg-card",
              }}
              data-cy="menu-url-input"
              id={`${parentPath}.${index}.url`}
              name={`${parentPath}.${index}.url`}
              placeholder="请输入跳转链接"
            />
          </div>
        </div>
        <PermissionGuard
          requiredPermissions={[permissions.portalWebsiteConfig.create]}
        >
          <div className="inline-flex w-fit">
            <Button
              aria-label="Add submenu"
              className="text-foreground/60 hover:text-primary cursor-pointer"
              color="ghost"
              data-cy="add-submenu"
              onClick={() => {
                appendChild({
                  title: "",
                  url: "",
                  children: [],
                });
              }}
              size="sm"
              type="button"
              variant="link"
            >
              <Plus size={16} />
            </Button>
          </div>
        </PermissionGuard>
        <PermissionGuard
          requiredPermissions={[permissions.portalWebsiteConfig.delete]}
        >
          <div className="inline-flex w-fit">
            <Button
              aria-label="Delete item"
              className="text-foreground/60 hover:text-error cursor-pointer"
              color="ghost"
              data-cy="delete-button"
              onClick={onRemove}
              size="sm"
              type="button"
              variant="link"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        </PermissionGuard>
      </div>

      <div className="mt-4 pl-8">
        {/* 渲染子菜单项 */}
        {childrenFields.map((field, childIndex) => (
          <MenuItemComponent
            key={field.id}
            index={childIndex}
            parentPath={`${parentPath}.${index}.children`}
            onRemove={() => {
              removeChild(childIndex);
            }}
          />
        ))}
      </div>
    </div>
  );
}

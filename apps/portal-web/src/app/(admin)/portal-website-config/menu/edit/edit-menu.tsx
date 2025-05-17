"use client";

import { Button } from "@repo/ui/button";
import { FormInput } from "@repo/ui/forms";
import { Check, Plus, X } from "@repo/ui/icons";
import { useFieldArray, FormProvider, useFormContext } from "react-hook-form";

import { FormAction, FormContainer } from "@/components/edit-form";
import { PermissionGuard } from "@/components/permission-guard";
import { permissions } from "@/lib/route";

import { useEditPortalMenu } from "./use-edit-menu";

export function EditPortalMenu() {
  const { onSubmit, isLoading, formMethods } = useEditPortalMenu();

  const { control } = formMethods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  return (
    <FormProvider {...formMethods}>
      <form onSubmit={onSubmit}>
        <FormContainer className="w-1/2 !grid-cols-1">
          {/* 新增一级菜单 */}
          <PermissionGuard
            requiredPermissions={[permissions.portalWebsiteConfig.create]}
          >
            <Button
              className="!justify-start gap-3 !pl-0 text-base !no-underline"
              color="ghost"
              data-cy="add-main-menu"
              onClick={() => {
                append({ title: "", url: "", children: [] });
              }}
              size="sm"
              startIcon={<Plus size={16} />}
              type="button"
              variant="link"
            >
              新增一级菜单
            </Button>
          </PermissionGuard>

          {/* 渲染每个菜单项 */}
          {fields.map((field, index) => (
            <div data-cy="menu-item" key={field.id}>
              <div className="form-control">
                <div className="flex items-start gap-2">
                  <div className="grid flex-1 grid-cols-3">
                    <div>
                      <FormInput
                        borderOffset={false}
                        bordered={false}
                        className="w-full focus:!border-transparent focus:!outline-0"
                        control={control}
                        data-cy="menu-title-input"
                        id={`items.${index}.title`}
                        name={`items.${index}.title`}
                        placeholder="请输入菜单名"
                        size="sm"
                        wrapperClassName="!border-r-0 !rounded-br-none !rounded-tr-none"
                      />
                    </div>
                    <div className="col-span-2">
                      <FormInput
                        borderOffset={false}
                        bordered={false}
                        className="w-full focus:!border-transparent focus:!outline-0"
                        control={control}
                        data-cy="menu-url-input"
                        id={`items.${index}.url`}
                        name={`items.${index}.url`}
                        placeholder="请输入跳转链接"
                        size="sm"
                        wrapperClassName="!rounded-bl-none !rounded-tl-none"
                      />
                    </div>
                  </div>
                  <PermissionGuard
                    requiredPermissions={[
                      permissions.portalWebsiteConfig.delete,
                    ]}
                  >
                    <div className="inline-flex w-fit">
                      {/* 删除菜单按钮 */}
                      <Button
                        aria-label="Dummy delete partner"
                        className="!text-error/70 hover:!bg-error/20"
                        color="ghost"
                        data-cy="delete-button"
                        onClick={() => {
                          remove(index);
                        }}
                        shape="square"
                        size="sm"
                        type="button"
                      >
                        <X size={16} />
                      </Button>
                    </div>
                  </PermissionGuard>
                </div>
              </div>
              {/* 递归渲染子菜单 */}
              <MenuItemField nestIndex={index} parentName="items" />
            </div>
          ))}
        </FormContainer>
        <FormAction>
          <Button
            className="w-full md:w-auto"
            color="primary"
            data-cy="save-button"
            disabled={isLoading}
            loading={isLoading}
            size="sm"
            startIcon={<Check size={18} />}
            type="submit"
          >
            保存
          </Button>
        </FormAction>
      </form>
    </FormProvider>
  );
}

// 子菜单字段组件，递归渲染子菜单
function MenuItemField({
  nestIndex,
  parentName,
}: {
  nestIndex: number;
  parentName: string;
}) {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: `${parentName}.${nestIndex}.children`,
  });

  return (
    <div className="mt-3 pl-8">
      {/* 新增子菜单按钮 */}
      <PermissionGuard
        requiredPermissions={[permissions.portalWebsiteConfig.create]}
      >
        <Button
          className="!justify-start gap-3 !pl-0 text-base !no-underline"
          color="ghost"
          data-cy="add-submenu"
          onClick={() => {
            append({
              title: "",
              url: "",
              children: [],
            });
          }}
          size="sm"
          startIcon={<Plus size={16} />}
          type="button"
          variant="link"
        >
          新增子菜单
        </Button>
      </PermissionGuard>

      {/* 渲染子菜单项 */}
      {fields.map((field, index) => (
        <div className="mt-3" data-cy="submenu-item" key={field.id}>
          <div className="form-control">
            <div className="flex items-start gap-2">
              <div className="grid flex-1 grid-cols-3">
                <div>
                  <FormInput
                    borderOffset={false}
                    bordered={false}
                    className="w-full focus:!border-transparent focus:!outline-0"
                    control={control}
                    id={`${parentName}.${nestIndex}.children.${index}.title`}
                    name={`${parentName}.${nestIndex}.children.${index}.title`}
                    placeholder="请输入菜单名"
                    size="sm"
                    wrapperClassName="!border-r-0 !rounded-br-none !rounded-tr-none"
                  />
                </div>
                <div className="col-span-2">
                  <FormInput
                    borderOffset={false}
                    bordered={false}
                    className="w-full focus:!border-transparent focus:!outline-0"
                    control={control}
                    id={`${parentName}.${nestIndex}.children.${index}.url`}
                    name={`${parentName}.${nestIndex}.children.${index}.url`}
                    placeholder="请输入跳转链接"
                    size="sm"
                    wrapperClassName="!rounded-bl-none !rounded-tl-none"
                  />
                </div>
              </div>
              <PermissionGuard
                requiredPermissions={[permissions.portalWebsiteConfig.delete]}
              >
                <div className="inline-flex w-fit">
                  {/* 删除子菜单按钮 */}
                  <Button
                    aria-label="Dummy delete partner"
                    className="!text-error/70 hover:!bg-error/20"
                    color="ghost"
                    data-cy="delete-button"
                    onClick={() => {
                      remove(index);
                    }}
                    shape="square"
                    size="sm"
                    type="button"
                  >
                    <X size={16} />
                  </Button>
                </div>
              </PermissionGuard>
            </div>
          </div>
          {/* 递归渲染子菜单的子菜单 */}
          <MenuItemField
            nestIndex={index}
            parentName={`${parentName}.${nestIndex}.children`}
          />
        </div>
      ))}
    </div>
  );
}

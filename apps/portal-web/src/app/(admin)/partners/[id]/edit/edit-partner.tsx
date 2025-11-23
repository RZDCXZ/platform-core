"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";

import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormUploader } from "@/components/forms/upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { FileTypeAlias } from "@/components/uploader/types";

import { useEditPartner } from "./use-edit-partner";

function EditPartner() {
  const {
    form,
    partner,
    onSubmit,
    isLoading,
    roleOptions,
    scopeOptions,
    namespaceOptions,
    productOptions,
  } = useEditPartner();
  const router = useRouter();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} className="grid grid-cols-2 gap-6">
        <Card className="bg-card border-border gap-0 rounded-lg border-[0.5px] pb-5 pt-4 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardTitle className="text-foreground/60 border-separate border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5">
            配置信息
          </CardTitle>
          <CardContent className="gap-6! !grid px-5 pt-5 lg:grid-cols-2">
            <FormInput
              label="名称"
              name="name"
              placeholder="名称"
              control={form.control}
            />
            <FormCombobox
              control={form.control}
              data-cy="partner-login-ns-key"
              name="loginNsKey"
              options={scopeOptions}
              placeholder="登录命名空间"
              label="登录命名空间"
              searchAble
              allowClear
              placeholderClassName="text-sm"
            />
            <FormInput
              label="登录邮箱域"
              name="loginEmailDomain"
              placeholder="登录邮箱域"
              control={form.control}
            />
            <div />
            <div className="col-span-2">
              <FormCombobox
                control={form.control}
                data-cy="partner-acl-roles"
                multiple
                allowClear
                searchAble
                name="acl.roles"
                options={roleOptions}
                placeholder="角色范围"
                label="角色范围"
                placeholderClassName="text-sm"
              />
            </div>
            <div className="col-span-2">
              <FormCombobox
                control={form.control}
                data-cy="partner-acl-namespaces"
                multiple
                allowClear
                searchAble
                name="acl.namespaces"
                options={namespaceOptions}
                placeholder="报告的用户范围"
                label="报告的用户范围"
                placeholderClassName="text-sm"
              />
            </div>
            <div className="col-span-2">
              <FormCombobox
                control={form.control}
                data-cy="partner-acl-products"
                multiple
                allowClear
                searchAble
                name="products"
                options={productOptions}
                placeholder="产品数据范围"
                label="产品数据范围"
                placeholderClassName="text-sm"
              />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border gap-0 rounded-lg border-[0.5px] pb-5 pt-4 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardTitle className="text-foreground/60 border-separate border-b-[0.5px] px-5 pb-4 text-sm font-medium leading-5">
            业务信息
          </CardTitle>
          <CardContent className="gap-6! !grid px-5 pt-5 lg:grid-cols-2">
            <FormInput
              label="企业全称"
              name="fullName"
              placeholder="企业全称"
              control={form.control}
            />
            <FormInput
              label="统一社会信用代码"
              name="usciCode"
              placeholder="统一社会信用代码"
              control={form.control}
            />
            <FormInput
              label="企业联系人"
              name="contactName"
              placeholder="企业联系人"
              control={form.control}
            />
            <FormInput
              label="企业联系方式"
              name="contactNum"
              placeholder="企业联系方式"
              control={form.control}
            />
            <FormUploader
              label="营业执照"
              accept={FileTypeAlias.IMAGE}
              control={form.control}
              name="licensePic"
              upload={{
                uploadDir: uploadPaths.partner.licensePic(partner.id),
              }}
              layout={{
                selectorConfigs: {
                  media: {
                    className: "w-[246px] h-[174px]",
                    borderRadius: "lg"
                  }
                },
                listConfigs: {
                  fileItemMedia: {
                    className: "w-[246px] h-[174px]",
                    borderRadius: "lg"
                  }
                }
              }}
            />
          </CardContent>
        </Card>
        <div className="flex items-center justify-start gap-3">
          <Button
            className="rounded-lg text-xs"
            data-cy="save-button"
            disabled={isLoading}
            size="sm"
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Save size={16} />
            )}
            保存
          </Button>
          <Button
            variant="outline"
            className="rounded-lg text-xs"
            size="sm"
            type="button"
            onClick={() => {
              form.reset();
              router.back();
            }}
          >
            <X size={16} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}

export { EditPartner };

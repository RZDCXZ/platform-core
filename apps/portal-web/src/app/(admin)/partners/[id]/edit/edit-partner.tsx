"use client";

import { FormLabel } from "@repo/ui/form";
import { FormSelect, FormUpload } from "@repo/ui/forms";
import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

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
    skuOptions,
  } = useEditPartner();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
            <FormInput
              label="名称"
              name="name"
              placeholder="名称"
              control={form.control}
            />
            <FormItem>
              <FormLabel htmlFor="loginNsKey" title="Login Ns Key" />
              <FormSelect
                className="w-full border-0 text-base"
                control={form.control}
                data-cy="partner-login-ns-key"
                id="loginNsKey"
                instanceId="loginNsKey"
                name="loginNsKey"
                options={scopeOptions}
                placeholder="登录命名空间"
                size="sm"
              />
            </FormItem>
            <FormInput
              label="Login Email Domain"
              name="loginEmailDomain"
              placeholder="Login Email Domain"
              control={form.control}
            />
            <FormItem>
              <FormLabel htmlFor="acl.roles" title="角色范围" />
              <FormSelect
                className="w-full border-0 text-base"
                control={form.control}
                data-cy="partner-acl-roles"
                id="acl.roles"
                instanceId="acl.roles"
                isMulti
                name="acl.roles"
                options={roleOptions}
                placeholder="角色范围"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="acl.namespaces" title="报告的用户范围" />
              <FormSelect
                className="w-full border-0 text-base"
                control={form.control}
                data-cy="partner-acl-namespaces"
                id="acl.namespaces"
                instanceId="acl.namespaces"
                isMulti
                name="acl.namespaces"
                options={namespaceOptions}
                placeholder="报告的用户范围"
                size="sm"
              />
            </FormItem>
            <FormItem>
              <FormLabel htmlFor="acl.products" title="产品数据范围" />
              <FormSelect
                className="w-full border-0 text-base"
                control={form.control}
                data-cy="partner-acl-products"
                id="roles"
                instanceId="acl.products"
                isMulti
                name="acl.products"
                options={skuOptions}
                placeholder="产品数据范围"
                size="sm"
              />
            </FormItem>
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
            <FormItem className="lg:col-span-2">
              <FormLabel htmlFor="licensePic" title="营业执照" />
              <FormUpload
                accept="image/*"
                control={form.control}
                defaultFiles={partner.licensePic ? [partner.licensePic] : []}
                dir="portal/partner"
                listType="media"
                mode="media"
                name="licensePic"
              />
            </FormItem>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full md:w-auto"
              color="primary"
              data-cy="save-button"
              disabled={isLoading}
              size="sm"
              type="submit"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={18} />
              )}
              保存
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

export { EditPartner };

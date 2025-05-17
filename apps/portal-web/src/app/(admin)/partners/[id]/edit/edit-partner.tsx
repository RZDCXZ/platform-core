"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect, FormUpload } from "@repo/ui/forms";
import { Check, Loader2 } from "@repo/ui/icons";
import React from "react";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { useEditPartner } from "./use-edit-partner";

function EditPartner() {
  const {
    control,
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
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout groupGap={6} layout="horizontal">
            <FormContainer className="py-6 lg:grid-cols-2" title="配置信息">
              <FormItem>
                <FormLabel htmlFor="name" title="名称" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  data-cy="partner-name"
                  id="name"
                  name="name"
                  placeholder="名称"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="loginNsKey" title="Login Ns Key" />
                <FormSelect
                  className="w-full border-0 text-base"
                  control={control}
                  data-cy="partner-login-ns-key"
                  id="loginNsKey"
                  instanceId="loginNsKey"
                  name="loginNsKey"
                  options={scopeOptions}
                  placeholder="登录命名空间"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel
                  htmlFor="loginEmailDomain"
                  title="Login Email Domain"
                />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  data-cy="partner-login-email-domain"
                  id="loginEmailDomain"
                  name="loginEmailDomain"
                  placeholder="Login Email Domain"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="acl.roles" title="角色范围" />
                <FormSelect
                  className="w-full border-0 text-base"
                  control={control}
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
                  control={control}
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
                  control={control}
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
            </FormContainer>

            <FormContainer className="py-6 lg:grid-cols-2" title="业务信息">
              <FormItem>
                <FormLabel htmlFor="fullName" title="企业全称" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  data-cy="partner-full-name"
                  id="fullName"
                  name="fullName"
                  placeholder="企业全称"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="usciCode" title="统一社会信用代码" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  data-cy="partner-usci-code"
                  id="usciCode"
                  name="usciCode"
                  placeholder="统一社会信用代码"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="contactName" title="企业联系人" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  data-cy="partner-contact-name"
                  id="contactName"
                  name="contactName"
                  placeholder="企业联系人"
                  size="sm"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="contactNum" title="企业联系方式" />
                <FormInput
                  className="w-full !border-0 focus:!outline-0"
                  control={control}
                  data-cy="partner-contact-num"
                  id="contactNum"
                  name="contactNum"
                  placeholder="企业联系方式"
                  size="sm"
                />
              </FormItem>
              <FormItem className="lg:col-span-2">
                <FormLabel htmlFor="licensePic" title="营业执照" />
                <FormUpload
                  accept="image/*"
                  control={control}
                  defaultFiles={partner.licensePic ? [partner.licensePic] : []}
                  dir="portal/partner"
                  listType="media"
                  mode="media"
                  name="licensePic"
                />
              </FormItem>
            </FormContainer>

            <FormAction>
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
            </FormAction>
          </FormLayout>
        </form>
      </CardContent>
    </Card>
  );
}

export { EditPartner };

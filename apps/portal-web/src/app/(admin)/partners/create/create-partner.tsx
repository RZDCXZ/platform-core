"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormSelect } from "@repo/ui/forms";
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

import { useCreatePartner } from "./use-create-partner";

function CreatePartner() {
  const { control, onSubmit, isLoading, scopeOptions } = useCreatePartner();

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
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
                  placeholder="Login Ns Key"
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
            </FormContainer>
            <FormAction className="justify-start">
              <Button
                className="w-full lg:w-[calc(25%-44px)]"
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

export { CreatePartner };

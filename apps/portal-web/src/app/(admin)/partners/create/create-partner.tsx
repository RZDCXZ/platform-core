"use client";

import { FormLabel } from "@repo/ui/form";
import { FormSelect } from "@repo/ui/forms";
import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreatePartner } from "./use-create-partner";

function CreatePartner() {
  const { form, onSubmit, isLoading, scopeOptions } = useCreatePartner();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
            <FormInput
              label="名称"
              placeholder="名称"
              name="name"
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
                placeholder="Login Ns Key"
                size="sm"
              />
            </FormItem>
            <FormInput
              label="Login Email Domain"
              placeholder="Login Email Domain"
              name="loginEmailDomain"
              control={form.control}
            />
          </CardContent>
          <CardFooter>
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
          </CardFooter>
        </form>
      </Form>
      <CardContent />
    </Card>
  );
}

export { CreatePartner };

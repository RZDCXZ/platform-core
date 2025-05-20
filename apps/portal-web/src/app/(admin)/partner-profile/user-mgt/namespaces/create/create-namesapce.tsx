"use client";

import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { FormSelect } from "@/components/forms/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreateNamespace } from "./use-create-namespace";

export function CreateNamespace() {
  const { form, onSubmit, isLoading, roleOptions } = useCreateNamespace();

  return (
    <Card>
      <CardContent>
        <Form {...form}>
          <form onSubmit={onSubmit}>
            <FormInput
              label="部门名称"
              name="name"
              placeholder="请输入部门名称"
              control={form.control}
            />
            <FormInput
              label="ID"
              name="key"
              placeholder="请输入部门 ID"
              control={form.control}
            />
            <FormSelect
              control={form.control}
              id="registerDefaultRoles"
              instanceId="registerDefaultRoles"
              isMulti
              name="registerDefaultRoles"
              options={roleOptions}
              placeholder="默认角色"
              label="默认角色"
            />
          </form>
        </Form>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full lg:w-[calc(25%-44px)]"
          color="primary"
          onClick={onSubmit}
          size="sm"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <Check size={18} />
          )}
          保存
        </Button>
      </CardFooter>
    </Card>
  );
}

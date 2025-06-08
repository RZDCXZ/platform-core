"use client";

import { Loader2, Save, X } from "lucide-react";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreateReseller } from "./use-create-reseller";

function CreateReseller() {
  const { form, onSubmit, isLoading, handleCancel } = useCreateReseller();

  return (
    <Form {...form}>
      <form onSubmit={onSubmit}>
        <Card className="border-border w-[360px] rounded border-[0.5px] py-5 shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]">
          <CardContent className="flex flex-col gap-4 px-5">
            <FormInput
              control={form.control}
              name="name"
              placeholder="请输入"
              label="经销商名"
            />
            <FormInput
              control={form.control}
              name="description"
              placeholder="请输入"
              label="描述"
            />
          </CardContent>
        </Card>
        <div className="mt-6 flex justify-start gap-3">
          <Button
            className="h-[32px] w-[70px] rounded text-xs"
            color="primary"
            data-cy="submit-button"
            disabled={isLoading}
            size="sm"
            type="submit"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={12} />
            ) : (
              <Save size={12} />
            )}
            保存
          </Button>
          <Button
            className="h-[32px] w-[70px] rounded text-xs"
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
          >
            <X size={12} />
            取消
          </Button>
        </div>
      </form>
    </Form>
  );
}

export { CreateReseller };

"use client";

import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useCreateReseller } from "./use-create-reseller";

function CreateReseller() {
  const { form, onSubmit, isLoading } = useCreateReseller();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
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
          <CardFooter>
            <Button
              className="w-full lg:w-[calc(25%-44px)]"
              color="primary"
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

export { CreateReseller };

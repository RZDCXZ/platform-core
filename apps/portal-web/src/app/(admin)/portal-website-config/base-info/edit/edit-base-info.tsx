"use client";

import { FormLabel } from "@repo/ui/form";
import { FormUpload } from "@repo/ui/forms";
import { Check, Loader2 } from "lucide-react";
import React from "react";

import { FormItem } from "@/components/edit-form";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Form } from "@/components/ui/form";

import { useEditPortalBaseInfo } from "./use-edit-base-info";

export function EditPortalBaseInfo() {
  const { form, baseInfo, onSubmit, isLoading } = useEditPortalBaseInfo();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
            <FormItem className="w-full">
              <div className="flex items-baseline gap-2">
                <FormLabel htmlFor="logo" title="logo:" />
                <span className="text-[12px] text-black/35">
                  建议尺寸：120px * 40px
                </span>
              </div>
              <FormUpload
                accept="image/*"
                control={form.control}
                defaultFiles={baseInfo?.logo ? [baseInfo.logo] : []}
                dir="portal/settings"
                listType="media"
                mode="media"
                name="logo"
              />
            </FormItem>
            <FormInput
              label="联系电话"
              placeholder="联系电话"
              name="contactNum"
              control={form.control}
            />
            <FormInput
              label="欢迎语"
              placeholder="欢迎语"
              name="welcomeMessage"
              control={form.control}
            />
          </CardContent>
          <CardFooter>
            <Button
              className="w-full lg:w-[calc(25%-44px)]"
              color="primary"
              data-cy="submit-button"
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

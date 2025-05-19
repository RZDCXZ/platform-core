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

import { useEditUserProfile } from "./use-edit-user-profile";

export function EditUserProfile() {
  const { form, onSubmit, isLoading, myInfo } = useEditUserProfile();

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <CardContent>
            <FormItem>
              <div className="flex items-center gap-2">
                <FormLabel htmlFor="avatar" title="头像:" />
                <span className="text-[12px] text-black/35">
                  建议尺寸 144*144
                </span>
              </div>
              <FormUpload
                accept="image/*"
                control={form.control}
                defaultFiles={myInfo?.avatar ? [myInfo.avatar] : []}
                dir="portal/personal"
                listType="media"
                mode="media"
                name="avatar"
              />
            </FormItem>
            <FormInput
              control={form.control}
              name="nickname"
              placeholder="请输入昵称"
              label="昵称"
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

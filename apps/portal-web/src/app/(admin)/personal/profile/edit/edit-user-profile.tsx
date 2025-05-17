"use client";

import { FormLabel } from "@repo/ui/form";
import { FormInput, FormUpload } from "@repo/ui/forms";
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

import { useEditUserProfile } from "./use-edit-user-profile";

export function EditUserProfile() {
  const { control, onSubmit, isLoading, myInfo } = useEditUserProfile();

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
              <FormItem>
                <div className="flex items-center gap-2">
                  <FormLabel htmlFor="avatar" title="头像:" />
                  <span className="text-[12px] text-black/35">
                    建议尺寸 144*144
                  </span>
                </div>
                <FormUpload
                  accept="image/*"
                  control={control}
                  defaultFiles={myInfo?.avatar ? [myInfo.avatar] : []}
                  dir="portal/personal"
                  listType="media"
                  mode="media"
                  name="avatar"
                />
              </FormItem>
              <FormItem>
                <FormLabel htmlFor="nickname" title="昵称:" />
                <FormInput
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  data-cy="nickname-input"
                  id="nickname"
                  name="nickname"
                  placeholder="请输入昵称"
                  size="sm"
                />
              </FormItem>
            </FormContainer>
            <FormAction className="justify-start">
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
            </FormAction>
          </FormLayout>
        </form>
      </CardContent>
    </Card>
  );
}

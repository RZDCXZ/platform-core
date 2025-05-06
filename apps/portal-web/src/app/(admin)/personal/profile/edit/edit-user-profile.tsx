"use client";

import React from "react";

import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { FormLabel } from "@repo/ui/form";
import { FormInput, FormUpload } from "@repo/ui/forms";
import { Check } from "@repo/ui/icons";

import {
  FormContainer,
  FormLayout,
  FormItem,
  FormAction,
} from "@/components/edit-form";

import { useEditUserProfile } from "./use-edit-user-profile";

export function EditUserProfile() {
  const { control, onSubmit, isLoading, myInfo } = useEditUserProfile();

  return (
    <Card>
      <CardBody>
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
                loading={isLoading}
                size="sm"
                startIcon={<Check size={18} />}
                type="submit"
              >
                保存
              </Button>
            </FormAction>
          </FormLayout>
        </form>
      </CardBody>
    </Card>
  );
}

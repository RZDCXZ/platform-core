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

import { useEditPortalBaseInfo } from "./use-edit-base-info";

export function EditPortalBaseInfo() {
  const { control, baseInfo, onSubmit, isLoading } = useEditPortalBaseInfo();

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit}>
          <FormLayout className="lg:grid-cols-4">
            <FormContainer className="gap-8">
              <FormItem className="w-full">
                <div className="flex items-baseline gap-2">
                  <FormLabel htmlFor="logo" title="logo:" />
                  <span className="text-[12px] text-black/35">
                    建议尺寸：120px * 40px
                  </span>
                </div>
                <FormUpload
                  accept="image/*"
                  control={control}
                  defaultFiles={baseInfo?.logo ? [baseInfo.logo] : []}
                  dir="portal/settings"
                  listType="media"
                  mode="media"
                  name="logo"
                />
              </FormItem>
              <FormItem className="w-full">
                <FormLabel
                  className="mb-2"
                  htmlFor="contactNum"
                  title="联系电话:"
                />
                <FormInput
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  data-cy="contact-input"
                  id="contactNum"
                  name="contactNum"
                  placeholder="联系电话"
                  size="sm"
                />
              </FormItem>
              <FormItem className="w-full">
                <FormLabel
                  className="mb-2"
                  htmlFor="welcomeMessage"
                  title="欢迎语:"
                />
                <FormInput
                  borderOffset={false}
                  bordered={false}
                  className="w-full focus:!border-transparent focus:!outline-0"
                  control={control}
                  data-cy="welcome-textarea"
                  id="welcomeMessage"
                  name="welcomeMessage"
                  placeholder="欢迎语"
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

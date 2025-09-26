"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { updateUserById } from "@/app/(admin)/partner-profile/user-mgt/action";
import {
  updateUserSchema,
  UpdateUserSchemaType,
} from "@/app/(admin)/partner-profile/user-mgt/schema";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { getRoleText } from "@/features/role";
import { User } from "@/features/user";
import { useToast } from "@/hooks/use-toast";
import { makeErrorSequence } from "@/lib/error";
import { routes } from "@/lib/route";
import { superAdminRoles } from "@/lib/route/permission";

interface EditUserProps {
  user: User;
  roles: string[];
}

export function EditUser({ user, roles }: EditUserProps) {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const roleOptions = useMemo(
    () => [
      // 超级管理员选项
      ...superAdminRoles.map((role) => ({
        label: getRoleText(role),
        value: role,
      })),
      // 其它角色选项
      ...roles.map((role) => ({
        label: getRoleText(role),
        value: role,
      })),
    ],
    [roles],
  );

  const form = useForm<UpdateUserSchemaType>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      nickname: user.nickname || "",
      roles: user.roles || [],
      email: user.email || "",
    },
  });

  const { handleSubmit, setError } = form;

  const setErrors = makeErrorSequence(setError);

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await updateUserById(user.id, data);
    if (response.success) {
      toaster.success("用户已更新");
      router.push(routes.apps.partnerProfile.user.show.path(user.id));
    } else if (response.errors) {
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "用户更新失败");
    }
    setIsLoading(false);
  });

  const handleCancel = () => {
    router.back();
  };

  return (
    <div>
      <Form {...form}>
        <form onSubmit={onSubmit}>
          <Card className="w-[360px] rounded-lg py-5">
            <CardContent className="flex h-full flex-col justify-between space-y-6">
              <FormInput
                label="昵称"
                control={form.control}
                placeholder="请输入昵称"
                name="nickname"
              />
              <FormInput
                label="邮箱"
                control={form.control}
                placeholder="请输入邮箱"
                name="email"
              />
              <FormCombobox
                control={form.control}
                multiple
                name="roles"
                options={roleOptions}
                placeholder="角色"
                label="角色"
                searchAble
                allowClear
                placeholderClassName="text-sm"
                getLabelByValue={(value) => getRoleText(String(value))}
              />
            </CardContent>
          </Card>
          <div className="mt-6 space-x-3">
            <Button
              color="primary"
              className="rounded-lg"
              disabled={isLoading}
              size="sm"
              type="submit"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Save size={18} />
              )}
              保存
            </Button>
            <Button
              color="primary"
              className="rounded-lg"
              disabled={isLoading}
              size="sm"
              type="button"
              variant="outline"
              onClick={handleCancel}
            >
              <X size={18} />
              取消
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { createUserWithBaseInfo } from "@/app/(admin)/partner-profile/user-mgt/action";
import {
  createUserSchema,
  CreateUserSchemaType,
} from "@/app/(admin)/partner-profile/user-mgt/schema";
import { FormCombobox } from "@/components/forms/combobox/form-combobox";
import { FormInput } from "@/components/forms/input";
import { FormPasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { getRoleText } from "@/features/role";
import { useToast } from "@/hooks/use-toast";
import { makeErrorSequence } from "@/lib/error";
import { routes } from "@/lib/route";

interface CreateUserProps {
  ns: string;
  roles: string[];
}

export function CreateUser({ ns, roles }: CreateUserProps) {
  const toaster = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const roleOptions = useMemo(
    () =>
      roles.map((role) => ({
        label: getRoleText(role),
        value: role,
      })),
    [roles],
  );

  const form = useForm<CreateUserSchemaType>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      nickname: "",
      roles: [],
      password: "",
      email: "",
    },
  });

  const { handleSubmit, setError } = form;

  const setErrors = makeErrorSequence(setError);

  const onSubmit = handleSubmit(async (data) => {
    setIsLoading(true);
    const response = await createUserWithBaseInfo({
      ...data,
      ns,
    });
    if (response.success) {
      toaster.success("用户创建成功");
      router.push(routes.apps.partnerProfile.user.view.path);
    } else if (response.errors) {
      console.error("on", response.errors);
      setErrors(response.errors);
    } else {
      toaster.error(response.message || "部门创建失败");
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
              <FormPasswordInput
                label="密码"
                control={form.control}
                id="password"
                name="password"
                placeholder="请输入密码"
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
                allowClear
                name="roles"
                options={roleOptions}
                placeholder="角色"
                label="角色"
                searchAble
                placeholderClassName="text-sm"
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

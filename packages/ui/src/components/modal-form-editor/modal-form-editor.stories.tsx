import type { Meta, StoryObj } from "@storybook/react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { userEvent, within, expect, waitFor } from "@storybook/test";

import { Button } from "../button";
import { FormInput } from "../forms";
import {
  ModalFormEditor,
  ModalFormEditorTrigger,
  ModalFormEditorForm,
} from "./modal-form-editor";

const schema = z.object({
  name: z.string().min(1, "请输入姓名"),
  email: z.string().min(1, "请输入邮箱").email("请输入有效的邮箱地址"),
});

type FormData = z.infer<typeof schema>;

const meta: Meta<typeof ModalFormEditor<FormData>> = {
  title: "Components/ModalFormEditor",
  component: ModalFormEditor<FormData>,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component:
          "模态表单编辑器组件，可配合 react-hook-form 实现表单验证和提交。",
      },
    },
  },
  argTypes: {
    title: { control: "text", defaultValue: "编辑表单" },
    onSubmit: { control: "object" },
    form: { control: "object" },
    className: { control: "text" },
    children: { control: "object" },
  },
  tags: ["autodocs"],
  render: (args) => {
    const form = useForm<FormData>({
      defaultValues: {
        name: "",
        email: "",
      },
      resolver: zodResolver(schema),
    });
    return <ModalFormEditor {...args} form={form} />;
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => {
    const form = useForm<FormData>({
      defaultValues: {
        name: "",
        email: "",
      },
      resolver: zodResolver(schema),
    });
    return (
      <ModalFormEditor
        title="编辑表单"
        onSubmit={async (data) => {}}
        form={form}
      >
        <ModalFormEditorTrigger>
          <Button>打开表单</Button>
        </ModalFormEditorTrigger>
        <ModalFormEditorForm>
          <div className="ui-space-y-4">
            <FormInput
              className="ui-w-full !ui-border-0 focus:!ui-outline-0"
              control={form.control}
              name="name"
              placeholder="请输入姓名"
            />
            <FormInput
              className="ui-w-full !ui-border-0 ufocus:!ui-outline-0"
              control={form.control}
              name="email"
              placeholder="请输入邮箱"
            />
          </div>
        </ModalFormEditorForm>
      </ModalFormEditor>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("默认情况下模态框应该是关闭的", async () => {
      // 检查模态框是否存在但未打开
      const dialog = canvas.queryByRole("dialog");
      expect(dialog).not.toBeVisible();
    });

    await step("点击按钮打开模态框", async () => {
      // 点击打开按钮
      const openButton = canvas.getByText("打开表单");
      await userEvent.click(openButton);

      // 等待模态框打开
      await waitFor(() => {
        const dialog = canvas.getByRole("dialog");
        expect(dialog).toBeVisible();

        // 验证标题是否正确
        const modalHeader = within(dialog).getByText("编辑表单");
        expect(modalHeader).toBeVisible();

        // 验证表单字段是否存在
        const nameInput = within(dialog).getByPlaceholderText("请输入姓名");
        expect(nameInput).toBeVisible();

        const emailInput = within(dialog).getByPlaceholderText("请输入邮箱");
        expect(emailInput).toBeVisible();
      });
    });

    await step("填写表单并验证", async () => {
      const dialog = canvas.getByRole("dialog");

      // 填写姓名字段
      const nameInput = within(dialog).getByPlaceholderText("请输入姓名");
      await userEvent.type(nameInput, "测试用户");
      expect(nameInput).toHaveValue("测试用户");

      // 填写无效的邮箱地址
      const emailInput = within(dialog).getByPlaceholderText("请输入邮箱");
      await userEvent.type(emailInput, "invalid-email");

      // 提交表单
      const submitButton = within(dialog).getByText("确定");
      await userEvent.click(submitButton);

      // 验证错误信息是否显示
      await waitFor(() => {
        const errorMessage = canvas.getByText("请输入有效的邮箱地址");
        expect(errorMessage).toBeVisible();
      });

      // 修正邮箱地址
      await userEvent.clear(emailInput);
      await userEvent.type(emailInput, "test@example.com");
      expect(emailInput).toHaveValue("test@example.com");
    });

    await step("点击取消按钮关闭模态框", async () => {
      const dialog = canvas.getByRole("dialog");

      // 点击取消按钮
      const cancelButton = within(dialog).getByText("取消");
      await userEvent.click(cancelButton);

      // 验证模态框是否已关闭
      await waitFor(() => {
        const dialog = canvas.queryByRole("dialog");
        expect(dialog).not.toBeVisible();
      });
    });
  },
};

export const CustomTrigger: Story = {
  render: () => {
    const form = useForm<FormData>({
      defaultValues: {
        name: "",
        email: "",
      },
      resolver: zodResolver(schema),
    });
    return (
      <ModalFormEditor
        title="编辑表单"
        onSubmit={async (data) => {}}
        form={form}
      >
        <ModalFormEditorTrigger>
          <Button variant="outline" size="sm">
            自定义触发器
          </Button>
        </ModalFormEditorTrigger>
        <ModalFormEditorForm>
          <div className="ui-space-y-4">
            <FormInput
              className="ui-w-full !ui-border-0 focus:!ui-outline-0"
              control={form.control}
              name="name"
              placeholder="请输入姓名"
            />
            <FormInput
              className="ui-w-full !ui-border-0 focus:!ui-outline-0"
              control={form.control}
              name="email"
              placeholder="请输入邮箱"
            />
          </div>
        </ModalFormEditorForm>
      </ModalFormEditor>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("默认情况下模态框应该是关闭的", async () => {
      // 检查模态框是否存在但未打开
      const dialog = canvas.queryByRole("dialog");
      expect(dialog).not.toBeVisible();
    });

    await step("点击自定义触发器打开模态框", async () => {
      // 点击自定义触发器按钮
      const openButton = canvas.getByText("自定义触发器");
      await userEvent.click(openButton);

      // 等待模态框打开
      await waitFor(() => {
        const dialog = canvas.getByRole("dialog");
        expect(dialog).toBeVisible();
      });
    });

    await step("填写表单并提交", async () => {
      const dialog = canvas.getByRole("dialog");

      // 填写姓名字段
      const nameInput = within(dialog).getByPlaceholderText("请输入姓名");
      await userEvent.type(nameInput, "测试用户");

      // 填写邮箱字段
      const emailInput = within(dialog).getByPlaceholderText("请输入邮箱");
      await userEvent.type(emailInput, "test@example.com");

      // 提交表单
      const submitButton = within(dialog).getByText("确定");
      await userEvent.click(submitButton);

      // 验证模态框是否已关闭（表单提交成功后应该关闭）
      await waitFor(() => {
        const dialog = canvas.queryByRole("dialog");
        expect(dialog).not.toBeVisible();
      });
    });
  },
};

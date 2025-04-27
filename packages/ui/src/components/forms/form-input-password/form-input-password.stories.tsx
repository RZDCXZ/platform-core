import { Meta, StoryObj } from "@storybook/react";
import { FieldValues, useForm } from "react-hook-form";
import { FormInputPassword } from "./form-input-password";
const meta: Meta<typeof FormInputPassword> = {
  title: "Forms/FormInputPassword",
  component: FormInputPassword,
  parameters: {
    docs: {
      description: {
        component: "FormInputPassword 组件用于密码输入字段。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    startIcon: {
      description: "前置图标",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
    endIcon: {
      description: "后置图标",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
    placeholder: {
      control: "text",
      description: "占位符文本",
      type: "string",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "输入框尺寸",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    control: {
      control: false,
      description: "React Hook Form 的 control 对象",
    },
    name: {
      control: false,
      description: "表单字段的名称",
    },
  },
};

export default meta;

type Story = StoryObj<typeof FormInputPassword>;

export const Default: Story = {
  args: {
    placeholder: "请输入密码",
    name: "passwordField",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return (
      <FormInputPassword {...args} control={control} className="ui-w-full" />
    );
  },
};

export const Sizes: Story = {
  args: {
    placeholder: "请输入密码",
    name: "size",
    size: "md",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return (
      <div>
        <FormInputPassword
          {...args}
          control={control}
          className="ui-w-full"
          size="lg"
        />
        <FormInputPassword
          {...args}
          control={control}
          className="ui-w-full"
          size="md"
        />
        <FormInputPassword
          {...args}
          control={control}
          className="ui-w-full"
          size="sm"
        />
        <FormInputPassword
          {...args}
          control={control}
          className="ui-w-full"
          size="xs"
        />
      </div>
    );
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "请输入密码",
    disabled: true,
    name: "disabled",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return (
      <FormInputPassword {...args} control={control} className="ui-w-full" />
    );
  },
};

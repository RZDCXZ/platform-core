import { Meta, StoryObj } from "@storybook/react";
import { useForm } from "react-hook-form";
import { FormTextarea } from "./form-textarea";

const meta: Meta<typeof FormTextarea> = {
  title: "Forms/FormTextarea",
  component: FormTextarea,
  parameters: {
    docs: {
      description: {
        component: "FormTextarea 组件用于多行文本输入。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    color: {
      control: "select",
      options: [
        "neutral",
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "ghost",
      ],
      description: "按钮颜色",
      table: {
        type: {
          summary:
            "neutral | primary | secondary | accent | info | success | warning | error | ghost",
        },
      },
    },
    size: {
      control: "select",
      options: ["lg", "md", "sm", "xs"],
      description: "按钮尺寸",
      table: {
        type: { summary: "lg | md | sm | xs" },
      },
    },
    disabled: {
      control: "boolean",
      description: "禁用状态",
      table: {
        type: { summary: "boolean" },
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
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    wrapperClassName: {
      table: {
        disable: true,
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

type Story = StoryObj<typeof FormTextarea>;

export const Default: Story = {
  args: {},
  render: (args) => {
    const { control } = useForm<{ text: string }>({
      defaultValues: {
        text: "",
      },
    });
    return (
      <FormTextarea
        {...args}
        control={control}
        name="text"
        placeholder="请输入内容"
        className="ui-w-full"
      />
    );
  },
};

export const Disabled: Story = {
  args: {},
  render: (args) => {
    const { control } = useForm<{ text: string }>({
      defaultValues: {
        text: "This is disabled",
      },
    });
    return (
      <FormTextarea
        {...args}
        control={control}
        name="text"
        placeholder="Enter text here"
        disabled
        className="ui-w-full"
      />
    );
  },
};

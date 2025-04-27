import { Meta, StoryObj } from "@storybook/react";
import { FieldValues, useForm } from "react-hook-form";
import { FormNumberInput, FormNumberInputProps } from "./form-number-input";

const meta: Meta<FormNumberInputProps> = {
  title: "Forms/FormNumberInput",
  component: FormNumberInput,
  parameters: {
    docs: {
      description: {
        component:
          "FormNumberInput 组件用于表单数字输入字段，支持步进控制和精度控制。",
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
    placeholder: {
      control: "text",
      description: "输入框占位符",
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
    wrapperClassName: {
      table: {
        disable: true,
      },
    },
    className: {
      control: "text",
      description: "自定义类名",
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
    min: {
      control: "number",
      description: "最小值",
    },
    max: {
      control: "number",
      description: "最大值",
    },
    step: {
      control: "number",
      description: "步进值",
    },
    precision: {
      control: "number",
      description: "精度（小数位数）",
    },
    hideControls: {
      control: "boolean",
      description: "是否隐藏上下箭头控制",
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

type Story = StoryObj<FormNumberInputProps>;

export const Default: Story = {
  args: {
    placeholder: "请输入数字",
    name: "exampleField",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return (
      <FormNumberInput {...args} control={control} className="ui-w-full" />
    );
  },
};

export const HideControls: Story = {
  args: {
    placeholder: "请输入数字",
    hideControls: true,
    name: "hideControls",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return (
      <FormNumberInput {...args} control={control} className="ui-w-full" />
    );
  },
};

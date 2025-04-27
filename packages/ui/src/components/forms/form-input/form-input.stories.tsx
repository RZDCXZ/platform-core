import { Meta, StoryObj } from "@storybook/react";
import { FieldValues, useForm } from "react-hook-form";
import { FormInput, FormInputProps } from "./form-input";
import { Plus, Settings2, ChevronLeft, Eye } from "../../icons";

const meta: Meta<FormInputProps> = {
  title: "Forms/FormInput",
  component: FormInput,
  parameters: {
    docs: {
      description: {
        component: "FormInput 组件用于表单输入字段。",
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

type Story = StoryObj<FormInputProps>;

export const Default: Story = {
  args: {
    placeholder: "请输入内容",
    name: "exampleField",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return <FormInput {...args} control={control} className="ui-w-full" />;
  },
};

export const WithStartIcon: Story = {
  args: {
    placeholder: "请输入内容",
    startIcon: <ChevronLeft />,
    name: "chevronLeft",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return <FormInput {...args} control={control} className="ui-w-full" />;
  },
};

export const WithEndIcon: Story = {
  args: {
    placeholder: "请输入内容",
    endIcon: <Eye />,
    name: "eye",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return <FormInput {...args} control={control} className="ui-w-full" />;
  },
};

export const WithBothIcons: Story = {
  args: {
    placeholder: "请输入内容",
    startIcon: <Settings2 />,
    endIcon: <Plus />,
    name: "both",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return <FormInput {...args} control={control} className="ui-w-full" />;
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "请输入内容",
    disabled: true,
    name: "disabled",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return <FormInput {...args} control={control} className="ui-w-full" />;
  },
};

export const NumberInput: Story = {
  args: {
    placeholder: "请输入内容",
    type: "number",
    min: 0,
    name: "number",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return (
      <FormInput
        {...args}
        control={control}
        className="ui-w-full"
        showClear={false}
      />
    );
  },
};

import { Meta, StoryObj } from "@storybook/react";
import { FormToggle, FormToggleProps } from "./form-toggle";
import { FieldValues, useForm } from "react-hook-form";

const meta: Meta<FormToggleProps> = {
  title: "Forms/FormToggle",
  component: FormToggle,
  parameters: {
    docs: {
      description: {
        component: "FormToggle 组件用于在表单中创建可控制的切换开关。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      table: {
        type: {
          summary: "xs | sm | md | lg",
        },
      },
      description: "大小",
    },
    disabled: {
      control: "boolean",
      description: "是否禁用切换开关",
    },
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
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

type Story = StoryObj<FormToggleProps>;

export const Default: Story = {
  args: {},
  render: (args) => {
    const { control } = useForm<FieldValues>({});
    return <FormToggle {...args} control={control} name="formToggle" />;
  },
};

export const Size: Story = {
  args: {
    size: "md",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        formToggle1: false,
        formToggle2: true,
        formToggle3: true,
        formToggle4: true,
      },
    });
    return (
      <>
        <FormToggle {...args} control={control} size="xs" name="formToggle1" />
        <FormToggle {...args} control={control} size="sm" name="formToggle2" />
        <FormToggle {...args} control={control} size="md" name="formToggle3" />
        <FormToggle {...args} control={control} size="lg" name="formToggle4" />
      </>
    );
  },
};

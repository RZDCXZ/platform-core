import { Meta, StoryObj } from "@storybook/react";
import { FieldValues, useForm } from "react-hook-form";
import { FormRadio } from "./form-radio";

const meta: Meta<typeof FormRadio> = {
  title: "Forms/FormRadio",
  component: FormRadio,
  parameters: {
    docs: {
      description: {
        component: "FormRadio 组件用于单选按钮。",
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
    control: {
      control: false,
      description: "React Hook Form 的 control 对象",
    },
    name: {
      control: false,
      description: "表单字段的名称",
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
    disabled: {
      control: "boolean",
      description: "禁用状态",
      table: {
        type: { summary: "boolean" },
      },
    },
    color: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "ghost",
      ],
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | ghost",
        },
      },
      description: "颜色",
    },
  },
};

export default meta;

type Story = StoryObj<typeof FormRadio>;

export const Default: Story = {
  args: {
    name: "formRadio", // 设置相同的 name 属性
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        formRadio: "", // 设置默认选中的选项
      },
    });

    return (
      <>
        <FormRadio {...args} control={control} value="option" />
        <FormRadio {...args} control={control} value="option1" />
      </>
    );
  },
};
export const Disabled: Story = {
  args: {
    disabled: true,
    name: "disabled",
    value: "disabledOption",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        disabled: "disabledOption", // 设置默认选中的选项
      },
    });

    return <FormRadio {...args} control={control} />;
  },
};

export const Size: Story = {
  args: {
    name: "sizeOption",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        sizeOption: "formRadio1", // 设置默认选中的选项
      },
    });

    return (
      <>
        <FormRadio {...args} control={control} size="xs" value="formRadio1" />
        <FormRadio {...args} control={control} size="sm" value="formRadio2" />
        <FormRadio {...args} control={control} size="md" value="formRadio3" />
        <FormRadio {...args} control={control} size="lg" value="formRadio4" />
      </>
    );
  },
};

export const Color: Story = {
  args: {
    name: "colorOption",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        colorOption: "primary", // 设置默认选中的选项
      },
    });

    return (
      <>
        <FormRadio
          {...args}
          control={control}
          color="primary"
          value="primary"
        />
        <FormRadio
          {...args}
          control={control}
          color="secondary"
          value="secondary"
        />
        <FormRadio {...args} control={control} color="accent" value="accent" />
        <FormRadio {...args} control={control} color="info" value="info" />
        <FormRadio
          {...args}
          control={control}
          color="success"
          value="success"
        />
        <FormRadio
          {...args}
          control={control}
          color="warning"
          value="warning"
        />
        <FormRadio {...args} control={control} color="error" value="error" />
        <FormRadio {...args} control={control} color="ghost" value="ghost" />
      </>
    );
  },
};

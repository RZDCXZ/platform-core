import { Meta, StoryObj } from "@storybook/react";
import { FieldValues, useForm } from "react-hook-form";
import { FormColorPicker, FormColorPickerProps } from "./form-color-picker";

const meta: Meta<FormColorPickerProps> = {
  title: "Forms/FormColorPicker",
  component: FormColorPicker,
  parameters: {
    docs: {
      description: {
        component: "FormColorPicker 组件用于表单颜色选择字段。",
      },
      story: {
        height: "400px",
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div className="ui-p-2">
        <Story />
      </div>
    ),
  ],
  tags: ["autodocs"],
  argTypes: {
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    showText: {
      control: "boolean",
      description: "是否显示颜色值文本",
      table: {
        type: { summary: "boolean" },
      },
    },
    showAlpha: {
      control: "boolean",
      description: "是否显示透明度选择",
      table: {
        type: { summary: "boolean" },
      },
    },
    placeholder: {
      control: "text",
      description: "占位符文本",
      table: {
        type: { summary: "string" },
      },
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
      description: "选择器尺寸",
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

type Story = StoryObj<FormColorPickerProps>;

export const Default: Story = {
  args: {
    placeholder: "请选择颜色",
    showText: true,
    name: "color",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        color: "#ff0000",
      },
    });
    return <FormColorPicker {...args} control={control} className="ui-w-96" />;
  },
};

export const WithAlpha: Story = {
  args: {
    placeholder: "请选择颜色",
    showText: true,
    showAlpha: true,
    allowClear: true,
    defaultFormat: "rgb",
    name: "colorWithAlpha",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        colorWithAlpha: "rgba(255, 0, 0, 0.5)",
      },
    });
    return <FormColorPicker {...args} control={control} className="ui-w-96" />;
  },
};

export const Disabled: Story = {
  args: {
    placeholder: "请选择颜色",
    showText: true,
    disabled: true,
    name: "disabledColor",
  },
  render: (args) => {
    const { control } = useForm<FieldValues>({
      defaultValues: {
        disabledColor: "",
      },
    });
    return <FormColorPicker {...args} control={control} className="ui-w-96" />;
  },
};

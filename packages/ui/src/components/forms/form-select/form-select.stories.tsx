import { Meta, StoryObj } from "@storybook/react";
import { useForm } from "react-hook-form";
import { FormSelect } from "./form-select";

const meta: Meta<typeof FormSelect> = {
  title: "Forms/FormSelect",
  component: FormSelect,
  parameters: {
    docs: {
      description: {
        component: "FormSelect 组件用于从选项列表中选取一个值。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    isMulti: {
      control: "boolean",
      description: "是否多选",
      table: {
        type: { summary: "boolean" },
      },
    },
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
    control: {
      control: false,
      description: "React Hook Form 的 control 对象",
    },
    name: {
      control: false,
      description: "表单字段的名称",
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
    onlyNumbers: {
      control: "boolean",
      description: "自定义输入时是否只允许数字",
      table: {
        type: { summary: "boolean" },
      },
    },
    canCreate: {
      control: "boolean",
      description: "是否支持自定义输入",
      table: {
        type: { summary: "boolean" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof FormSelect>;

export const Default: Story = {
  args: {},
  render: (args) => {
    const { control } = useForm<{ option: string }>({
      defaultValues: {
        option: "option1",
      },
    });

    return (
      <FormSelect
        {...args}
        className="ui-w-64"
        control={control}
        name="option"
        placeholder="Select an option"
        options={[
          { value: "option1", label: "Option 1" },
          { value: "option2", label: "Option 2" },
          { value: "option3", label: "Option 3" },
        ]}
      />
    );
  },
};

export const MultiSelect: Story = {
  args: {},
  render: (args) => {
    const { control } = useForm<{ options: string[] }>({
      defaultValues: {
        options: [],
      },
    });
    return (
      <FormSelect
        {...args}
        control={control}
        name="options"
        placeholder="Select options"
        options={[
          { value: "option1", label: "Option 1" },
          { value: "option2", label: "Option 2" },
          { value: "option3", label: "Option 3" },
        ]}
        isMulti
      />
    );
  },
};

export const CanCreate: Story = {
  args: {
    canCreate: true,
  },
  render: (args) => {
    const { control } = useForm<{ option: string }>({
      defaultValues: {
        option: "option1",
      },
    });

    return (
      <FormSelect
        {...args}
        className="ui-w-64"
        control={control}
        name="option"
        placeholder="Select an option"
        options={[
          { value: "option1", label: "Option 1" },
          { value: "option2", label: "Option 2" },
          { value: "option3", label: "Option 3" },
        ]}
      />
    );
  },
};

export const OnlyNumbers: Story = {
  args: {
    onlyNumbers: true,
    canCreate: true,
  },
  render: (args) => {
    const { control } = useForm<{ option: string }>({
      defaultValues: {
        option: "option1",
      },
    });

    return (
      <FormSelect
        {...args}
        className="ui-w-64"
        control={control}
        name="option"
        placeholder="Select an option"
        options={[
          { value: "option1", label: "Option 1" },
          { value: "option2", label: "Option 2" },
          { value: "option3", label: "Option 3" },
        ]}
      />
    );
  },
};

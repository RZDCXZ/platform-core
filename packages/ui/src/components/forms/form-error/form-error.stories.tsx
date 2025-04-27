import { Meta, StoryObj } from "@storybook/react";
import { FormErrorProps, FormError } from "./form-error";
import { FieldValues, useForm } from "react-hook-form";
import { Input } from "src/components/input";

const meta: Meta<FormErrorProps> = {
  title: "Forms/FormError",
  component: FormError,
  parameters: {
    docs: {
      description: {
        component: "FormError 组件用于显示表单字段的错误信息。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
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
      description: "自定义类名，用于添加额外的样式",
    },
  },
};

export default meta;

type Story = StoryObj<FormErrorProps>;

export const Default: Story = {
  args: {
    name: "testField",
  },
  render: (args) => {
    const { control, register, formState } = useForm<FieldValues>({
      defaultValues: { testField: "" },
      mode: "onChange", // 确保在输入时验证
    });

    return (
      <div className="ui-w-56">
        <p>
          <span className="ui-text-error ui-align-middle">*</span>Input :
        </p>
        <Input
          placeholder="请输入内容"
          {...register("testField", {
            required: "This field is required",
            minLength: { value: 5, message: "Minimum length is 5" },
          })}
          name="testField"
        />

        <FormError {...args} control={control} />
      </div>
    );
  },
};

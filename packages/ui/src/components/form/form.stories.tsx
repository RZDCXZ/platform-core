import { Meta, StoryObj } from "@storybook/react";
import Form from "./form";
import FormLabel from "./form-label";
import { Input } from "../input/index";
import { Radio } from "../radio";
import { Select } from "../select";
import { Textarea } from "../textarea";
import { Toggle } from "../toggle";
import { Rating, RatingItem } from "../rating";
import { FormError } from "src/components/forms";
import { FieldValues, useForm } from "react-hook-form";
import { expect, userEvent, within } from "@storybook/test";

const meta: Meta<typeof Form> = {
  title: "Components/Form",
  component: Form,
  subcomponents: {
    FormLabel: FormLabel as any,
  },
  parameters: {
    docs: {
      description: {
        component: "Form 组件用于创建表单。",
      },
    },
  },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof Form>;

export const Default: Story = {
  args: {
    dataTheme: "light",
  },
  render: (args) => (
    <Form {...args} className="ui-w-80">
      <FormLabel title="Name :" htmlFor="name">
        <Input id="name" type="text" placeholder="Enter your name" />
      </FormLabel>
      <FormLabel title="Email :" htmlFor="email">
        <Input id="email" type="email" placeholder="Enter your email" />
      </FormLabel>
      <FormLabel title="Password :" htmlFor="password">
        <Input
          id="password"
          type="password"
          placeholder="Enter your password"
        />
      </FormLabel>
    </Form>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证基础表单元素", async () => {
      const canvas = within(canvasElement);
      const form = canvas.getByRole("form");
      await expect(form).toBeInTheDocument();

      // 验证输入框存在
      const nameInput = canvas.getByPlaceholderText("Enter your name");
      const emailInput = canvas.getByPlaceholderText("Enter your email");
      const passwordInput = canvas.getByPlaceholderText("Enter your password");
      expect(nameInput).toBeInTheDocument();
      expect(emailInput).toBeInTheDocument();
      expect(passwordInput).toBeInTheDocument();
    });
  },
};

export const ThemedForm: Story = {
  args: {
    dataTheme: "dark",
  },
  render: (args) => (
    <Form {...args} className="ui-w-80">
      <FormLabel title="Name" htmlFor="name">
        <Input id="name" type="text" placeholder="Enter your name" />
      </FormLabel>
      <FormLabel title="Email" htmlFor="email">
        <Input id="email" type="email" placeholder="Enter your email" />
      </FormLabel>
      <FormLabel title="Password" htmlFor="password">
        <Input
          id="password"
          type="password"
          placeholder="Enter your password"
        />
      </FormLabel>
    </Form>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证暗色主题", async () => {
      const canvas = within(canvasElement);
      const form = canvas.getByRole("form");
      const computedStyle = window.getComputedStyle(form);

      // 验证背景颜色变化
      expect(computedStyle.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    });
  },
};

export const Components: Story = {
  args: {},
  render: (args) => {
    const { control, register, formState } = useForm<FieldValues>({
      defaultValues: { testField: "" },
      mode: "onChange", // 确保在输入时验证
    });

    const selectOptions = [
      { value: "", label: "Select an option", isDisabled: true },
      { value: "homer", label: "Homer" },
      { value: "marge", label: "Marge" },
      { value: "bart", label: "Bart" },
      { value: "lisa", label: "Lisa" },
      { value: "maggie", label: "Maggie" },
    ];

    return (
      <Form {...args} className="ui-w-96">
        Input:
        <Input id="name" type="text" placeholder="Enter your name" />
        <div>
          <p>
            <span className="ui-text-error ui-align-middle">*</span>Password :
          </p>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            {...register("testField", {
              required: "This field is required",
              minLength: { value: 5, message: "Minimum length is 5" },
            })}
          />
          <FormError
            {...args}
            control={control}
            name="testField"
            className="ui-block"
          />
        </div>
        Radio :<Radio name="radio1" />
        Select :
        <Select className="ui-w-56" options={selectOptions} value="" />
        Textarea :<Textarea placeholder="请输入内容" />
        Toggle :<Toggle defaultChecked />
        Rating :
        <Rating className="" onChange={() => {}} value={2}>
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
        </Rating>
      </Form>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证表单验证功能", async () => {
      const canvas = within(canvasElement);

      // 测试空提交
      const nameInput = canvas.getByPlaceholderText("Enter your name");
      const passwordInput = canvas.getByPlaceholderText("Enter your password");

      await userEvent.clear(nameInput);
      // 密码框输入一些值
      await userEvent.type(passwordInput, "12345678");
      await userEvent.clear(passwordInput);

      // 验证必填错误
      const passwordError = await canvas.findByText("This field is required");
      expect(passwordError).toBeInTheDocument();

      // 测试密码长度不足
      await userEvent.type(passwordInput, "123");
      const lengthError = await canvas.findByText("Minimum length is 5");
      expect(lengthError).toBeInTheDocument();

      // 测试有效输入
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, "valid-name");
      await userEvent.clear(passwordInput);
      await userEvent.type(passwordInput, "longenoughpassword");

      const errors = canvas.queryAllByRole("alert");
      expect(errors.length).toBe(0);
    });
  },
};

import { Meta, StoryObj } from "@storybook/react";

import Radio, { RadioProps } from "./radio";
import { expect, within } from "@storybook/test";

const meta: Meta<RadioProps> = {
  title: "Components/Radio",
  component: Radio,
  parameters: {
    docs: {
      description: {
        component: "单选按钮允许用户从一组选项中选择一个选项。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    disabled: {
      control: "boolean",
      description: "是否禁用",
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

type Story = StoryObj<RadioProps & { className: string }>;

export const Default: Story = {
  args: {},
  render: (args: RadioProps & { className: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
      <Radio {...args} name="radio1" defaultChecked />
      <Radio {...args} name="radio1" />
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认单选按钮属性", async () => {
      const canvas = within(canvasElement);
      const radioButtons = canvas.getAllByRole("radio") as HTMLInputElement[];

      // 验证默认选中的单选按钮
      await expect(radioButtons[0].checked).toBe(true);
      await expect(radioButtons[1].checked).toBe(false);
    });
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  render: (args: RadioProps & { className: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
      <Radio {...args} name="radio2" defaultChecked />
      <Radio {...args} name="radio2" />
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证禁用的单选按钮属性", async () => {
      const canvas = within(canvasElement);
      const radioButtons = canvas.getAllByRole("radio") as HTMLInputElement[];

      // 验证所有单选按钮都是禁用的
      await expect(radioButtons[0].disabled).toBe(true);
      await expect(radioButtons[1].disabled).toBe(true);
    });
  },
};

export const Colors: Story = {
  args: {
    color: "primary",
  },
  render: (args: RadioProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
      Under control:
      <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
        <Radio {...args} name="radio3" defaultChecked />
        <Radio {...args} name="radio3" />
      </div>
      Colors:
      <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
        <div className="ui-flex ui-gap-2">
          primary:
          <Radio {...args} name="radio4" defaultChecked color="primary" />
        </div>

        <div className="ui-flex ui-gap-2">
          secondary:
          <Radio {...args} name="radio5" defaultChecked color="secondary" />
        </div>

        <div className="ui-flex ui-gap-2">
          accent:
          <Radio {...args} name="radio6" defaultChecked color="accent" />
        </div>

        <div className="ui-flex ui-gap-2">
          info:
          <Radio {...args} name="radio7" defaultChecked color="info" />
        </div>

        <div className="ui-flex ui-gap-2">
          success:
          <Radio {...args} name="radio8" defaultChecked color="success" />
        </div>

        <div className="ui-flex ui-gap-2">
          warning:
          <Radio {...args} name="radio9" defaultChecked color="warning" />
        </div>

        <div className="ui-flex ui-gap-2">
          error:
          <Radio {...args} name="radio10" defaultChecked color="error" />
        </div>
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证所有颜色变体的单选按钮", async () => {
      const canvas = within(canvasElement);
      const radioButtons = canvas.getAllByRole("radio") as HTMLInputElement[];

      // 验证控制器单选按钮
      await expect(radioButtons[0].checked).toBe(true);
      await expect(radioButtons[1].checked).toBe(false);

      // 验证各种颜色的单选按钮
      const colorVariants = [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
      ];

      for (let i = 0; i < colorVariants.length; i++) {
        const color = colorVariants[i];
        const radioButton = radioButtons[i + 2] as HTMLInputElement;

        await expect(radioButton).toHaveClass(`ui-radio-${color}`);
        await expect(radioButton.checked).toBe(true);
      }
    });
  },
};

export const Sizes: Story = {
  args: {
    size: "lg",
    color: "primary",
  },
  render: (args: RadioProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
      Under control:
      <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
        <Radio {...args} name="radio11" defaultChecked />
        <Radio {...args} name="radio11" />
      </div>
      Sizes:
      <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
        <div className="ui-flex ui-gap-2 ui-items-center">
          xs:
          <Radio {...args} name="radio12" defaultChecked size="xs" />
          <Radio {...args} name="radio12" size="xs" />
        </div>

        <div className="ui-flex ui-gap-2 ui-items-center">
          sm:
          <Radio {...args} name="radio13" defaultChecked size="sm" />
          <Radio {...args} name="radio13" size="sm" />
        </div>

        <div className="ui-flex ui-gap-2 ui-items-center">
          md:
          <Radio {...args} name="radio14" defaultChecked size="md" />
          <Radio {...args} name="radio14" size="md" />
        </div>

        <div className="ui-flex ui-gap-2 ui-items-center">
          lg:
          <Radio {...args} name="radio15" defaultChecked size="lg" />
          <Radio {...args} name="radio15" size="lg" />
        </div>
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证所有尺寸变体的单选按钮", async () => {
      const canvas = within(canvasElement);
      const radioButtons = canvas.getAllByRole("radio") as HTMLInputElement[];

      // 验证控制器单选按钮
      await expect(radioButtons[0].checked).toBe(true);
      await expect(radioButtons[1].checked).toBe(false);

      // 验证各种尺寸的单选按钮
      const sizeVariants = ["xs", "sm", "md", "lg"];

      for (let i = 0; i < sizeVariants.length; i++) {
        const size = sizeVariants[i];
        const radioButtonChecked = radioButtons[i * 2 + 2] as HTMLInputElement;
        const radioButtonUnchecked = radioButtons[
          i * 2 + 3
        ] as HTMLInputElement;

        await expect(radioButtonChecked).toHaveClass(`ui-radio-${size}`);
        await expect(radioButtonChecked.checked).toBe(true);
        await expect(radioButtonUnchecked).toHaveClass(`ui-radio-${size}`);
        await expect(radioButtonUnchecked.checked).toBe(false);
      }
    });
  },
};

export const WithFormControl: Story = {
  args: {
    size: "lg",
  },

  render: (args: RadioProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
      <div className="ui-form-control">
        <label className="ui-label ui-cursor-pointer">
          <span className="ui-label-text ui-mr-24">Red pill: </span>
          <Radio {...args} color="error" name="radio16" defaultChecked />
        </label>
      </div>
      <div className="ui-form-control">
        <label className="ui-label ui-cursor-pointer">
          <span className="ui-label-text ui-mr-24">Blue pill: </span>
          <Radio {...args} color="primary" name="radio16" />
        </label>
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证表单控件中的单选按钮", async () => {
      const canvas = within(canvasElement);
      const radioButtons = canvas.getAllByRole("radio") as HTMLInputElement[];

      // 验证两个单选按钮都是默认选中的（这里假设默认选中第一个）
      await expect(radioButtons[0].checked).toBe(true);
      await expect(radioButtons[1].checked).toBe(false);

      // 验证颜色类
      await expect(radioButtons[0]).toHaveClass("ui-radio-error");
      await expect(radioButtons[1]).toHaveClass("ui-radio-primary");
    });
  },
};

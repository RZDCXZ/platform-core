import { Meta, StoryObj } from "@storybook/react";
import FileInput, { FileInputProps } from "./file-input";
import Form from "../form/form";
import Label from "../form/form-label";
import { expect, userEvent, within } from "@storybook/test";

const meta: Meta<FileInputProps> = {
  title: "Components/FileInput",
  component: FileInput,
  parameters: {
    docs: {
      description: {
        component: "文件上传输入框组件，用于选择文件。",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="ui-w-full ui-max-w-xs ui-bg-base-200 ui-rounded-box ui-p-4">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "输入框尺寸",
    },
    color: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "ghost",
        "info",
        "success",
        "warning",
        "error",
      ],
      description: "输入框颜色",
    },
    bordered: {
      control: "boolean",
      description: "是否显示边框",
    },
    disabled: {
      control: "boolean",
      description: "是否禁用",
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
  },
};

export default meta;

type Story = StoryObj<FileInputProps>;

// 基础用法
export const Default: Story = {
  args: {
    className: "ui-w-full",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证基础渲染", async () => {
      const canvas = within(canvasElement);
      const fileInput = canvas.getByTestId("file-input");
      await expect(fileInput).toBeInTheDocument();
      await expect(fileInput).toHaveClass("ui-file-input");
    });

    await step("验证文件上传功能", async () => {
      const canvas = within(canvasElement);
      const fileInput = canvas.getByTestId("file-input");

      // 创建一个模拟文件
      const file = new File(["测试文件内容"], "test.txt", {
        type: "text/plain",
      });

      // 模拟文件上传
      await userEvent.upload(fileInput, file);

      // 验证文件是否已上传
      const inputElement = fileInput as HTMLInputElement;
      await expect(inputElement.files?.length).toBe(1);
      await expect(inputElement.files?.[0].name).toBe("test.txt");
    });
  },
};

// 带边框
export const Bordered: Story = {
  args: {
    className: "ui-w-full",
    bordered: true,
  },
  play: async ({ canvasElement, step }) => {
    await step("验证带边框样式", async () => {
      const canvas = within(canvasElement);
      const fileInput = canvas.getByTestId("file-input");
      await expect(fileInput).toBeInTheDocument();
      await expect(fileInput).toHaveClass("ui-file-input-bordered");
    });
  },
};

// 透明背景
export const Ghost: Story = {
  args: {
    className: "ui-w-full",
    color: "ghost",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证透明背景样式", async () => {
      const canvas = within(canvasElement);
      const fileInput = canvas.getByTestId("file-input");
      await expect(fileInput).toBeInTheDocument();
      await expect(fileInput).toHaveClass("ui-file-input-ghost");
    });
  },
};

// 带标签
export const WithLabel: Story = {
  args: {
    className: "ui-w-full",
    bordered: true,
  },
  render: (args) => (
    <Form>
      <Label>
        <span className="ui-label-text">Pick a file</span>
        <span className="ui-label-text-alt">Alt label</span>
      </Label>
      <FileInput {...args} />
      <Label>
        <span className="ui-label-text-alt">Alt label</span>
        <span className="ui-label-text-alt">Alt label</span>
      </Label>
    </Form>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带标签渲染", async () => {
      const canvas = within(canvasElement);
      const fileInput = canvas.getByTestId("file-input");
      const labels = canvas.getAllByText(/label/i);

      await expect(fileInput).toBeInTheDocument();
      await expect(labels.length).toBeGreaterThan(0);
      await expect(canvas.getByText("Pick a file")).toBeInTheDocument();
    });
  },
};

// 不同颜色
export const Colors: Story = {
  args: {
    className: "ui-w-full",
    bordered: true,
    color: "primary",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      {[
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
      ].map((color) => (
        <FileInput key={color} {...args} color={color as any} />
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同颜色渲染", async () => {
      const canvas = within(canvasElement);
      const fileInputs = canvas.getAllByTestId("file-input");

      // 验证所有颜色的输入框都已渲染
      await expect(fileInputs.length).toBe(7);

      // 验证每种颜色的类名
      const colorClasses = [
        "ui-file-input-primary",
        "ui-file-input-secondary",
        "ui-file-input-accent",
        "ui-file-input-info",
        "ui-file-input-success",
        "ui-file-input-warning",
        "ui-file-input-error",
      ];

      for (let i = 0; i < fileInputs.length; i++) {
        await expect(fileInputs[i]).toHaveClass(colorClasses[i]);
      }
    });
  },
};

// 不同尺寸
export const Sizes: Story = {
  args: {
    className: "ui-w-full",
    bordered: true,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      {["xs", "sm", "md", "lg"].map((size) => (
        <FileInput key={size} {...args} size={size as any} />
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同尺寸渲染", async () => {
      const canvas = within(canvasElement);
      const fileInputs = canvas.getAllByTestId("file-input");

      // 验证所有尺寸的输入框都已渲染
      await expect(fileInputs.length).toBe(4);

      // 验证每种尺寸的类名
      const sizeClasses = [
        "ui-file-input-xs",
        "ui-file-input-sm",
        "ui-file-input-md",
        "ui-file-input-lg",
      ];

      for (let i = 0; i < fileInputs.length; i++) {
        await expect(fileInputs[i]).toHaveClass(sizeClasses[i]);
      }
    });
  },
};

// 禁用状态
export const Disabled: Story = {
  args: {
    className: "ui-w-full",
    disabled: true,
    placeholder: "You can't touch this",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证禁用状态", async () => {
      const canvas = within(canvasElement);
      const fileInput = canvas.getByTestId("file-input");

      await expect(fileInput).toBeInTheDocument();
      await expect(fileInput).toBeDisabled();

      // 尝试点击禁用的输入框
      await userEvent.click(fileInput);
      // 由于禁用，不会触发文件选择对话框
    });
  },
};

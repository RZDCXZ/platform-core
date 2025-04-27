import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect } from "@storybook/test";
import Textarea, { TextareaProps } from "./textarea";

const meta: Meta<TextareaProps> = {
  title: "Components/Textarea",
  component: Textarea,
  parameters: {
    docs: {
      description: {
        component: "Textarea 组件用于接收多行文本输入。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    bordered: {
      control: "boolean",
      description: "是否显示边框",
      type: "boolean",
    },
    disabled: {
      control: "boolean",
      description: "是否禁用",
      type: "boolean",
    },
    borderOffset: {
      control: "boolean",
      description: "是否启用边框偏移",
      type: "boolean",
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
      description: "输入框颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | ghost",
        },
      },
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "输入框尺寸",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
  },
};

export default meta;

type Story = StoryObj<TextareaProps>;

export const Default: Story = {
  args: {},
  render: (args) => <Textarea {...args} placeholder="请输入内容" />,
  play: async ({ canvasElement, step }) => {
    await step("基本渲染测试", async () => {
      const textarea = within(canvasElement).getByPlaceholderText("请输入内容");
      await expect(textarea).toBeInTheDocument();
      await expect(textarea).toHaveClass("ui-textarea");
    });

    await step("输入测试", async () => {
      const textarea = within(canvasElement).getByPlaceholderText("请输入内容");
      await userEvent.type(textarea, "测试文本输入");
      await expect(textarea).toHaveValue("测试文本输入");
    });
  },
};

export const WithoutBorder: Story = {
  args: {
    bordered: false,
  },
  render: (args) => <Textarea {...args} placeholder="没有边框的输入框" />,
  parameters: {
    docs: {
      source: {
        code: `<Textarea placeholder="没有边框的输入框" bordered={false} />`,
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("无边框测试", async () => {
      const textarea =
        within(canvasElement).getByPlaceholderText("没有边框的输入框");
      await expect(textarea).toBeInTheDocument();
      await expect(textarea).toHaveClass("ui-textarea");
      await expect(textarea).not.toHaveClass("ui-textarea-bordered");
    });
  },
};

export const Colors: Story = {
  args: {
    color: "primary",
  },
  render: (args) => (
    <>
      <Textarea {...args} placeholder="Primary" />
      <Textarea {...args} color="secondary" placeholder="Secondary" />
      <Textarea {...args} color="accent" placeholder="Accent" />
      <Textarea {...args} color="info" placeholder="Info" />
      <Textarea {...args} color="success" placeholder="Success" />
      <Textarea {...args} color="warning" placeholder="Warning" />
      <Textarea {...args} color="error" placeholder="Error" />
      <Textarea {...args} color="ghost" placeholder="Ghost" />
    </>
  ),
  play: async ({ canvasElement, step }) => {
    await step("颜色类测试", async () => {
      const colorTests = [
        "Primary",
        "Secondary",
        "Accent",
        "Info",
        "Success",
        "Warning",
        "Error",
        "Ghost",
      ];

      for (const color of colorTests) {
        const textarea = within(canvasElement).getByPlaceholderText(color);
        await expect(textarea).toHaveClass(
          `ui-textarea-${color.toLowerCase()}`,
        );
      }
    });
  },
};

export const Sizes: Story = {
  args: {
    size: "lg",
  },
  render: (args) => (
    <>
      <Textarea {...args} placeholder="Large" />
      <Textarea {...args} size="md" placeholder="Medium" />
      <Textarea {...args} size="sm" placeholder="Small" />
      <Textarea {...args} size="xs" placeholder="Tiny" />
    </>
  ),
  play: async ({ canvasElement, step }) => {
    await step("尺寸类测试", async () => {
      const sizeMap = {
        Large: "lg",
        Medium: "md",
        Small: "sm",
        Tiny: "xs",
      };

      for (const [placeholder, size] of Object.entries(sizeMap)) {
        const textarea =
          within(canvasElement).getByPlaceholderText(placeholder);
        await expect(textarea).toHaveClass(`ui-textarea-${size}`);
      }
    });
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  render: (args) => <Textarea {...args} placeholder="请输入内容" />,
  play: async ({ canvasElement, step }) => {
    await step("禁用状态测试", async () => {
      const textarea = within(canvasElement).getByPlaceholderText("请输入内容");
      await expect(textarea).toBeDisabled();

      await userEvent.type(textarea, "测试文本输入");
      await expect(textarea).toHaveValue("");
    });
  },
};

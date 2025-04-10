import type { StoryObj } from "@storybook/react";
import { PhoneMockup } from "./index";
import { expect, within } from "@storybook/test";

const meta = {
  title: "Components/PhoneMockup",
  component: PhoneMockup,
  parameters: {
    docs: {
      description: {
        component: "手机模型组件，用于展示 iPhone 样式的模型。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    dataTheme: {
      control: "text",
      table: {
        type: { summary: "string" },
      },
      description: "主题",
    },
    color: {
      control: "select",
      options: ["primary", "secondary", "info", "success", "warning", "error"],
      table: {
        type: {
          summary: "primary | secondary | info | success | warning | error",
        },
      },
      description: "边框颜色",
    },
    className: {
      control: "text",
      description: "自定义类名",
      table: {
        type: { summary: "string" },
      },
    },
    innerProps: {
      control: false,
      description: "内部显示区域的 props",
    },
    children: {
      control: false,
      description: "内容",
      table: {
        type: { summary: "ReactNode" },
      },
    },
    innerRef: {
      control: false,
      description: "内部显示区域的 ref",
    },
  },
};

export default meta;
type Story = StoryObj<typeof PhoneMockup>;

export const Default: Story = {
  args: {
    children: "Hi.",
  },
  render: (args) => <PhoneMockup {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证基本结构元素", async () => {
      const canvas = within(canvasElement);
      
      // 使用 getByLabelText 查找手机模型元素
      const mockup = canvas.getByLabelText("Phone mockup");
      await expect(mockup).toBeInTheDocument();
      
      // 验证摄像头元素存在
      const camera = mockup.querySelector(".ui-camera");
      await expect(camera).toBeInTheDocument();
      
      // 验证显示区域存在
      const display = mockup.querySelector(".ui-display");
      await expect(display).toBeInTheDocument();
      
      // 验证内容区域存在并显示正确
      const artboard = mockup.querySelector(".ui-artboard");
      await expect(artboard).toBeInTheDocument();
      await expect(artboard).toHaveTextContent("Hi.");
    });
  },
};

export const WithColor: Story = {
  args: {
    color: "primary",
    children: "Hi.",
  },
  render: (args) => <PhoneMockup {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证颜色类名应用", async () => {
      const mockup = canvasElement.querySelector(".ui-mockup-phone");
      await expect(mockup).toHaveClass("ui-border-primary");
    });
    
    await step("验证基本结构保持完整", async () => {
      const canvas = within(canvasElement);
      
      // 使用 getByLabelText 查找手机模型元素
      const mockup = canvas.getByLabelText("Phone mockup");
      await expect(mockup).toBeInTheDocument();
      
      const camera = mockup.querySelector(".ui-camera");
      const display = mockup.querySelector(".ui-display");
      const artboard = mockup.querySelector(".ui-artboard");
      
      await expect(camera).toBeInTheDocument();
      await expect(display).toBeInTheDocument();
      await expect(artboard).toBeInTheDocument();
      await expect(artboard).toHaveTextContent("Hi.");
    });
  },
};

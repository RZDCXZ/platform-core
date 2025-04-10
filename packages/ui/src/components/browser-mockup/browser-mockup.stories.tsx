import type { Meta, StoryObj } from "@storybook/react";
import { within } from "@storybook/test";
import BrowserMockup from "./browser-mockup";
import { expect } from "@storybook/test";

const meta = {
  title: "Components/BrowserMockup",
  component: BrowserMockup,
  parameters: {
    docs: {
      description: {
        component: "浏览器窗口模拟组件，用于展示网页内容的模拟浏览器界面。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    url: {
      control: "text",
      description: "浏览器地址栏显示的URL",
      type: "string",
    },
    variant: {
      control: "radio",
      options: ["border", "background"],
      description: "样式变体",
      table: {
        type: { summary: "border | background" },
      },
    },
    className: {
      control: "text",
      description: "容器自定义类名",
      type: "string",
    },
    inputClassName: {
      control: "text",
      description: "地址栏自定义类名",
      type: "string",
    },
    innerClassName: {
      control: "text",
      description: "内容区域自定义类名",
      type: "string",
    },
    inputRef: {
      description: "地址栏的 DOM 引用",
      type: { name: "object", value: {} },
      table: {
        type: {
          summary: "Ref<HTMLDivElement>",
        },
      },
      control: false,
    },
    innerRef: {
      description: "内容区域的 DOM 引用",
      type: { name: "object", value: {} },
      table: {
        type: {
          summary: "Ref<HTMLDivElement>",
        },
      },
      control: false,
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    children: {
      description: "内容区域的子元素",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof BrowserMockup>;

export const WithBorder: Story = {
  args: {
    url: "https://daisyui.com",
    variant: "border",
  },
  render: (args) => (
    <BrowserMockup {...args}>
      <div className="ui-flex ui-justify-center ui-px-4 ui-py-16">Hello!</div>
    </BrowserMockup>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('验证 border', async () => {
      const disabledItem = canvasElement.querySelector(".ui-border-base-300");
      await expect(disabledItem).toBeInTheDocument();
    });
  },
};

export const WithBackground: Story = {
  args: {
    url: "https://daisyui.com",
    variant: "background",
  },
  render: (args) => (
    <BrowserMockup {...args}>
      <div className="ui-flex ui-justify-center ui-px-4 ui-py-16">Hello!</div>
    </BrowserMockup>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    await step('验证背景色', async () => {
      const disabledItem = canvasElement.querySelector(".ui-bg-base-300");
      await expect(disabledItem).toBeInTheDocument();
    });
  },
};

import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import Divider, { DividerProps } from "./divider";

const meta: Meta<DividerProps> = {
  title: "Components/Divider",
  component: Divider,
  parameters: {
    docs: {
      description: {
        component: "分割线组件，用于分隔内容区域，可以是水平的或垂直的。",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="ui-w-full ui-bg-base-200 ui-rounded-box ui-p-4">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    vertical: {
      control: "boolean",
      description: "是否垂直显示",
      type: "boolean",
    },
    horizontal: {
      control: "boolean",
      description: "是否水平显示",
      type: "boolean",
    },
    responsive: {
      control: "boolean",
      description: "是否响应式（在大屏幕上水平显示）",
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
        "neutral",
      ],
      description: "分割线颜色",
    },
    start: {
      control: "boolean",
      description: "文本是否靠左对齐",
      type: "boolean",
    },
    end: {
      control: "boolean",
      description: "文本是否靠右对齐",
      type: "boolean",
    },
  },
};

export default meta;

type Story = StoryObj<DividerProps>;

// 基础用法
export const Default: Story = {
  args: {
    children: "OR",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-border-opacity-50">
      <div className="ui-card ui-grid ui-h-20 ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
      <Divider {...args} />
      <div className="ui-card ui-grid ui-h-20 ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示文本内容", async () => {
      const divider = within(canvasElement).getByRole("separator");
      await expect(divider).toHaveTextContent("OR");
    });

    await step("应具有基本分割线样式", async () => {
      const divider = within(canvasElement).getByRole("separator");
      await expect(divider).toHaveClass("ui-divider");
    });
  },
};

// 水平分割线
export const Horizontal: Story = {
  args: {
    horizontal: true,
    children: "OR",
  },
  render: (args) => (
    <div className="ui-flex ui-w-full">
      <div className="ui-card ui-grid ui-h-20 ui-flex-grow ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
      <Divider {...args} />
      <div className="ui-card ui-grid ui-h-20 ui-flex-grow ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应具有水平分割线样式", async () => {
      const divider = within(canvasElement).getByRole("separator");
      await expect(divider).toHaveClass("ui-divider-horizontal");
    });

    await step("应正确分隔内容", async () => {
      const divider = within(canvasElement).getByRole("separator");
      const contentAreas = canvasElement.querySelectorAll(".ui-card");
      
      await expect(contentAreas.length).toBe(2); // 确认有两个内容区域
      await expect(divider).toHaveTextContent("OR");
    });
  },
};

// 无文本
export const NoText: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-w-full ui-flex-col">
      <div className="ui-card ui-grid ui-h-20 ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
      <Divider {...args} />
      <div className="ui-card ui-grid ui-h-20 ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应没有文本内容", async () => {
      const divider = within(canvasElement).getByRole("separator");
      await expect(divider.textContent).toBe("");
    });

    await step("应只有分割线", async () => {
      const divider = within(canvasElement).getByRole("separator");
      await expect(divider).toHaveClass("ui-divider");
      await expect(divider.children.length).toBe(0);
    });
  },
};

// 响应式
export const Responsive: Story = {
  args: {
    responsive: true,
    children: "OR",
  },
  render: (args) => (
    <div className="ui-flex ui-w-full ui-flex-col lg:ui-flex-row">
      <div className="ui-card ui-grid ui-h-32 ui-flex-grow ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
      <Divider {...args} />
      <div className="ui-card ui-grid ui-h-32 ui-flex-grow ui-place-items-center ui-rounded-box ui-bg-base-300">
        content
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应具有响应式类", async () => {
      const divider = within(canvasElement).getByRole("separator");
      await expect(divider).toHaveClass("lg:ui-divider-horizontal");
    });
  },
};

// 不同颜色
export const Colors: Story = {
  args: {
    children: "Default",
  },
  render: (args) => (
    <div className="ui-flex ui-w-full ui-flex-col">
      <Divider {...args}>Default</Divider>
      <Divider color="neutral">Neutral</Divider>
      <Divider color="primary">Primary</Divider>
      <Divider color="secondary">Secondary</Divider>
      <Divider color="accent">Accent</Divider>
      <Divider color="success">Success</Divider>
      <Divider color="warning">Warning</Divider>
      <Divider color="info">Info</Divider>
      <Divider color="error">Error</Divider>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示不同颜色的分割线", async () => {
      const dividers = canvasElement.querySelectorAll("[role='separator']");
      
      await expect(dividers.length).toBe(9); // 验证9个不同颜色的分割线
      
      await expect(dividers[1]).toHaveClass("ui-divider-neutral");
      await expect(dividers[2]).toHaveClass("ui-divider-primary");
      await expect(dividers[3]).toHaveClass("ui-divider-secondary");
      await expect(dividers[4]).toHaveClass("ui-divider-accent");
      await expect(dividers[5]).toHaveClass("ui-divider-success");
      await expect(dividers[6]).toHaveClass("ui-divider-warning");
      await expect(dividers[7]).toHaveClass("ui-divider-info");
      await expect(dividers[8]).toHaveClass("ui-divider-error");
    });
    
    await step("应显示正确的文本内容", async () => {
      const dividers = canvasElement.querySelectorAll("[role='separator']");
      
      await expect(dividers[0]).toHaveTextContent("Default");
      await expect(dividers[1]).toHaveTextContent("Neutral");
      await expect(dividers[8]).toHaveTextContent("Error");
    });
  },
};

// 不同位置
export const Positions: Story = {
  args: {
    children: "Default",
  },
  render: (args) => (
    <div className="ui-flex ui-w-full ui-flex-col">
      <Divider start>Start</Divider>
      <Divider {...args} />
      <Divider end>End</Divider>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应有不同位置的分割线", async () => {
      const dividers = canvasElement.querySelectorAll("[role='separator']");
      
      await expect(dividers.length).toBe(3);
      
      // 验证位置类
      await expect(dividers[0]).toHaveClass("ui-divider-start");
      await expect(dividers[0]).toHaveTextContent("Start");
      
      await expect(dividers[1]).not.toHaveClass("ui-divider-start");
      await expect(dividers[1]).not.toHaveClass("ui-divider-end");
      await expect(dividers[1]).toHaveTextContent("Default");
      
      await expect(dividers[2]).toHaveClass("ui-divider-end");
      await expect(dividers[2]).toHaveTextContent("End");
    });
  },
};

// 水平不同位置
export const HorizontalPositions: Story = {
  args: {
    children: "Default",
    horizontal: true,
  },
  render: (args) => (
    <div className="ui-flex ui-w-full ui-justify-center">
      <Divider horizontal start>
        Start
      </Divider>
      <Divider {...args} />
      <Divider horizontal end>
        End
      </Divider>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应有水平且不同位置的分割线", async () => {
      const dividers = canvasElement.querySelectorAll("[role='separator']");
      
      await expect(dividers.length).toBe(3);
      
      // 检查所有分割线是否都有水平类
      for (let i = 0; i < dividers.length; i++) {
        await expect(dividers[i]).toHaveClass("ui-divider-horizontal");
      }
      
      // 验证位置类
      await expect(dividers[0]).toHaveClass("ui-divider-start");
      await expect(dividers[0]).toHaveTextContent("Start");
      
      await expect(dividers[1]).not.toHaveClass("ui-divider-start");
      await expect(dividers[1]).not.toHaveClass("ui-divider-end");
      await expect(dividers[1]).toHaveTextContent("Default");
      
      await expect(dividers[2]).toHaveClass("ui-divider-end");
      await expect(dividers[2]).toHaveTextContent("End");
    });
  },
};

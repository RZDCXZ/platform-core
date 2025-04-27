import { Meta, StoryObj } from "@storybook/react";
import { within, expect } from "@storybook/test";
import Badge, { BadgeProps } from "./badge";
import { Button } from "../button";

const meta: Meta<BadgeProps> = {
  title: "Components/Badge",
  component: Badge,
  parameters: {
    docs: {
      description: {
        component: "Badge 组件用于显示状态、计数或标签。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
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
        "neutral",
      ],
      description: "徽章颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | ghost | neutral",
        },
      },
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "徽章尺寸",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    variant: {
      control: "select",
      options: ["outline"],
      description: "徽章变体样式",
      table: {
        type: { summary: "outline" },
      },
    },
    outline: {
      control: "boolean",
      description: "是否使用轮廓样式",
      type: "boolean",
    },
    responsive: {
      control: "boolean",
      description: "是否启用响应式尺寸",
      type: "boolean",
    },
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    children: {
      description: "子组件",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
  },
};

export default meta;

type Story = StoryObj<BadgeProps>;

export const Default: Story = {
  args: {
    children: "Badge",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证徽章是否存在", async () => {
      const badge = canvasElement.querySelector(".ui-badge");

      await expect(badge).toBeInTheDocument();
    });
  },
};

export const Colors: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-2">
      <Badge {...args}>Default</Badge>
      <Badge {...args} color="primary">
        Primary
      </Badge>
      <Badge {...args} color="secondary">
        Secondary
      </Badge>
      <Badge {...args} color="success">
        Success
      </Badge>
      <Badge {...args} color="warning">
        Warning
      </Badge>
      <Badge {...args} color="info">
        Info
      </Badge>
      <Badge {...args} color="error">
        Error
      </Badge>
      <Badge {...args} color="neutral">
        Neutral
      </Badge>
      <Badge {...args} color="ghost">
        Ghost
      </Badge>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有颜色的徽章是否存在", async () => {
      const colors = [
        ".ui-badge-primary",
        ".ui-badge-primary",
        ".ui-badge-secondary",
        ".ui-badge-success",
        ".ui-badge-warning",
        ".ui-badge-info",
        ".ui-badge-error",
        ".ui-badge-neutral",
        ".ui-badge-ghost",
      ];
      for (const color of colors) {
        const badge = canvasElement.querySelector(color);
        await expect(badge).toBeInTheDocument();
      }
    });
  },
};

export const Outline: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-2">
      {["primary", "secondary", "success", "warning", "info", "error"].map(
        (color) => (
          <Badge
            {...args}
            key={color}
            color={color as BadgeProps["color"]}
            variant="outline"
          >
            {color.charAt(0).toUpperCase() + color.slice(1)}
          </Badge>
        ),
      )}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有轮廓样式的徽章是否存在", async () => {
      const outline = canvasElement.querySelector(".ui-badge-outline");
      await expect(outline).toBeInTheDocument();
    });
  },
};

export const Sizes: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-end ui-gap-2">
      <Badge {...args} size="lg" variant="outline">
        Large
      </Badge>
      <Badge {...args} size="md" variant="outline">
        Medium
      </Badge>
      <Badge {...args} size="sm" variant="outline">
        Small
      </Badge>
      <Badge {...args} size="xs" variant="outline">
        Tiny
      </Badge>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有尺寸的徽章是否存在", async () => {
      const sizes = [
        ".ui-badge-lg",
        ".ui-badge-md",
        ".ui-badge-sm",
        ".ui-badge-xs",
      ];
      for (const size of sizes) {
        const badge = canvasElement.querySelector(size);
        await expect(badge).toBeInTheDocument();
      }
    });
  },
};

export const Empty: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-2">
      <Badge {...args} size="lg" color="primary" />
      <Badge {...args} size="md" color="primary" />
      <Badge {...args} size="sm" color="primary" />
      <Badge {...args} size="xs" color="primary" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证空徽章的数量", async () => {
      const badges = canvasElement.querySelectorAll(".ui-badge");
      await expect(badges.length).toBe(4);
    });
  },
};

export const UseCase: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-2">
      <Button>
        Inbox
        <Badge {...args}>+99</Badge>
      </Button>
      <Button>
        Inbox
        <Badge {...args} color="secondary">
          +99
        </Badge>
      </Button>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证使用场景中的徽章", async () => {
      const badges = within(canvasElement).getAllByText("+99");
      await expect(badges.length).toBe(2);
    });
  },
};

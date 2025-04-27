import type { StoryObj } from "@storybook/react";
import { expect } from "@storybook/test";
import Button from "./button";
import { AlarmClock, Ban } from "../icons";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    docs: {
      description: {
        component: "按钮组件，支持多种样式、尺寸和状态。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    children: {
      description: "按钮内容",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
    color: {
      control: "select",
      options: [
        "neutral",
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "ghost",
      ],
      description: "按钮颜色",
      table: {
        type: {
          summary:
            "neutral | primary | secondary | accent | info | success | warning | error | ghost",
        },
      },
    },
    size: {
      control: "select",
      options: ["lg", "md", "sm", "xs"],
      description: "按钮尺寸",
      table: {
        type: { summary: "lg | md | sm | xs" },
      },
    },
    variant: {
      control: "select",
      options: ["outline", "link"],
      description: "按钮变体",
      table: {
        type: { summary: "outline | link" },
      },
    },
    shape: {
      control: "select",
      options: ["circle", "square"],
      description: "按钮形状",
      table: {
        type: { summary: "circle | square" },
      },
    },
    glass: {
      control: "boolean",
      description: "玻璃效果",
      table: {
        type: { summary: "boolean" },
      },
    },
    wide: {
      control: "boolean",
      description: "加宽按钮",
      table: {
        type: { summary: "boolean" },
      },
    },
    fullWidth: {
      control: "boolean",
      description: "全宽按钮",
      table: {
        type: { summary: "boolean" },
      },
    },
    responsive: {
      control: "boolean",
      description: "响应式尺寸",
      table: {
        type: { summary: "boolean" },
      },
    },
    animation: {
      control: "boolean",
      description: "启用动画",
      default: true,
      table: {
        type: { summary: "boolean" },
      },
    },
    loading: {
      control: "boolean",
      description: "加载状态",
      table: {
        type: { summary: "boolean" },
      },
    },
    active: {
      control: "boolean",
      description: "激活状态",
      table: {
        type: { summary: "boolean" },
      },
    },
    disabled: {
      control: "boolean",
      description: "禁用状态",
      table: {
        type: { summary: "boolean" },
      },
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
    tag: {
      control: "text",
      description: "HTML标签",
      default: "button",
      table: {
        type: { summary: "string" },
      },
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-3">
      <Button color="primary" {...args}>
        Primary
      </Button>
      <Button color="secondary" {...args}>
        Secondary
      </Button>
      <Button color="success" {...args}>
        Success
      </Button>
      <Button color="warning" {...args}>
        Warning
      </Button>
      <Button color="info" {...args}>
        Info
      </Button>
      <Button color="error" {...args}>
        Error
      </Button>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示所有按钮", async () => {
      const buttons = canvasElement.querySelectorAll("button");
      await expect(buttons.length).toBe(6);
      const button = canvasElement.querySelector(".ui-btn");
      await expect(button).toBeInTheDocument();
    });
  },
};

export const Outlined: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-3">
      <Button color="primary" variant="outline" {...args}>
        Primary
      </Button>
      <Button color="secondary" variant="outline" {...args}>
        Secondary
      </Button>
      <Button color="success" variant="outline" {...args}>
        Success
      </Button>
      <Button color="warning" variant="outline" {...args}>
        Warning
      </Button>
      <Button color="info" variant="outline" {...args}>
        Info
      </Button>
      <Button color="error" variant="outline" {...args}>
        Error
      </Button>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证轮廓按钮", async () => {
      const disabledItem = canvasElement.querySelector(".ui-btn-outline");
      await expect(disabledItem).toBeInTheDocument();
      const buttons = canvasElement.querySelectorAll("button");
      await expect(buttons.length).toBe(6);
    });
  },
};

export const Rounded: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-3">
      <Button color="primary" size="lg" {...args}>
        Large
      </Button>
      <Button color="primary" size="md" {...args}>
        Medium
      </Button>
      <Button color="primary" size="sm" {...args}>
        Small
      </Button>
      <Button color="primary" size="xs" {...args}>
        Very Small
      </Button>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示所有不同尺寸的按钮", async () => {
      const buttons = canvasElement.querySelectorAll("button");
      await expect(buttons.length).toBe(4);
      const sizes = ["xs", "sm", "md", "lg"];
      for (const size of sizes) {
        const item = canvasElement.querySelector(`.ui-btn-${size}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const WithIcon: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-3">
      <Button color="primary" startIcon={<AlarmClock size={18} />} {...args}>
        Alarm
      </Button>
      <Button color="error" startIcon={<Ban size={18} />} {...args}>
        Cancel
      </Button>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示带图标的按钮", async () => {
      const icon = canvasElement.querySelector("svg");
      await expect(icon).toBeInTheDocument();
    });
  },
};

export const Loading: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-3">
      <Button color="primary" loading {...args}>
        Loading
      </Button>
      <Button color="primary" loading disabled {...args}>
        Disabled
      </Button>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示加载状态的按钮", async () => {
      const icon = canvasElement.querySelector(".ui-loading");
      await expect(icon).toBeInTheDocument();
    });
  },
};

import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect } from "@storybook/test";
import Link, { LinkProps } from "./link";

const meta: Meta<LinkProps> = {
  title: "Components/Link",
  component: Link,
  parameters: {
    docs: {
      description: {
        component: "Link 组件用于创建可点击的链接。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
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
      ],
      description: "链接颜色",
      table: {
        type: {
          summary:
            "neutral | primary | secondary | accent | info | success | warning | error",
        },
      },
    },
    hover: {
      control: "boolean",
      description: "是否启用悬停效果",
      type: "boolean",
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
    href: {
      control: "text",
      description: "链接地址",
      type: "string",
    },
  },
};

export default meta;

type Story = StoryObj<LinkProps>;

export const Default: Story = {
  args: {
    hover: false,
  },
  render: (args) => <Link {...args}>I'm a simple link</Link>,
  play: async ({ canvasElement, step }) => {
    await step("应当渲染为链接元素", async () => {
      const canvas = within(canvasElement);
      const link = canvas.getByRole("link");
      
      await expect(link).toBeInTheDocument();
      await expect(link.tagName).toBe("A");
      await expect(link).toHaveAttribute("href", "#");
    });
    
    await step("应当有默认样式", async () => {
      const link = within(canvasElement).getByRole("link");
      
      await expect(link).toHaveClass("ui-link");
      await expect(link).toHaveClass("ui-link-neutral");
    });
  },
};

export const Colors: Story = {
  args: {
    hover: false,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-2">
      <Link {...args} color="neutral">
        Neutral
      </Link>
      <Link {...args} color="primary">
        Primary
      </Link>
      <Link {...args} color="secondary">
        Secondary
      </Link>
      <Link {...args} color="accent">
        Accent
      </Link>
      <Link {...args} color="info">
        Info
      </Link>
      <Link {...args} color="success">
        Success
      </Link>
      <Link {...args} color="warning">
        Warning
      </Link>
      <Link {...args} color="error">
        Error
      </Link>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应当渲染所有颜色链接", async () => {
      const canvas = within(canvasElement);
      const links = canvas.getAllByRole("link");
      
      await expect(links.length).toBe(8);
    });
    
    await step("应当应用正确的颜色类", async () => {
      const canvas = within(canvasElement);
      const links = canvas.getAllByRole("link");
      
      await expect(links[0]).toHaveClass("ui-link-neutral");
      await expect(links[1]).toHaveClass("ui-link-primary");
      await expect(links[2]).toHaveClass("ui-link-secondary");
      await expect(links[3]).toHaveClass("ui-link-accent");
      await expect(links[4]).toHaveClass("ui-link-info");
      await expect(links[5]).toHaveClass("ui-link-success");
      await expect(links[6]).toHaveClass("ui-link-warning");
      await expect(links[7]).toHaveClass("ui-link-error");
    });
  },
};

export const Hover: Story = {
  args: {},
  render: (args) => <Link {...args}>I'm a simple link</Link>,
  play: async ({ canvasElement, step }) => {
    await step("应当有悬停效果类", async () => {
      const canvas = within(canvasElement);
      const link = canvas.getByRole("link");
      
      await expect(link).toHaveClass("ui-link-hover");
    });
  },
};

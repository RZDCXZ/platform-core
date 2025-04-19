import type { StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { Loading } from "./index";

const meta = {
  title: "Components/Loading",
  component: Loading,
  parameters: {
    docs: {
      description: {
        component: "加载指示器组件，用于显示加载状态。",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["spinner", "dots", "ring", "ball", "bars", "infinity"],
      table: {
        type: {
          summary: "spinner | dots | ring | ball | bars | infinity",
        },
      },
      description: "加载动画的变体样式",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      table: {
        type: {
          summary: "xs | sm | md | lg",
        },
      },
      description: "加载指示器的大小",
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
      description: "加载指示器的颜色",
    },
    dataTheme: {
      control: "text",
      table: {
        type: {
          summary: "string",
        },
      },
      description: "自定义主题",
    },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Loading>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <div className="ui-bg-base-100 ui-p-4 ui-rounded-lg">
      <div className="ui-mt-1 ui-flex">
        <Loading {...args} />
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("默认渲染一个加载指示器", async () => {
      const loadingElement = canvasElement.querySelector(".ui-loading");

      // 验证默认加载指示器存在
      await expect(loadingElement).toBeInTheDocument();

      // 验证默认是spinner类型
      await expect(loadingElement).toHaveClass("ui-loading-spinner");

      // 验证默认不包含任何尺寸类名
      await expect(loadingElement).not.toHaveClass("ui-loading-xs");
      await expect(loadingElement).not.toHaveClass("ui-loading-sm");
      await expect(loadingElement).not.toHaveClass("ui-loading-md");
      await expect(loadingElement).not.toHaveClass("ui-loading-lg");

      // 验证默认不包含任何颜色类名
      await expect(loadingElement).not.toHaveClass("ui-text-primary");
      await expect(loadingElement).not.toHaveClass("ui-text-secondary");
    });
  },
};

export const Colors: Story = {
  args: {},
  render: (args) => (
    <div className="ui-bg-base-100 ui-p-4 ui-rounded-lg">
      <div className="ui-mt-1 ui-flex ui-flex-wrap ui-items-center ui-gap-3">
        <Loading {...args} />
        <Loading {...args} color="primary" />
        <Loading {...args} color="secondary" />
        <Loading {...args} color="success" />
        <Loading {...args} color="warning" />
        <Loading {...args} color="error" />
        <Loading {...args} color="info" />
        <Loading {...args} color="accent" />
        <Loading {...args} color="ghost" />
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("渲染不同颜色的加载指示器", async () => {
      const loadingElements = canvasElement.querySelectorAll(".ui-loading");

      // 验证所有颜色的加载指示器都被渲染
      await expect(loadingElements.length).toBe(9);

      // 验证每种颜色的加载指示器都具有正确的类名
      const colors = [
        "",
        "primary",
        "secondary",
        "success",
        "warning",
        "error",
        "info",
        "accent",
        "ghost",
      ];

      for (let i = 0; i < loadingElements.length; i++) {
        if (i === 0) {
          await expect(loadingElements[i]).not.toHaveClass("ui-text-primary");
        } else {
          await expect(loadingElements[i]).toHaveClass(`ui-text-${colors[i]}`);
        }
      }
    });
  },
};

export const Variants: Story = {
  args: {
    color: "primary",
  },
  render: (args) => (
    <div className="ui-bg-base-100 ui-p-4 ui-rounded-lg">
      <div className="ui-mt-1 ui-flex ui-flex-wrap ui-items-center ui-gap-3">
        <Loading {...args} />
        <Loading {...args} variant="dots" />
        <Loading {...args} variant="ring" />
        <Loading {...args} variant="ball" />
        <Loading {...args} variant="bars" />
        <Loading {...args} variant="infinity" />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "不同的加载动画变体样式。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("渲染不同变体的加载指示器", async () => {
      const loadingElements = canvasElement.querySelectorAll(".ui-loading");

      // 验证所有变体的加载指示器都被渲染
      await expect(loadingElements.length).toBe(6);

      // 验证每种变体的加载指示器都具有正确的类名
      const variants = ["spinner", "dots", "ring", "ball", "bars", "infinity"];

      for (let i = 0; i < loadingElements.length; i++) {
        await expect(loadingElements[i]).toHaveClass(
          `ui-loading-${variants[i]}`,
        );
        // 验证所有加载指示器都有相同的颜色类名
        await expect(loadingElements[i]).toHaveClass("ui-text-primary");
      }
    });
  },
};

export const Sizes: Story = {
  args: {},
  render: (args) => (
    <div className="ui-bg-base-100 ui-p-4 ui-rounded-lg">
      <div className="ui-mt-1 ui-flex ui-flex-wrap ui-items-center ui-gap-3">
        <Loading {...args} size="xs" />
        <Loading {...args} size="sm" />
        <Loading {...args} size="md" />
        <Loading {...args} size="lg" />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story: "不同尺寸的加载指示器。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("渲染不同尺寸的加载指示器", async () => {
      const loadingElements = canvasElement.querySelectorAll(".ui-loading");

      // 验证所有尺寸的加载指示器都被渲染
      await expect(loadingElements.length).toBe(4);

      // 验证每种尺寸的加载指示器都具有正确的类名
      const sizes = ["xs", "sm", "md", "lg"];

      for (let i = 0; i < loadingElements.length; i++) {
        await expect(loadingElements[i]).toHaveClass(`ui-loading-${sizes[i]}`);
      }

      // 检查尺寸的视觉效果（通过比较元素尺寸）
      const [xsRect, smRect, mdRect, lgRect] = Array.from(loadingElements).map(
        (el) => el.getBoundingClientRect(),
      );

      // 验证尺寸递增关系
      await expect(xsRect.width).toBeLessThan(smRect.width);
      await expect(smRect.width).toBeLessThan(mdRect.width);
      await expect(mdRect.width).toBeLessThan(lgRect.width);
    });
  },
};

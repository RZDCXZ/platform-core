import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import Tooltip, { TooltipProps } from "./tooltip";
import { Button } from "../button";
import { Card, CardBody, CardTitle } from "../card";

const meta: Meta<TooltipProps> = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    docs: {
      description: {
        component:
          "Tooltip 是一个用于显示额外信息的小组件，可以在悬停或触发特定事件时显示。",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    message: "这是一个提示",
    position: "top",
    color: "primary",
    open: false,
    dataTheme: "light",
  },
  argTypes: {
    message: {
      control: "text",
      description: "Tooltip 显示的内容",
    },
    position: {
      control: "select",
      options: ["top", "right", "bottom", "left"],
      description: "Tooltip 的位置",
    },
    color: {
      control: "select",
      options: ["primary", "secondary", "success", "warning", "info", "error"],
      description: "Tooltip 的颜色",
    },
  },
};

export default meta;

type Story = StoryObj<TooltipProps>;

export const Default: Story = {
  args: {
    message: "It's tooltip",
  },
  render: (args) => (
    <Card className="ui-bg-base-100">
      <CardBody>
        <CardTitle>Default</CardTitle>
        <div className="ui-mt-1 ui-flex ui-flex-wrap ui-gap-3">
          <Tooltip {...args}>
            <Button>Hover me</Button>
          </Tooltip>
          <Tooltip {...args} message="I'm never go" open>
            <Button>Always</Button>
          </Tooltip>
        </div>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证 tooltip 属性和内容", async () => {
      const hoverButton = canvas.getByText("Hover me");
      const hoverTooltip = hoverButton.closest(".ui-tooltip");

      await expect(hoverTooltip).toHaveAttribute("data-tip", "It's tooltip");
      await expect(hoverTooltip).not.toHaveClass("ui-tooltip-open");
      await expect(hoverTooltip).toHaveAttribute("role", "tooltip");
    });

    await step("验证设置 open=true 的 tooltip", async () => {
      const alwaysButton = canvas.getByText("Always");
      const alwaysTooltip = alwaysButton.closest(".ui-tooltip");

      await expect(alwaysTooltip).toHaveClass("ui-tooltip-open");
      await expect(alwaysTooltip).toHaveAttribute("data-tip", "I'm never go");
      await expect(alwaysTooltip).toHaveAttribute("role", "tooltip");
    });
  },
};

export const Position: Story = {
  args: {
    message: "Tooltip position",
  },
  render: (args) => (
    <Card className="ui-bg-base-100">
      <CardBody>
        <CardTitle>Position</CardTitle>
        <div className="ui-mt-1 ui-flex ui-flex-wrap ui-gap-3">
          <Tooltip {...args} message="Left" position="left">
            <Button>Left</Button>
          </Tooltip>
          <Tooltip {...args} message="Top" position="top">
            <Button>Top</Button>
          </Tooltip>
          <Tooltip {...args} message="Right" position="right">
            <Button>Right</Button>
          </Tooltip>
          <Tooltip {...args} message="Bottom" position="bottom">
            <Button>Bottom</Button>
          </Tooltip>
        </div>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证不同位置的 tooltip 类名", async () => {
      const positions = ["Left", "Top", "Right", "Bottom"];

      for (const pos of positions) {
        const button = canvas.getByText(pos);
        const tooltip = button.closest(".ui-tooltip");
        await expect(tooltip).toHaveClass(`ui-tooltip-${pos.toLowerCase()}`);
        await expect(tooltip).toHaveAttribute("data-tip", pos);
        await expect(tooltip).toHaveAttribute("role", "tooltip");

        // 验证不包含其他位置的类名
        positions
          .filter((p) => p !== pos)
          .forEach(async (p) => {
            await expect(tooltip).not.toHaveClass(
              `ui-tooltip-${p.toLowerCase()}`,
            );
          });
      }
    });
  },
};

export const Color: Story = {
  args: {
    message: "Tooltip color",
  },
  render: (args) => (
    <Card className="ui-bg-base-100">
      <CardBody>
        <CardTitle>Color</CardTitle>
        <div className="ui-mt-1 ui-flex ui-flex-wrap ui-gap-3">
          <Tooltip {...args} message="Primary" color="primary">
            <Button color="primary">Primary</Button>
          </Tooltip>
          <Tooltip {...args} message="Secondary" color="secondary">
            <Button color="secondary">Secondary</Button>
          </Tooltip>
          <Tooltip {...args} message="Success" color="success">
            <Button color="success">Success</Button>
          </Tooltip>
          <Tooltip {...args} message="Warning" color="warning">
            <Button color="warning">Warning</Button>
          </Tooltip>
          <Tooltip {...args} message="Info" color="info">
            <Button color="info">Info</Button>
          </Tooltip>
          <Tooltip {...args} message="Error" color="error">
            <Button color="error">Error</Button>
          </Tooltip>
        </div>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证不同颜色的 tooltip 类名和属性", async () => {
      const colors = [
        "Primary",
        "Secondary",
        "Success",
        "Warning",
        "Info",
        "Error",
      ];

      for (const color of colors) {
        const button = canvas.getByText(color);
        const tooltip = button.closest(".ui-tooltip");

        await expect(tooltip).toHaveClass(`ui-tooltip-${color.toLowerCase()}`);
        await expect(tooltip).toHaveAttribute("data-tip", color);
        await expect(tooltip).toHaveAttribute("role", "tooltip");

        // 验证不包含其他颜色的类名
        colors
          .filter((c) => c !== color)
          .forEach(async (c) => {
            await expect(tooltip).not.toHaveClass(
              `ui-tooltip-${c.toLowerCase()}`,
            );
          });
      }
    });
  },
};

import { Meta, StoryObj } from "@storybook/react";
import { expect } from "@storybook/test";
import WindowMockup, { WindowMockupProps } from "./window-mockup";
import { Card, CardBody, CardTitle } from "../card";

const meta: Meta<WindowMockupProps> = {
  title: "Components/WindowMockup",
  component: WindowMockup,
  parameters: {
    docs: {
      description: {
        component:
          "WindowMockup 组件是一个模拟窗口的组件，可以用来展示应用程序界面的模拟效果。",
      },
    },
  },
  tags: ["autodocs"],
  args: {
    border: true,
    borderColor: "base-300",
    backgroundColor: "base-200",
    frameColor: "base-300",
  },
  argTypes: {
    border: {
      control: "boolean",
      description: "是否显示边框",
    },
    borderColor: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "base-100",
        "base-200",
        "base-300",
        "neutral",
      ],
      description: "边框颜色",
    },
    backgroundColor: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "base-100",
        "base-200",
        "base-300",
        "neutral",
      ],
      description: "背景颜色",
    },
    frameColor: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "base-100",
        "base-200",
        "base-300",
        "neutral",
      ],
      description: "窗口框架颜色",
    },
  },
};

export default meta;

type Story = StoryObj<WindowMockupProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Card className="ui-bg-base-100">
      <CardBody>
        <CardTitle>Default</CardTitle>
        <div className="ui-mt-4">
          <WindowMockup {...args}>
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[200px]">
              窗口内容
            </div>
          </WindowMockup>
        </div>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("默认窗口应正确渲染", async () => {
      const mockupWindow = canvasElement.querySelector(".mockup-window");
      await expect(mockupWindow).not.toBeNull();
      await expect(mockupWindow).toHaveClass("border");
      
      const content = mockupWindow?.querySelector(".ui-flex");
      await expect(content).not.toBeNull();
      await expect(content?.textContent).toContain("窗口内容");
      
      await expect(mockupWindow).toHaveClass("ui-border-base-300");
      await expect(mockupWindow).toHaveClass("ui-bg-base-300");
    });
  },
};

export const Colors: Story = {
  args: {},
  render: (args) => (
    <Card className="ui-bg-base-100">
      <CardBody>
        <CardTitle>Colors</CardTitle>
        <div className="ui-space-y-4 ui-mt-4">
          <WindowMockup {...args} frameColor="primary" borderColor="primary">
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[100px]">
              Primary
            </div>
          </WindowMockup>
          <WindowMockup
            {...args}
            frameColor="secondary"
            borderColor="secondary"
          >
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[100px]">
              Secondary
            </div>
          </WindowMockup>
          <WindowMockup {...args} frameColor="accent" borderColor="accent">
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[100px]">
              Accent
            </div>
          </WindowMockup>
        </div>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("颜色变体应正确应用", async () => {
      const mockupWindows = canvasElement.querySelectorAll(".mockup-window");
      await expect(mockupWindows.length).toBe(3);
      
      // 检查 primary 颜色
      const primaryWindow = mockupWindows[0];
      await expect(primaryWindow).toHaveClass("ui-border-primary");
      await expect(primaryWindow).toHaveClass("ui-bg-primary");
      await expect(primaryWindow.textContent).toContain("Primary");
      
      // 检查 secondary 颜色
      const secondaryWindow = mockupWindows[1];
      await expect(secondaryWindow).toHaveClass("ui-border-secondary");
      await expect(secondaryWindow).toHaveClass("ui-bg-secondary");
      await expect(secondaryWindow.textContent).toContain("Secondary");
      
      // 检查 accent 颜色
      const accentWindow = mockupWindows[2];
      await expect(accentWindow).toHaveClass("ui-border-accent");
      await expect(accentWindow).toHaveClass("ui-bg-accent");
      await expect(accentWindow.textContent).toContain("Accent");
    });
  },
};

export const Backgrounds: Story = {
  args: {},
  render: (args) => (
    <Card className="ui-bg-base-100">
      <CardBody>
        <CardTitle>Backgrounds</CardTitle>
        <div className="ui-space-y-4 ui-mt-4">
          <WindowMockup {...args} backgroundColor="base-100">
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[100px]">
              Base 100
            </div>
          </WindowMockup>
          <WindowMockup {...args} backgroundColor="base-200">
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[100px]">
              Base 200
            </div>
          </WindowMockup>
          <WindowMockup {...args} backgroundColor="base-300">
            <div className="ui-flex ui-items-center ui-justify-center ui-h-[100px]">
              Base 300
            </div>
          </WindowMockup>
        </div>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("背景颜色应正确应用", async () => {
      const mockupWindows = canvasElement.querySelectorAll(".mockup-window");
      await expect(mockupWindows.length).toBe(3);
      
      const windows = Array.from(mockupWindows);
      
      // 检查 base-100 背景
      const base100Content = windows[0].querySelector(".ui-flex")?.closest("div");
      await expect(base100Content).toHaveClass("ui-bg-base-100");
      await expect(windows[0].textContent).toContain("Base 100");
      
      // 检查 base-200 背景
      const base200Content = windows[1].querySelector(".ui-flex")?.closest("div");
      await expect(base200Content).toHaveClass("ui-bg-base-200");
      await expect(windows[1].textContent).toContain("Base 200");
      
      // 检查 base-300 背景
      const base300Content = windows[2].querySelector(".ui-flex")?.closest("div");
      await expect(base300Content).toHaveClass("ui-bg-base-300");
      await expect(windows[2].textContent).toContain("Base 300");
    });
  },
};

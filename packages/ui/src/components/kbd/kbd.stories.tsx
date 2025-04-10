import { Meta, StoryObj } from "@storybook/react";
import Kbd, { KbdProps } from "./kbd";
import { expect, within } from "@storybook/test";

const meta: Meta<KbdProps> = {
  title: "Components/Kbd",
  component: Kbd,
  parameters: {
    docs: {
      description: {
        component: "Kbd 组件用于显示键盘快捷键。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "键盘按键尺寸",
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

type Story = StoryObj<KbdProps>;

export const Default: Story = {
  args: {},
  render: (args) => <Kbd {...args}>Ctrl</Kbd>,
  play: async ({ canvasElement, step }) => {
    await step("验证默认键盘样式", async () => {
      const canvas = within(canvasElement);
      const kbd = canvas.getByText("Ctrl");

      expect(kbd).toBeInTheDocument();
      expect(kbd).toHaveClass("ui-kbd");
      expect(kbd.tagName).toBe("KBD");
    });
  },
};

export const Sizes: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-2">
      <Kbd {...args} size="xs">
        Tiny
      </Kbd>
      <Kbd {...args} size="sm">
        Small
      </Kbd>
      <Kbd {...args} size="md">
        Medium
      </Kbd>
      <Kbd {...args} size="lg">
        Large
      </Kbd>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同尺寸", async () => {
      const kbds = canvasElement.querySelectorAll(".ui-kbd");

      expect(kbds[0]).toHaveClass("ui-kbd-xs");
      expect(kbds[1]).toHaveClass("ui-kbd-sm");
      expect(kbds[2]).toHaveClass("ui-kbd-md");
      expect(kbds[3]).toHaveClass("ui-kbd-lg");
    });
  },
};

export const Theme: Story = {
  args: {
    dataTheme: "dark",
  },
  render: (args) => <Kbd {...args}>Ctrl</Kbd>,
  play: async ({ canvasElement, step }) => {
    await step("验证主题应用", async () => {
      const canvas = within(canvasElement);
      const kbd = canvas.getByText("Ctrl");

      expect(kbd).toHaveAttribute("data-theme", "dark");
    });
  },
};

export const InText: Story = {
  args: {},
  render: (args) => (
    <p>
      Press<Kbd {...args}>Ctrl</Kbd>+<Kbd {...args}>C</Kbd>to copy.
    </p>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证文本内嵌样式", async () => {
      const canvas = within(canvasElement);
      const kbds = canvasElement.querySelectorAll(".ui-kbd");

      expect(kbds.length).toBe(2);
    });
  },
};

export const KeyCombination: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-2 ui-justify-center">
      <Kbd {...args}>Ctrl</Kbd>+<Kbd {...args}>Shift</Kbd>+
      <Kbd {...args}>S</Kbd>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证组合键结构", async () => {
      const canvas = within(canvasElement);
      const kbds = canvasElement.querySelectorAll(".ui-kbd");

      expect(kbds.length).toBe(3);
      expect(kbds[0].textContent).toBe("Ctrl");
      expect(kbds[1].textContent).toBe("Shift");
      expect(kbds[2].textContent).toBe("S");
    });
  },
};

export const FunctionKeys: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-justify-center ui-gap-2">
      <Kbd {...args}>⌘</Kbd>
      <Kbd {...args}>⌥</Kbd>
      <Kbd {...args}>⇧</Kbd>
      <Kbd {...args}>⌃</Kbd>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证功能键显示", async () => {
      const canvas = within(canvasElement);
      const symbols = canvasElement.querySelectorAll(".ui-kbd");

      expect(symbols.length).toBe(4);
    });
  },
};

export const FullKeyboard: Story = {
  args: {},
  render: (args) => (
    <div>
      <div className="ui-flex ui-w-full ui-justify-center ui-gap-1">
        <Kbd {...args}>Q</Kbd>
        <Kbd {...args}>W</Kbd>
        <Kbd {...args}>E</Kbd>
        <Kbd {...args}>R</Kbd>
        <Kbd {...args}>T</Kbd>
        <Kbd {...args}>Y</Kbd>
        <Kbd {...args}>U</Kbd>
        <Kbd {...args}>I</Kbd>
        <Kbd {...args}>O</Kbd>
        <Kbd {...args}>P</Kbd>
      </div>

      <div className="ui-flex ui-w-full ui-justify-center ui-gap-1">
        <Kbd {...args}>A</Kbd>
        <Kbd {...args}>S</Kbd>
        <Kbd {...args}>D</Kbd>
        <Kbd {...args}>F</Kbd>
        <Kbd {...args}>G</Kbd>
        <Kbd {...args}>H</Kbd>
        <Kbd {...args}>J</Kbd>
        <Kbd {...args}>K</Kbd>
        <Kbd {...args}>L</Kbd>
      </div>
      <div className="ui-flex ui-w-full ui-justify-center ui-gap-1">
        <Kbd {...args}>Z</Kbd>
        <Kbd {...args}>X</Kbd>
        <Kbd {...args}>C</Kbd>
        <Kbd {...args}>V</Kbd>
        <Kbd {...args}>B</Kbd>
        <Kbd {...args}>N</Kbd>
        <Kbd {...args}>M</Kbd>
        <Kbd {...args}>/</Kbd>
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证全键盘布局", async () => {
      const canvas = within(canvasElement);

      // 获取所有行容器
      const rows = canvasElement.querySelectorAll(".ui-flex");
      expect(rows.length).toBe(3);

      // 验证每行键位数量
      expect(rows[0].querySelectorAll(".ui-kbd").length).toBe(10);
      expect(rows[1].querySelectorAll(".ui-kbd").length).toBe(9);
      expect(rows[2].querySelectorAll(".ui-kbd").length).toBe(8);
    });
  },
};

export const ArrowKeys: Story = {
  args: {},
  render: (args) => (
    <div>
      <div className="ui-flex ui-w-full ui-justify-center">
        <Kbd {...args}>▲</Kbd>
      </div>
      <div className="ui-flex ui-w-full ui-justify-center ui-gap-12">
        <Kbd {...args}>◀︎</Kbd>
        <Kbd {...args}>▶︎</Kbd>
      </div>
      <div className="ui-flex ui-w-full ui-justify-center">
        <Kbd {...args}>▼</Kbd>
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证方向键布局", async () => {
      const canvas = within(canvasElement);
      const arrows = canvas.getAllByText(/▲|◀︎|▶︎|▼/);

      expect(arrows.length).toBe(4);
      expect(arrows[0].parentElement).toHaveClass("ui-justify-center");
    });
  },
};

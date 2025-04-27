import { Meta, StoryObj } from "@storybook/react";
import Join, { JoinProps } from "./join";
import Button from "../button/button";
import Input from "../input/input";
import { Indicator, IndicatorItem } from "../indicator";
import { Badge } from "../badge";
import { Select } from "../select";
import { expect, within } from "@storybook/test";

const meta: Meta<JoinProps> = {
  title: "Components/Join",
  component: Join,
  parameters: {
    docs: {
      description: {
        component:
          "Join 组件是一个用于组合多个项目的容器，它可以用来组合按钮、输入框或任何其他元素。Join 可以用于创建水平或垂直的项目列表。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    responsive: {
      control: "boolean",
      description: "是否启用响应式布局",
      type: "boolean",
    },
    vertical: {
      control: "boolean",
      description: "是否垂直排列",
      type: "boolean",
    },
    horizontal: {
      control: "boolean",
      description: "是否水平排列",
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
  },
};

export default meta;

type Story = StoryObj<JoinProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Join {...args}>
      <Button>Button</Button>
      <Button>Button</Button>
      <Button>Button</Button>
    </Join>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证默认水平布局", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");

      expect(buttons.length).toBe(3);
      expect(buttons[0].parentElement).toHaveClass("ui-join");
    });
  },
};

export const Vertical: Story = {
  args: {
    vertical: true,
  },
  render: (args) => (
    <Join {...args}>
      <Button>Button</Button>
      <Button>Button</Button>
      <Button>Button</Button>
    </Join>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证垂直布局", async () => {
      const canvas = within(canvasElement);
      const joinContainer = canvas.getByRole("group");

      expect(joinContainer).toHaveClass("ui-join-vertical");
      expect(joinContainer.children.length).toBe(3);
    });
  },
};

export const ResponsiveVerticalHorizontal: Story = {
  args: {
    responsive: true,
    vertical: true,
    horizontal: false,
  },
  render: (args) => (
    <Join {...args}>
      <Button>Button</Button>
      <Button>Button</Button>
      <Button>Button</Button>
    </Join>
  ),
  parameters: {
    docs: {
      description: {
        story: "在小屏幕上垂直排列，在大屏幕上水平排列。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证响应式布局", async () => {
      const canvas = within(canvasElement);
      const joinContainer = canvas.getByRole("group");

      // 默认垂直布局
      expect(joinContainer).toHaveClass("ui-join-vertical");
      // 模拟大屏幕
      Object.defineProperty(window, "innerWidth", { value: 1024 });
      window.dispatchEvent(new Event("resize"));
      // 需要添加延迟等待布局更新
      await new Promise((resolve) => setTimeout(resolve, 100));
      expect(joinContainer).toHaveClass("lg:ui-join-horizontal");
    });
  },
};

export const WithExtraElements: Story = {
  args: {},
  render: (args) => (
    <Join {...args}>
      <Input placeholder="search" />
      <Select
        className="select select-bordered join-item"
        placeholder="Filter"
        options={[
          { value: "", label: "Filter", isDisabled: true },
          { value: "sci-fi", label: "Sci-fi" },
          { value: "drama", label: "Drama" },
          { value: "action", label: "Action" },
        ]}
      />
      <>
        <Button>Button </Button>
        <Indicator>
          <IndicatorItem>
            <Badge color="primary">new</Badge>
          </IndicatorItem>
        </Indicator>
      </>
    </Join>
  ),
  parameters: {
    docs: {
      description: {
        story: "包含更多元素的组合。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证复杂元素组合", async () => {
      const canvas = within(canvasElement);

      // 验证输入框
      const input = canvas.getByRole("textbox");
      expect(input).toBeInTheDocument();

      // 验证选择框
      const select = canvas.getByRole("combobox");
      expect(select).toHaveValue("Filter");

      // 验证带指示器的按钮
      const button = canvas.getByRole("button", { name: "Button" });
      const badge = canvas.getByText("new");
      expect(button).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
    });
  },
};

export const CustomBorderRadius: Story = {
  args: {
    className: "ui-rounded-r-full",
  },
  render: (args) => (
    <Join>
      <Input placeholder="Email" />
      <Button className={args.className}>Subscribe </Button>
    </Join>
  ),
  parameters: {
    docs: {
      description: {
        story: "带有自定义边框半径的组合。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证自定义边框", async () => {
      const canvas = within(canvasElement);
      const button = canvas.getByRole("button", { name: "Subscribe" });

      expect(button).toHaveClass("ui-rounded-r-full");
      expect(button.parentElement).toHaveClass("ui-join");
    });
  },
};

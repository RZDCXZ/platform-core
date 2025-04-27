import { Meta, StoryObj } from "@storybook/react";
import IndicatorItem, { IndicatorItemProps } from "./indicator-item";
import Indicator from "./indicator";
import Badge from "../badge/badge";
import { Card, CardBody, CardTitle } from "../card";
import { Button } from "../button";
import { Avatar } from "../avatar";
import { Tab, Tabs } from "../tabs";
import { Input } from "../input";
import { expect, within } from "@storybook/test";

const meta: Meta<IndicatorItemProps> = {
  title: "Components/IndicatorItem",
  component: IndicatorItem,
  parameters: {
    docs: {
      description: {
        component:
          "IndicatorItem 组件用于在 UI 中创建带有特定对齐方式的指示器项，并且可以根据需要灵活地调整其位置和样式。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    horizontal: {
      control: "select",
      options: ["start", "center", "end"],
      description: "水平位置",
      table: {
        type: { summary: "start | center | end" },
      },
    },
    vertical: {
      control: "select",
      options: ["top", "middle", "bottom"],
      description: "垂直位置",
      table: {
        type: { summary: "top | middle | bottom" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<IndicatorItemProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem {...args}>
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证默认指示器位置", async () => {
      const canvas = within(canvasElement);
      const indicator = canvas.getByLabelText("Indicator");
      const badge = canvas.getByLabelText("Badge");

      expect(indicator).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
      expect(indicator).toHaveClass("ui-indicator-end");
      expect(indicator).toHaveClass("ui-indicator-top");
    });
  },
};

export const BadgeAsIndicator: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem {...args}>
        <Badge color="primary">new</Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证徽章作为指示器", async () => {
      const canvas = within(canvasElement);
      const indicator = canvas.getByLabelText("Indicator");
      const badge = canvas.getByLabelText("Badge");

      expect(indicator).toHaveClass("ui-indicator-end");
      expect(badge).toBeInTheDocument();
    });
  },
};

export const ForButton: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <Button>Button</Button>
      <IndicatorItem {...args}>
        <Badge color="primary">99+</Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证按钮上的指示器", async () => {
      const canvas = within(canvasElement);
      const indicator = canvas.getByLabelText("Indicator");
      const badge = canvas.getByLabelText("Badge");

      expect(indicator).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
    });
  },
};

export const ForTab: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <Tabs>
        <Tab>Messages</Tab>
        <Tab>
          Notifications
          <IndicatorItem {...args}>
            <Badge>8</Badge>
          </IndicatorItem>
        </Tab>
        <Tab>Requests</Tab>
      </Tabs>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证标签页指示器", async () => {
      const canvas = within(canvasElement);
      // 获取第二个tab元素
      const tab = canvas.getAllByRole("tab")[1];
      const badge = within(tab).getByText("8");

      expect(tab).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
      expect(badge.parentElement).toHaveClass("ui-indicator-end");
    });
  },
};

export const ForAvatar: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <Avatar
        innerClassName="ui-bg-base-content/10"
        shape="square"
        size="md"
        src="https://nexus.daisyui.com/assets/1-CX64HGaA.png"
      />
      <IndicatorItem {...args}>
        <Badge color="primary">typing…</Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证头像指示器", async () => {
      const canvas = within(canvasElement);
      const avatar = canvas.getByRole("img");
      const badge = canvas.getByText("typing…");

      expect(avatar).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
      expect(badge.parentElement).toHaveClass("ui-indicator-end");
    });
  },
};

export const ForInput: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <Input placeholder="Your email address" />
      <IndicatorItem {...args}>
        <Badge>Required</Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证输入框指示器", async () => {
      const canvas = within(canvasElement);
      const input = canvas.getByRole("textbox");
      const badge = canvas.getByText("Required");

      expect(input).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
      expect(badge.parentElement).toHaveClass("ui-indicator-end");
    });
  },
};

export const ButtonAsIndicatorForCard: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <Card>
        <CardBody>
          <CardTitle>Job Title</CardTitle>
          <p>Rerum reiciendis beatae tenetur excepturi</p>
        </CardBody>
      </Card>
      <IndicatorItem {...args} vertical="bottom">
        <Button color="primary">Apply</Button>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证卡片按钮指示器", async () => {
      const canvas = within(canvasElement);

      const card = canvas.getByLabelText("Card");
      const button = canvas.getByRole("button", { name: "Apply" });

      expect(card).toBeInTheDocument();
      expect(button).toBeInTheDocument();
      expect(button.parentElement).toHaveClass("ui-indicator-bottom");
    });
  },
};

export const IndicatorInCenterOfImage: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <img
        alt="Tailwind CSS examples"
        src="https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp"
      />
      <IndicatorItem
        {...args}
        horizontal="center"
        vertical="middle"
        className="ui-flex ui-items-center ui-justify-center"
      >
        <Badge color="primary">Uploading Image...</Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证图片居中指示器", async () => {
      const canvas = within(canvasElement);
      const image = canvas.getByRole("img");
      const badge = canvas.getByText("Uploading Image...");

      expect(image).toBeInTheDocument();
      expect(badge).toBeInTheDocument();
      expect(badge.parentElement).toHaveClass("ui-indicator-center");
      expect(badge.parentElement).toHaveClass("ui-indicator-middle");
    });
  },
};

export const IndicatorTopStart: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem {...args} horizontal="start">
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证左上位置", async () => {
      const canvas = within(canvasElement);
      const indicator = canvas.getByLabelText("Indicator");

      expect(indicator).toHaveClass("ui-indicator-start");
      expect(indicator).toHaveClass("ui-indicator-top");
      expect(indicator).not.toHaveClass("ui-justify-center");
    });
  },
};

const createPositionTest = (horizontal: string, vertical: string) => ({
  play: async ({ canvasElement, step }: any) => {
    await step(`验证${vertical}-${horizontal}位置`, async () => {
      const canvas = within(canvasElement);
      const indicator = canvas.getByLabelText("Indicator");

      expect(indicator).toHaveClass(`ui-indicator-${horizontal}`);
      expect(indicator).toHaveClass(`ui-indicator-${vertical}`);
    });
  },
});

export const IndicatorTopCenter: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem
        {...args}
        horizontal="center"
        className="ui-flex ui-justify-center"
      >
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("center", "top"),
};

export const IndicatorTopEnd: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem {...args} horizontal="end">
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("end", "top"),
};

export const IndicatorMiddleStart: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem
        {...args}
        horizontal="start"
        vertical="middle"
        className="ui-flex ui-items-center"
      >
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("start", "middle"),
};

export const IndicatorMiddleCenter: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem
        {...args}
        horizontal="center"
        vertical="middle"
        className="ui-flex ui-items-center ui-justify-center"
      >
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("center", "middle"),
};

export const IndicatorMiddleEnd: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem
        {...args}
        horizontal="end"
        vertical="middle"
        className="ui-flex ui-items-center"
      >
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("end", "middle"),
};

export const IndicatorBottomStart: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem {...args} horizontal="start" vertical="bottom">
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("start", "bottom"),
};

export const IndicatorBottomCenter: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem
        {...args}
        horizontal="center"
        vertical="bottom"
        className="ui-flex ui-justify-center"
      >
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("center", "bottom"),
};

export const IndicatorBottomEnd: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-32 ">
        content
      </div>
      <IndicatorItem {...args} horizontal="end" vertical="bottom">
        <Badge color="primary"></Badge>
      </IndicatorItem>
    </Indicator>
  ),
  ...createPositionTest("end", "bottom"),
};

export const MultipleIndicators: Story = {
  args: {},
  render: (args) => (
    <Indicator>
      <div className="ui-bg-base-300 ui-place-items-center ui-grid ui-h-32 ui-w-96 ">
        content
      </div>
      <IndicatorItem {...args} horizontal="start" vertical="top">
        <Badge color="primary">Start + Top</Badge>
      </IndicatorItem>
      <IndicatorItem
        {...args}
        horizontal="center"
        vertical="top"
        className="ui-flex ui-justify-center"
      >
        <Badge color="primary">Center + Top</Badge>
      </IndicatorItem>
      <IndicatorItem {...args} horizontal="end" vertical="top">
        <Badge color="primary">End + Top</Badge>
      </IndicatorItem>
      <IndicatorItem
        {...args}
        horizontal="start"
        vertical="middle"
        className="ui-flex ui-items-center"
      >
        <Badge color="primary">Start + Middle</Badge>
      </IndicatorItem>
      <IndicatorItem
        {...args}
        horizontal="center"
        vertical="middle"
        className="ui-flex ui-items-center ui-justify-center"
      >
        <Badge color="primary">Center + Middle</Badge>
      </IndicatorItem>
      <IndicatorItem
        {...args}
        horizontal="end"
        vertical="middle"
        className="ui-flex ui-items-center"
      >
        <Badge color="primary">End + Middle</Badge>
      </IndicatorItem>
      <IndicatorItem {...args} horizontal="start" vertical="bottom">
        <Badge color="primary">Start + Bottom</Badge>
      </IndicatorItem>
      <IndicatorItem
        {...args}
        horizontal="center"
        vertical="bottom"
        className="ui-flex ui-justify-center"
      >
        <Badge color="primary">Center + Bottom</Badge>
      </IndicatorItem>
      <IndicatorItem {...args} horizontal="end" vertical="bottom">
        <Badge color="primary">End + Bottom</Badge>
      </IndicatorItem>
    </Indicator>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证多指示器布局", async () => {
      const canvas = within(canvasElement);
      const indicators = canvas.getAllByLabelText("Indicator");

      expect(indicators.length).toBe(9);

      // 验证第一个指示器位置
      expect(indicators[0]).toHaveClass("ui-indicator-start");
      expect(indicators[0]).toHaveClass("ui-indicator-top");

      // 验证中间指示器位置
      expect(indicators[4]).toHaveClass("ui-indicator-center");
      expect(indicators[4]).toHaveClass("ui-indicator-middle");

      // 验证最后一个指示器位置
      expect(indicators[8]).toHaveClass("ui-indicator-end");
      expect(indicators[8]).toHaveClass("ui-indicator-bottom");
    });
  },
};

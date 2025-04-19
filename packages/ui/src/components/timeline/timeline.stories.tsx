import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Timeline from "./timeline";
import { TimelineStart, TimelineMiddle, TimelineEnd, TimelineItem } from ".";
import { userEvent, within, expect } from "@storybook/test";

const meta = {
  title: "Components/Timeline",
  component: Timeline,
  parameters: {
    docs: {
      description: {
        component:
          "Timeline组件用于展示时间线或事件流程，支持垂直和水平布局，可以灵活配置样式和响应式展示。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    vertical: {
      control: "boolean",
      description: "垂直布局模式",
      defaultValue: false,
    },
    horizontal: {
      control: "boolean",
      description: "水平布局模式",
      defaultValue: false,
    },
    responsive: {
      control: "boolean",
      description: "响应式布局，在大屏幕下水平显示，小屏幕下垂直显示",
      defaultValue: false,
    },
    snap: {
      control: "boolean",
      description: "图标对齐模式",
      defaultValue: false,
    },
    compact: {
      control: "boolean",
      description: "紧凑布局模式",
      defaultValue: false,
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
    dataTheme: {
      control: "text",
      description: "主题名称",
    },
  },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof Timeline>;

export const Default: Story = {
  args: {
    vertical: false,
    horizontal: false,
    responsive: false,
    snap: false,
    compact: false,
  },
  render: (args) => {
    return (
      <Timeline {...args}>
        <TimelineItem connect="end">
          <TimelineStart>1984</TimelineStart>
          <TimelineMiddle />
          <TimelineEnd>Macintosh</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart>2001</TimelineStart>
          <TimelineMiddle />
          <TimelineEnd>iPod</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart>2007</TimelineStart>
          <TimelineMiddle />
          <TimelineEnd>iPhone</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="start">
          <TimelineStart>2015</TimelineStart>
          <TimelineMiddle />
          <TimelineEnd>Apple Watch</TimelineEnd>
        </TimelineItem>
      </Timeline>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证时间线结构和连接线", async () => {
      const canvas = within(canvasElement);
      const timelineItems = canvas.getAllByRole("listitem");

      await expect(timelineItems.length).toBe(4);

      const firstItem = timelineItems[0];
      const endConnector = firstItem.querySelector("hr:last-child");
      await expect(endConnector).toBeInTheDocument();

      const secondItem = timelineItems[1];
      const bothConnectors = secondItem.querySelectorAll("hr");
      await expect(bothConnectors.length).toBe(2);
    });

    await step("验证时间线内容", async () => {
      const canvas = within(canvasElement);
      const starts = canvas.getAllByText(/\d{4}/);
      await expect(starts.length).toBe(4);
      await expect(starts[0]).toHaveTextContent("1984");

      const ends = canvas.getAllByText(/(Macintosh|iPod|iPhone|Apple Watch)/);
      await expect(ends.length).toBe(4);
      await expect(ends[0]).toHaveTextContent("Macintosh");
    });
  },
};

export const BottomSide: Story = {
  args: {},
  render: (args) => {
    return (
      <Timeline {...args}>
        <TimelineItem connect="end">
          <TimelineMiddle />
          <TimelineEnd>First Macintosh computer</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineMiddle />
          <TimelineEnd>iMac</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineMiddle />
          <TimelineEnd>iPod</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineMiddle />
          <TimelineEnd>iPhone</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="start">
          <TimelineMiddle />
          <TimelineEnd>Apple Watch</TimelineEnd>
        </TimelineItem>
      </Timeline>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证底部侧边布局", async () => {
      const canvas = within(canvasElement);
      const ends = canvas.getAllByText(
        /(Macintosh|iMac|iPod|iPhone|Apple Watch)/,
      );
      await expect(ends.length).toBe(5);

      const starts = canvasElement.querySelectorAll(".ui-timeline-start");
      const startsWithContent = Array.from(starts).filter((el) =>
        el.textContent?.trim(),
      );
      await expect(startsWithContent.length).toBe(0);

      const middleIcons = canvasElement.querySelectorAll(".ui-timeline-middle");
      await expect(middleIcons.length).toBe(5);
    });
  },
};

export const TopSide: Story = {
  args: {},
  render: (args) => {
    return (
      <Timeline {...args}>
        <TimelineItem connect="end">
          <TimelineStart box>First Macintosh computer</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart box>iMac</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart box>iPod</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart box>iPhone</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
        <TimelineItem connect="start">
          <TimelineStart box>Apple Watch</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
      </Timeline>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证顶部侧边布局", async () => {
      const starts = canvasElement.querySelectorAll(
        ".ui-timeline-start.ui-timeline-box",
      );
      await expect(starts.length).toBe(5);

      const ends = canvasElement.querySelectorAll(".ui-timeline-end");
      const endsWithContent = Array.from(ends).filter((el) =>
        el.textContent?.trim(),
      );
      await expect(endsWithContent.length).toBe(0);

      const middleIcons = canvasElement.querySelectorAll(".ui-timeline-middle");
      await expect(middleIcons.length).toBe(5);
    });
  },
};

export const DifferentSide: Story = {
  args: {},
  render: (args) => {
    return (
      <Timeline {...args}>
        <TimelineItem connect="end">
          <TimelineStart box>First Macintosh computer</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineMiddle />
          <TimelineEnd>iMac</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart box>iPod</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineMiddle />
          <TimelineEnd>iPhone</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="start">
          <TimelineStart box>Apple Watch</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
      </Timeline>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证交替侧边布局", async () => {
      const canvas = within(canvasElement);
      const timelineItems = canvas.getAllByRole("listitem");

      const firstItemStart = timelineItems[0].querySelector(
        ".ui-timeline-start.ui-timeline-box",
      );
      await expect(firstItemStart).toBeInTheDocument();
      await expect(firstItemStart).toHaveTextContent(
        "First Macintosh computer",
      );

      const secondItemEnd = timelineItems[1].querySelector(".ui-timeline-end");
      await expect(secondItemEnd).toBeInTheDocument();
      await expect(secondItemEnd).toHaveTextContent("iMac");

      const thirdItemStart = timelineItems[2].querySelector(
        ".ui-timeline-start.ui-timeline-box",
      );
      await expect(thirdItemStart).toBeInTheDocument();
      await expect(thirdItemStart).toHaveTextContent("iPod");
    });
  },
};

export const Color: Story = {
  args: {},
  render: (args) => {
    return (
      <Timeline {...args}>
        <TimelineItem connect="end" endClassName="ui-bg-primary">
          <TimelineStart box>First Macintosh computer</TimelineStart>
          <TimelineMiddle className="ui-text-primary" />
        </TimelineItem>
        <TimelineItem
          connect="both"
          startClassName="ui-bg-primary"
          endClassName="ui-bg-primary"
        >
          <TimelineMiddle className="ui-text-primary" />
          <TimelineEnd>iMac</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both" startClassName="ui-bg-primary">
          <TimelineStart box>iPod</TimelineStart>
          <TimelineMiddle className="ui-text-primary" />
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineMiddle />
          <TimelineEnd>iPhone</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="start">
          <TimelineStart box>Apple Watch</TimelineStart>
          <TimelineMiddle />
        </TimelineItem>
      </Timeline>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证颜色样式应用", async () => {
      const timelineItems = canvasElement.querySelectorAll("li");

      const firstItemEnd = timelineItems[0].querySelector("hr:last-child");
      await expect(firstItemEnd).toHaveClass("ui-bg-primary");

      const firstItemMiddle = timelineItems[0].querySelector(
        ".ui-timeline-middle",
      );
      await expect(firstItemMiddle).toHaveClass("ui-text-primary");

      const secondItemConnectors = timelineItems[1].querySelectorAll("hr");
      await expect(secondItemConnectors[0]).toHaveClass("ui-bg-primary");
      await expect(secondItemConnectors[1]).toHaveClass("ui-bg-primary");

      const thirdItemStart = timelineItems[2].querySelector("hr:first-child");
      await expect(thirdItemStart).toHaveClass("ui-bg-primary");
    });
  },
};

export const WithoutIcon: Story = {
  args: {},
  render: (args) => {
    return (
      <Timeline {...args}>
        <TimelineItem connect="end">
          <TimelineStart box>First Macintosh computer</TimelineStart>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineEnd>iMac</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineStart box>iPod</TimelineStart>
        </TimelineItem>
        <TimelineItem connect="both">
          <TimelineEnd>iPhone</TimelineEnd>
        </TimelineItem>
        <TimelineItem connect="start">
          <TimelineStart box>Apple Watch</TimelineStart>
        </TimelineItem>
      </Timeline>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证无图标布局", async () => {
      const middleIcons = canvasElement.querySelectorAll(".ui-timeline-middle");
      await expect(middleIcons.length).toBe(0);

      const canvas = within(canvasElement);
      const timelineItems = canvas.getAllByRole("listitem");
      await expect(timelineItems.length).toBe(5);

      const firstItemContent =
        timelineItems[0].querySelector(".ui-timeline-start");
      await expect(firstItemContent).toHaveTextContent(
        "First Macintosh computer",
      );

      const lastItemContent =
        timelineItems[4].querySelector(".ui-timeline-start");
      await expect(lastItemContent).toHaveTextContent("Apple Watch");
    });
  },
};

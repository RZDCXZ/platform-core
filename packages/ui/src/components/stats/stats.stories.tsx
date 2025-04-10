import { Meta, StoryObj } from "@storybook/react";
import Stats, { StatsProps } from "./stats";
import Stat from "./stat";
import {
  StatTitle,
  StatValue,
  StatDesc,
  StatFigure,
  StatActions,
} from "./stat";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { expect } from "@storybook/test";

const meta: Meta<StatsProps> = {
  title: "Components/Stats",
  component: Stats,
  parameters: {
    docs: {
      description: {
        component: "Stats 组件用于显示统计信息。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    direction: {
      control: "select",
      options: ["horizontal", "vertical"],
      description: "排列方向",
      table: {
        type: { summary: "horizontal | vertical" },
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

type Story = StoryObj<StatsProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Stats {...args} className="ui-bg-gray-100">
      <Stat>
        <StatTitle>Title</StatTitle>
        <StatValue>89,400</StatValue>
        <StatDesc>21% more than last month</StatDesc>
      </Stat>
    </Stats>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认统计组件", async () => {
      const stat = canvasElement.querySelector(".ui-stat");
      await expect(stat).toBeInTheDocument();
      const title = canvasElement.querySelector(".ui-stat-title");
      await expect(title).toBeInTheDocument();
      const description = canvasElement.querySelector(".ui-stat-desc");
      await expect(description).toBeInTheDocument();
    });
  },
};

export const IconsOrImg: Story = {
  args: {},
  render: (args) => (
    <Stats {...args} className="ui-bg-gray-100">
      <Stat>
        <StatTitle>Total Likes</StatTitle>
        <StatValue className="ui-text-primary">25.6K</StatValue>
        <StatDesc>21% more than last month</StatDesc>
        <StatFigure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="ui-inline-block ui-h-8 ui-w-8 ui-stroke-current ui-text-primary"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            ></path>
          </svg>
        </StatFigure>
      </Stat>
      <Stat>
        <StatTitle>Page Views</StatTitle>
        <StatValue className="ui-text-success">2.6M</StatValue>
        <StatDesc>21% more than last month</StatDesc>
        <StatFigure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="ui-inline-block ui-h-8 ui-w-8 ui-stroke-current ui-text-success"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 10V3L4 14h7v7l9-11h-7z"
            ></path>
          </svg>
        </StatFigure>
      </Stat>
      <Stat>
        <StatValue>86%</StatValue>
        <StatTitle>Tasks done</StatTitle>
        <StatDesc className="ui-text-success">31 tasks remaining</StatDesc>
        <StatFigure>
          <Avatar
            innerClassName="ui-bg-base-content/10"
            shape="circle"
            size="sm"
            online
            src="https://nexus.daisyui.com/assets/2-BQQx4q6E.png"
          />
        </StatFigure>
      </Stat>
    </Stats>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证带有图标或图片的统计组件", async () => {
      const stats = canvasElement.querySelector(".ui-stat-figure");
      await expect(stats).toBeInTheDocument();
    });
  },
};
export const Vertical: Story = {
  args: {
    direction: "vertical",
  },
  render: (args) => (
    <Stats {...args} className="ui-bg-gray-100">
      <Stat>
        <StatTitle>Title</StatTitle>
        <StatValue>12345</StatValue>
        <StatDesc>Description</StatDesc>
        <StatFigure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="ui-inline-block ui-h-8 ui-w-8 ui-stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
        </StatFigure>
      </Stat>
      <Stat>
        <StatTitle>Title 2</StatTitle>
        <StatValue>67890</StatValue>
        <StatDesc>Description 2</StatDesc>
        <StatFigure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="ui-inline-block ui-h-8 ui-w-8 ui-stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
            ></path>
          </svg>
        </StatFigure>
      </Stat>
    </Stats>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证垂直排列的统计组件属性", async () => {
      const stats = canvasElement.querySelector(".ui-stats-vertical");
      await expect(stats).toBeInTheDocument();
    });
  },
};

export const WithCustomColorsAndButton: Story = {
  args: {},
  render: (args) => (
    <Stats {...args} className="ui-bg-primary">
      <Stat>
        <StatTitle>Custom Title</StatTitle>
        <StatValue className="ui-text-gray-100">$89,400</StatValue>
        <StatFigure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="ui-inline-block ui-h-8 ui-w-8 ui-stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
        </StatFigure>
        <StatActions>
          <Button color="success" size="sm">
            Action
          </Button>
        </StatActions>
      </Stat>
      <Stat>
        <StatTitle>Custom Title</StatTitle>
        <StatValue className="ui-text-gray-100">$89,400</StatValue>
        <StatFigure>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            className="ui-inline-block ui-h-8 ui-w-8 ui-stroke-current"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
        </StatFigure>
        <StatActions>
          <Button size="sm" className="ui-mr-3">
            Withdrawal
          </Button>
          <Button size="sm">Deposit</Button>
        </StatActions>
      </Stat>
    </Stats>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带有自定义颜色和按钮的统计组件属性", async () => {
      const stats = canvasElement.querySelector(".ui-stats ");
      await expect(stats).toBeInTheDocument();
      const primary = canvasElement.querySelector(".ui-bg-primary");
      await expect(primary).toBeInTheDocument();
      const horizontal = canvasElement.querySelector(".ui-stats-horizontal");
      await expect(horizontal).toBeInTheDocument();
      const actions = canvasElement.querySelector(".ui-stat-actions");
      await expect(actions).toBeInTheDocument();
    });
  },
};

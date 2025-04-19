import type { StoryObj } from "@storybook/react";
import { within, expect } from "@storybook/test";
import BottomNavigation from "./bottom-navigation";
import BottomNavigationItem from "./bottom-navigation-item";
import BottomNavigationLabel from "./bottom-navigation-label";
import type { BottomNavigationProps } from "./bottom-navigation";
import type { BottomNavigationItemProps } from "./bottom-navigation-item";
import { SVGProps } from "react";

const HomeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="m3 12 2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11 2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6"
    />
  </svg>
);

const WarningsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const StaticsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

const meta = {
  title: "Components/BottomNavigation",
  component: BottomNavigation,
  subcomponents: {
    BottomNavigationItem,
    BottomNavigationLabel,
  },
  parameters: {
    docs: {
      description: {
        component: "底部导航栏组件，用于移动端页面底部的主导航。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "导航栏尺寸",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    children: {
      description: "子组件",
      table: {
        type: { summary: "ReactElement<BottomNavigationItemProps>[]" },
      },
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<BottomNavigationProps>;

export const Default: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <BottomNavigation {...args}>
      <BottomNavigationItem>
        <HomeIcon className="ui-w-5 ui-h-5" />
      </BottomNavigationItem>
      <BottomNavigationItem active>
        <WarningsIcon className="ui-w-5 ui-h-5" />
      </BottomNavigationItem>
      <BottomNavigationItem>
        <StaticsIcon className="ui-w-5 ui-h-5" />
      </BottomNavigationItem>
    </BottomNavigation>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证激活状态的导航项是否存在", async () => {
      const activeItem = canvasElement.querySelector(".ui-active");
      await expect(activeItem).toBeInTheDocument();
    });
  },
};

export const BrandColors: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      <BottomNavigation {...args}>
        <BottomNavigationItem color="primary">
          <HomeIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem color="primary" active>
          <WarningsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem color="primary">
          <StaticsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
      </BottomNavigation>

      <BottomNavigation {...args}>
        <BottomNavigationItem color="secondary">
          <HomeIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        {/* secondary使用了自定义颜色所以跟网站样式不一样 */}
        <BottomNavigationItem color="secondary" active>
          <WarningsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem color="secondary">
          <StaticsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
      </BottomNavigation>

      <BottomNavigation {...args}>
        <BottomNavigationItem color="accent">
          <HomeIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem color="accent" active>
          <WarningsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem color="accent">
          <StaticsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
      </BottomNavigation>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有颜色的导航项是否存在", async () => {
      const colors = ["primary", "secondary", "accent"];
      for (const color of colors) {
        const activeItem = canvasElement.querySelector(`.ui-text-${color}`);
        await expect(activeItem).toBeInTheDocument();
      }
    });
  },
};

export const StateColors: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      {["info", "success", "warning", "error"].map((color, index) => (
        <BottomNavigation {...args} key={`${color}-${index}`}>
          <BottomNavigationItem
            key={`${color}-item1`}
            color={color as BottomNavigationItemProps["color"]}
          >
            <HomeIcon className="ui-w-5 ui-h-5" key={`${color}-icon1`} />
          </BottomNavigationItem>
          <BottomNavigationItem
            key={`${color}-item2`}
            color={color as BottomNavigationItemProps["color"]}
            active
          >
            <WarningsIcon className="ui-w-5 ui-h-5" key={`${color}-icon2`} />
          </BottomNavigationItem>
          <BottomNavigationItem
            key={`${color}-item3`}
            color={color as BottomNavigationItemProps["color"]}
          >
            <StaticsIcon className="ui-w-5 ui-h-5" key={`${color}-icon3`} />
          </BottomNavigationItem>
        </BottomNavigation>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有状态颜色的导航项是否存在", async () => {
      const colors = ["info", "success", "warning", "error"];
      for (const color of colors) {
        const activeItem = canvasElement.querySelector(`.ui-text-${color}`);
        await expect(activeItem).toBeInTheDocument();
      }
    });
  },
};

export const WithTitle: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <BottomNavigation {...args}>
      <BottomNavigationItem>
        <HomeIcon className="ui-w-5 ui-h-5" />
        <BottomNavigationLabel>Home</BottomNavigationLabel>
      </BottomNavigationItem>
      <BottomNavigationItem active>
        <WarningsIcon className="ui-w-5 ui-h-5" />
        <BottomNavigationLabel>Warnings</BottomNavigationLabel>
      </BottomNavigationItem>
      <BottomNavigationItem>
        <StaticsIcon className="ui-w-5 ui-h-5" />
        <BottomNavigationLabel>Statistics</BottomNavigationLabel>
      </BottomNavigationItem>
    </BottomNavigation>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证导航标签title是否存在", async () => {
      const labels = ["Home", "Warnings", "Statistics"];
      for (const label of labels) {
        const labelElement = within(canvasElement).getByText(label);
        await expect(labelElement).toBeInTheDocument();
      }
    });
  },
};

export const CustomColors: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <BottomNavigation {...args}>
      <BottomNavigationItem className="ui-bg-pink-200 ui-text-pink-600">
        <HomeIcon className="ui-w-5 ui-h-5" />
        <BottomNavigationLabel>Home</BottomNavigationLabel>
      </BottomNavigationItem>
      <BottomNavigationItem
        className="ui-active ui-border-blue-600 ui-bg-blue-200 ui-text-blue-600"
        active
      >
        <WarningsIcon className="ui-w-5 ui-h-5" />
        <BottomNavigationLabel>Warnings</BottomNavigationLabel>
      </BottomNavigationItem>
      <BottomNavigationItem className="ui-bg-teal-200 ui-text-teal-600">
        <StaticsIcon className="ui-w-5 ui-h-5" />
        <BottomNavigationLabel>Statistics</BottomNavigationLabel>
      </BottomNavigationItem>
    </BottomNavigation>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证自定义颜色的导航项是否存在", async () => {
      const customColors = ["pink-600", "blue-600", "teal-600"];
      for (const color of customColors) {
        const item = canvasElement.querySelector(`.ui-text-${color}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const Sizes: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      {["xs", "sm", "md", "lg"].map((size, index) => (
        <BottomNavigation
          {...args}
          key={`${size}-${index}`}
          size={size as BottomNavigationProps["size"]}
        >
          <BottomNavigationItem key={`${size}-item1`}>
            <HomeIcon className="ui-w-5 ui-h-5" key={`${size}-icon1`} />
          </BottomNavigationItem>
          <BottomNavigationItem active key={`${size}-item2`}>
            <WarningsIcon className="ui-w-5 ui-h-5" key={`${size}-icon2`} />
          </BottomNavigationItem>
          <BottomNavigationItem key={`${size}-item3`}>
            <StaticsIcon className="ui-w-5 ui-h-5" key={`${size}-icon3`} />
          </BottomNavigationItem>
        </BottomNavigation>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有尺寸的导航项是否存在", async () => {
      const sizes = ["xs", "sm", "md", "lg"];
      for (const size of sizes) {
        const item = canvasElement.querySelector(`.ui-btm-nav-${size}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const Disabled: Story = {
  args: {
    className: "ui-relative",
  },
  render: (args: BottomNavigationProps) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      <BottomNavigation {...args}>
        <BottomNavigationItem>
          <HomeIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem disabled>
          <WarningsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
        <BottomNavigationItem>
          <StaticsIcon className="ui-w-5 ui-h-5" />
        </BottomNavigationItem>
      </BottomNavigation>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证禁用状态的导航项是否存在", async () => {
      const disabledItem = canvasElement.querySelector(".ui-disabled");
      await expect(disabledItem).toBeInTheDocument();
    });
  },
};

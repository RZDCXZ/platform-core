import type { Meta, StoryObj } from "@storybook/react";
import { expect } from "@storybook/test";
import BottomNavigationItem from "./bottom-navigation-item";
import BottomNavigationLabel from "./bottom-navigation-label";
import BottomNavigation from "./bottom-navigation";

const meta = {
  title: "Components/BottomNavigationItem",
  component: BottomNavigationItem,
  parameters: {
    docs: {
      description: {
        component: "底部导航项组件，用于底部导航栏中的单个导航项。",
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
      description: "导航项的颜色",
      table: {
        type: {
          summary:
            "neutral | primary | secondary | accent | info | success | warning | error",
        },
      },
    },
    active: {
      control: "boolean",
      description: "是否激活状态",
      type: "boolean",
    },
    disabled: {
      control: "boolean",
      description: "是否禁用状态",
      type: "boolean",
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
  },
} satisfies Meta<typeof BottomNavigationItem>;

export default meta;
type Story = StoryObj<typeof BottomNavigationItem>;

const HomeIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="ui-h-5 ui-w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="m3 12 2-2m0 0 7-7 7 7M5 10v10a1 1 0 0 0 1 1h3m10-11 2 2m-2-2v10a1 1 0 0 1-1 1h-3m-6 0a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1m-6 0h6"
    />
  </svg>
);

export const Default: Story = {
  args: {
    color: "primary",
    active: true,
  },
  render: (args) => (
    <BottomNavigation className="ui-relative">
      <BottomNavigationItem {...args}>
        <HomeIcon />
        <BottomNavigationLabel>Home</BottomNavigationLabel>
      </BottomNavigationItem>
      <BottomNavigationItem>
        <HomeIcon />
        <BottomNavigationLabel>Home</BottomNavigationLabel>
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

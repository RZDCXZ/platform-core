import type { Meta, StoryObj } from "@storybook/react";
import { within, expect } from "@storybook/test";
import BottomNavigationLabel from "./bottom-navigation-label";
import BottomNavigationItem from "./bottom-navigation-item";
import BottomNavigation from "./bottom-navigation";

const meta = {
  title: "Components/BottomNavigationLabel",
  component: BottomNavigationLabel,
  parameters: {
    docs: {
      description: {
        component: "底部导航标签组件，用于显示底部导航项的标签。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
    children: {
      control: false,
      description: "标签内容",
      table: {
        type: { summary: "ReactNode" },
      },
    },
  },
} satisfies Meta<typeof BottomNavigationLabel>;

export default meta;
type Story = StoryObj<typeof BottomNavigationLabel>;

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
    children: "Home",
  },
  render: (args) => (
    <BottomNavigation className="ui-relative">
      <BottomNavigationItem>
        <HomeIcon />
        <BottomNavigationLabel {...args}>Home</BottomNavigationLabel>
      </BottomNavigationItem>
    </BottomNavigation>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证导航标签是否存在", async () => {
      const label = within(canvasElement).getByText("Home");
      await expect(label).toBeInTheDocument();
    });
  },
};

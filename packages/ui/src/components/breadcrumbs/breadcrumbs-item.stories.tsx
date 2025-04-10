import type { Meta, StoryObj } from "@storybook/react";
import BreadcrumbsItem from "./breadcrumbs-item";
import Breadcrumbs from "./breadcrumbs";
import { expect } from "@storybook/test";

const meta = {
  title: "Components/BreadcrumbsItem",
  component: BreadcrumbsItem,
  parameters: {
    docs: {
      description: {
        component: "面包屑导航项组件，用于显示单个导航链接。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    href: {
      control: "text",
      description: "链接地址",
      type: "string",
    },
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
    children: {
      description: "导航项内容",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof BreadcrumbsItem>;

export const Default: Story = {
  args: {
    href: "",
    children: "Documents",
  },
  render: (args) => (
    <Breadcrumbs>
      <BreadcrumbsItem {...args} />
    </Breadcrumbs>
  ),

  play: async ({ canvasElement, step }) => {
    await step("显示单个导航链接", async () => {
      const breadcrumbItem = canvasElement.querySelector(".ui-breadcrumbs");
      await expect(breadcrumbItem).toBeInTheDocument();

    });
  },
};

import type { Meta, StoryObj } from "@storybook/react";
import Breadcrumbs, { BreadcrumbsProps } from "./breadcrumbs";
import BreadcrumbsItem from "./breadcrumbs-item";
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
} from "../dropdown";
import { SVGProps } from "react";
import { expect, within } from "@storybook/test";

const HomeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
      <path d="m3 9l9-7l9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <path d="M9 22V12h6v10" />
    </g>
  </svg>
);

const ChartIcon = (props: SVGProps<SVGSVGElement>) => (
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
      d="M3 3v18h18m-3-4V9m-5 8V5M8 17v-3"
    />
  </svg>
);

const ElementIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7l8.7 5l8.7-5M12 22V12" />
    </g>
  </svg>
);

const ComponentsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <g strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
      <path d="m16.02 12l5.48 3.13a1 1 0 0 1 0 1.74L13 21.74a2 2 0 0 1-2 0l-8.5-4.87a1 1 0 0 1 0-1.74L7.98 12" />
      <path d="M13 13.74a2 2 0 0 1-2 0L2.5 8.87a1 1 0 0 1 0-1.74L11 2.26a2 2 0 0 1 2 0l8.5 4.87a1 1 0 0 1 0 1.74Z" />
    </g>
  </svg>
);

const meta = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  subcomponents: { BreadcrumbsItem },
  parameters: {
    docs: {
      description: {
        component: "面包屑导航组件，用于显示当前页面在网站层级结构中的位置。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    children: {
      description: "导航项内容",
      control: false,
      table: {
        type: { summary: "ReactNode" },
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
    innerProps: {
      description: "内部 ul 元素的 HTML 属性",
      control: "object",
      table: {
        type: { summary: "HTMLAttributes<HTMLUListElement>" },
      },
    },
    innerRef: {
      description: "内部 ul 元素的 DOM 引用",
      control: false,
      table: {
        type: { summary: "Ref<HTMLUListElement>" },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Breadcrumbs>;

export const Default: Story = {
  args: {},
  argTypes: {
    // @ts-ignore
    "BreadcrumbsItem.href": {
      control: "text",
      description: "链接地址",
      type: "string",
      table: {
        category: "Item",
      },
    },
  },
  render: (args) => {
    // @ts-ignore
    const { "BreadcrumbsItem.href": href, ...breadcrumbsProps } = args;
    const breadcrumbsItemProps = { href: href || "" };
    return (
      <Breadcrumbs {...breadcrumbsProps}>
        <BreadcrumbsItem {...breadcrumbsItemProps}>Home</BreadcrumbsItem>
        <BreadcrumbsItem {...breadcrumbsItemProps}>Documents</BreadcrumbsItem>
        <BreadcrumbsItem {...breadcrumbsItemProps}>
          Add Document
        </BreadcrumbsItem>
      </Breadcrumbs>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证默认面包屑导航", async () => {
      const breadcrumbItem = canvasElement.querySelector(".ui-breadcrumbs");
      await expect(breadcrumbItem).toBeInTheDocument();
    });
  },
};

export const WithIcons: Story = {
  args: {},
  render: (args) => (
    <Breadcrumbs {...args}>
      <BreadcrumbsItem href="">
        <HomeIcon className="ui-me-2 ui-size-3.5" />
        Home
      </BreadcrumbsItem>
      <BreadcrumbsItem href="">
        <HomeIcon className="ui-me-2 ui-size-3.5" />
        UI
      </BreadcrumbsItem>
      <BreadcrumbsItem href="">
        <ChartIcon className="ui-me-2 ui-size-3.5" />
        Charts
      </BreadcrumbsItem>
    </Breadcrumbs>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带图标的面包屑导航", async () => {
      const canvas = within(canvasElement);

      // 验证每个 BreadcrumbsItem 元素是否存在
      const homeItem = canvas.getByText("Home");
      const uiItem = canvas.getByText("UI");
      const chartsItem = canvas.getByText("Charts");

      // 验证每个 BreadcrumbsItem 元素是否包含图标
      const homeIcon = homeItem.querySelector("svg");
      const uiIcon = uiItem.querySelector("svg");
      const chartsIcon = chartsItem.querySelector("svg");

      await expect(homeIcon).toBeInTheDocument();
      await expect(uiIcon).toBeInTheDocument();
      await expect(chartsIcon).toBeInTheDocument();
    });
  },
};

export const WithDropdown: Story = {
  args: {},
  parameters: {
    docs: {
      story: {
        height: "150px",
      },
    },
  },
  render: (args) => (
    <Breadcrumbs {...args} className="ui-overflow-x-visible">
      <BreadcrumbsItem href="">
        <HomeIcon className="ui-me-2 ui-size-3.5" />
        Home
      </BreadcrumbsItem>
      <BreadcrumbsItem>
        <Dropdown>
          <DropdownToggle button={false}>
            <div className="ui-cursor-pointer ui-rounded ui-bg-base-200 ui-px-3 ui-py-0 ui-transition-all hover:ui-bg-base-300">
              •••
            </div>
          </DropdownToggle>
          <DropdownMenu className="ui-w-52">
            <DropdownItem>
              <ElementIcon className="ui-size-4" />
              <span>Element</span>
            </DropdownItem>
            <DropdownItem>
              <ComponentsIcon className="ui-size-4" />
              <span>Components</span>
            </DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </BreadcrumbsItem>
      <BreadcrumbsItem href="">
        <ChartIcon className="ui-me-2 ui-size-3.5" />
        Charts
      </BreadcrumbsItem>
    </Breadcrumbs>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带下拉菜单的面包屑导航", async () => {
      const disabledItem = canvasElement.querySelector(".ui-dropdown");
      await expect(disabledItem).toBeInTheDocument();
    });
  },
};

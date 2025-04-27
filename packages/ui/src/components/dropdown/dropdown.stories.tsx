import { Meta, StoryFn, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import Dropdown, { DropdownProps } from "./dropdown";
import DropdownToggle from "./dropdown-toggle";
import DropdownMenu from "./dropdown-menu";
import DropdownItem from "./dropdown-item";
import { CardBody, CardTitle } from "../card";
import { Info } from "../icons";
import DropdownSummary from "./dropdown-summary";
import DropdownDetails from "./dropdown-details";

const meta = {
  title: "Components/Dropdown",
  component: Dropdown,
  subcomponents: {
    DropdownToggle,
    DropdownMenu,
    DropdownItem,
    DropdownSummary,
    DropdownDetails,
  },
  parameters: {
    docs: {
      description: {
        component: "下拉菜单组件，用于显示一个可切换的内容面板。",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story: StoryFn) => (
      <div className="ui-h-[400px] ui-w-full ui-bg-base-200 ui-rounded-box ui-p-4 ui-flex ui-items-center ui-justify-center">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    horizontal: {
      control: "select",
      options: ["left", "right"],
      description: "水平方向的位置",
    },
    vertical: {
      control: "select",
      options: ["top", "bottom"],
      description: "垂直方向的位置",
    },
    end: {
      control: "boolean",
      description: "是否右对齐",
    },
    hover: {
      control: "boolean",
      description: "是否悬停时触发",
    },
    open: {
      control: "boolean",
      description: "是否打开",
    },
  },
};

export default meta;

type Story = StoryObj<DropdownProps>;

// 基础用法
export const Default: Story = {
  args: {
    hover: false,
    open: false,
    end: false,
  },
  render: (args) => (
    <Dropdown {...args}>
      <DropdownToggle key="toggle">Click</DropdownToggle>
      <DropdownMenu key="menu" className="ui-w-52">
        <DropdownItem key="item-1" anchor={false}>
          <div>Item 1</div>
        </DropdownItem>
        <DropdownItem key="item-2" anchor={false}>
          <div>Item 2</div>
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("初始状态下菜单应该是关闭的", async () => {
      const dropdownMenu = canvasElement.querySelector(".ui-dropdown-content");
      await expect(dropdownMenu).not.toBeVisible();
    });

    await step("点击触发器后应该显示菜单", async () => {
      const trigger = canvas.getByText("Click");
      await userEvent.click(trigger);

      await waitFor(() => {
        const dropdownMenu = canvasElement.querySelector(
          ".ui-dropdown-content",
        );
        expect(dropdownMenu).toBeVisible();
      });

      const menuItems = canvas.getAllByText(/Item \d/);
      expect(menuItems).toHaveLength(2);
    });

    await step("点击外部应该关闭菜单", async () => {
      await userEvent.click(canvasElement);

      await waitFor(() => {
        const dropdownMenu = canvasElement.querySelector(
          ".ui-dropdown-content",
        );
        expect(dropdownMenu).not.toBeVisible();
      });
    });
  },
};

// 作为卡片
export const AsCard: Story = {
  args: {
    hover: false,
    open: false,
    end: false,
  },
  render: (args) => (
    <Dropdown {...args}>
      <DropdownToggle key="toggle">Click</DropdownToggle>
      <DropdownMenu
        key="menu"
        className="ui-card ui-card-compact ui-m-1 ui-w-64 ui-bg-primary ui-p-2 ui-text-primary-content ui-shadow"
      >
        <CardBody>
          <CardTitle tag="h3">Card title!</CardTitle>
          <p>you can use any element as a dropdown</p>
        </CardBody>
      </DropdownMenu>
    </Dropdown>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("点击触发器后应该显示卡片式菜单", async () => {
      const trigger = canvas.getByText("Click");
      await userEvent.click(trigger);

      await waitFor(() => {
        const cardTitle = canvas.getByText("Card title!");
        expect(cardTitle).toBeVisible();

        const cardContent = canvas.getByText(
          "you can use any element as a dropdown",
        );
        expect(cardContent).toBeVisible();
      });
    });
  },
};

// 位置
export const Position: Story = {
  args: {
    hover: false,
    open: false,
    end: false,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-4">
      <Dropdown {...args} vertical="top">
        <DropdownToggle key="toggle">Top</DropdownToggle>
        <DropdownMenu key="menu" className="ui-w-52">
          <DropdownItem key="top-item-1" anchor={false}>
            <div>Item 1</div>
          </DropdownItem>
          <DropdownItem key="top-item-2" anchor={false}>
            <div>Item 2</div>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>

      <Dropdown {...args} vertical="bottom">
        <DropdownToggle key="toggle">Bottom</DropdownToggle>
        <DropdownMenu key="menu" className="ui-w-52">
          <DropdownItem key="bottom-item-1" anchor={false}>
            <div>Item 1</div>
          </DropdownItem>
          <DropdownItem key="bottom-item-2" anchor={false}>
            <div>Item 2</div>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>

      <Dropdown {...args} horizontal="left">
        <DropdownToggle key="toggle">Left</DropdownToggle>
        <DropdownMenu key="menu" className="ui-w-52">
          <DropdownItem key="left-item-1" anchor={false}>
            <div>Item 1</div>
          </DropdownItem>
          <DropdownItem key="left-item-2" anchor={false}>
            <div>Item 2</div>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>

      <Dropdown {...args} horizontal="right">
        <DropdownToggle key="toggle">Right</DropdownToggle>
        <DropdownMenu key="menu" className="ui-w-52">
          <DropdownItem key="right-item-1" anchor={false}>
            <div>Item 1</div>
          </DropdownItem>
          <DropdownItem key="right-item-2" anchor={false}>
            <div>Item 2</div>
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("测试不同位置的下拉菜单", async () => {
      const positions = ["Top", "Bottom", "Left", "Right"];

      for (const position of positions) {
        const trigger = canvas.getByText(position);
        await userEvent.click(trigger);

        await waitFor(() => {
          const menuElements = canvas.getAllByRole("menu");
          expect(menuElements.length).toBeGreaterThan(0);

          const items = within(menuElements[0]).getAllByText(/Item \d/);
          expect(items).toHaveLength(2);
        });

        await userEvent.click(canvasElement);
      }
    });
  },
};

// 颜色
export const Colors: Story = {
  args: {
    hover: false,
    open: false,
    end: false,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-4">
      {["primary", "secondary", "success", "info", "warning", "error"].map(
        (color) => (
          <Dropdown {...args} key={color}>
            <DropdownToggle key="toggle" color={color as any}>
              {color}
            </DropdownToggle>
            <DropdownMenu key="menu" className="ui-w-52">
              <DropdownItem key={`${color}-item-1`} anchor={false}>
                <div>Item 1</div>
              </DropdownItem>
              <DropdownItem key={`${color}-item-2`} anchor={false}>
                <div>Item 2</div>
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
        ),
      )}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证不同颜色的下拉菜单触发器", async () => {
      const colors = [
        "primary",
        "secondary",
        "success",
        "info",
        "warning",
        "error",
      ];
      const colorButtons = colors.map((color) => canvas.getByText(color));

      expect(colorButtons.length).toBe(6);

      await userEvent.click(colorButtons[0]);

      await waitFor(() => {
        const menuElements = canvas.getAllByRole("menu");
        expect(menuElements.length).toBeGreaterThan(0);

        const items = within(menuElements[0]).getAllByText(/Item \d/);
        expect(items).toHaveLength(2);
      });
    });
  },
};

// 文本中的下拉菜单
export const InText: Story = {
  args: {
    hover: false,
    open: false,
    end: false,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center">
      <span className="ui-text-sm/none">
        A normal text and a helper dropdown
      </span>
      <Dropdown {...args}>
        <DropdownToggle
          key="toggle"
          button={false}
          className="ui-btn ui-btn-circle ui-btn-ghost ui-btn-xs"
        >
          <Info className="ui-size-4" />
        </DropdownToggle>
        <DropdownMenu
          key="menu"
          className="ui-card ui-compact ui-w-64 ui-rounded-box ui-bg-base-100 !ui-p-0 ui-shadow"
        >
          <CardBody>
            <CardTitle tag="h2">You needed more info?</CardTitle>
            <p>Here is a description!</p>
          </CardBody>
        </DropdownMenu>
      </Dropdown>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("测试文本内的图标触发下拉菜单", async () => {
      const textElement = canvas.getByText(
        "A normal text and a helper dropdown",
      );
      expect(textElement).toBeInTheDocument();

      const infoIcon = canvasElement.querySelector(".ui-btn-circle");
      expect(infoIcon).toBeInTheDocument();

      if (!infoIcon) {
        throw new Error("Info icon not found");
      }

      await userEvent.click(infoIcon);

      await waitFor(() => {
        const infoTitle = canvas.getByText("You needed more info?");
        expect(infoTitle).toBeVisible();

        const infoDescription = canvas.getByText("Here is a description!");
        expect(infoDescription).toBeVisible();
      });
    });
  },
};

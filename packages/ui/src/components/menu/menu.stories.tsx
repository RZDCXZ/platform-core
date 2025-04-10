import type { StoryObj } from "@storybook/react";
import { Menu, MenuItem, MenuTitle, MenuDetails } from "./index";
import { BarChart3, Home, Info } from "../icons";
import { userEvent, within, expect, waitFor } from "@storybook/test";

const meta = {
  title: "Components/Menu",
  component: Menu,
  parameters: {
    docs: {
      description: {
        component: "菜单组件用于显示一组选项列表。",
      },
    },
  },
  argTypes: {
    vertical: {
      control: "boolean",
      description: "垂直菜单（默认）",
    },
    horizontal: {
      control: "boolean",
      description: "水平菜单",
    },
    responsive: {
      control: "boolean",
      description: "响应式菜单",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
      description: "菜单大小",
    },
    dataTheme: {
      control: "text",
      table: {
        type: { summary: "string" },
      },
      description: "自定义主题",
    },
  },
  tags: ["autodocs"],
  subcomponents: { MenuItem, MenuTitle, MenuDetails },
};

export default meta;
type Story = StoryObj<typeof Menu>;

export const Default: Story = {
  args: {
    className: "ui-w-48 ui-rounded ui-bg-base-200",
  },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>
        <a aria-label="Menu item link">Item 1</a>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">Item 2</a>
      </MenuItem>
      <MenuItem disabled>
        <a aria-label="Menu item link">Item 3</a>
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证基本菜单项", async () => {
      const canvas = within(canvasElement);
      const menuItems = canvas.getAllByRole("listitem");
      
      // 验证菜单项数量
      await expect(menuItems.length).toBe(3);
      
      // 验证禁用状态
      const disabledItem = menuItems[2];
      await expect(disabledItem).toHaveClass("ui-disabled");
    });
  },
};

export const Icons: Story = {
  args: {
    className: "ui-w-fit ui-rounded ui-bg-base-200",
  },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>
        <a aria-label="Menu item link">
          <Home className="ui-size-5" />
        </a>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">
          <Info className="ui-size-5" />
        </a>
      </MenuItem>
      <MenuItem disabled>
        <a aria-label="Menu item link">
          <BarChart3 className="ui-size-5" />
        </a>
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证图标菜单项", async () => {
      const canvas = within(canvasElement);
      const menuItems = canvas.getAllByRole("listitem");
      
      // 验证菜单项数量
      await expect(menuItems.length).toBe(3);
      
      // 验证每个菜单项都包含SVG图标
      for (let i = 0; i < menuItems.length; i++) {
        const svg = within(menuItems[i]).queryByRole("img", { hidden: true }) || 
                    menuItems[i].querySelector("svg");
        await expect(svg).toBeTruthy();
      }
    });
  },
};

export const Horizontal: Story = {
  args: {
    className: "ui-rounded ui-bg-base-200",
    horizontal: true,
  },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>
        <a aria-label="Menu item link">Item 1</a>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">Item 2</a>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">Item 3</a>
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证水平菜单", async () => {
      const menu = canvasElement.querySelector(".ui-menu");
      await expect(menu).toHaveClass("ui-menu-horizontal");
      
      // 验证水平菜单项的布局
      const menuItems = within(canvasElement).getAllByRole("listitem");
      const firstItemRect = menuItems[0].getBoundingClientRect();
      const secondItemRect = menuItems[1].getBoundingClientRect();
      
      // 在水平菜单中，第二个项目应该位于第一个项目的右侧
      await expect(secondItemRect.left).toBeGreaterThan(firstItemRect.left);
    });
  },
};

export const HorizontalIcons: Story = {
  args: {
    className: "ui-w-fit ui-rounded ui-bg-base-200",
    horizontal: true,
  },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>
        <a aria-label="Menu item link">
          <Home className="ui-size-5" />
        </a>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">
          <Info className="ui-size-5" />
        </a>
      </MenuItem>
      <MenuItem disabled>
        <a aria-label="Menu item link">
          <BarChart3 className="ui-size-5" />
        </a>
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证水平图标菜单", async () => {
      const menu = canvasElement.querySelector(".ui-menu");
      await expect(menu).toHaveClass("ui-menu-horizontal");
      
      // 验证菜单项都包含图标
      const menuItems = within(canvasElement).getAllByRole("listitem");
      for (let i = 0; i < menuItems.length; i++) {
        const svg = within(menuItems[i]).queryByRole("img", { hidden: true }) || 
                    menuItems[i].querySelector("svg");
        await expect(svg).toBeTruthy();
      }
    });
  },
};

export const WithTitle: Story = {
  args: {
    className: "ui-w-48 ui-rounded ui-bg-base-200",
  },
  render: (args) => (
    <Menu {...args}>
      <MenuTitle>Title</MenuTitle>
      <MenuItem>
        <a aria-label="Menu item link">Item 1</a>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">Item 2</a>
      </MenuItem>
      <MenuItem disabled>
        <a aria-label="Menu item link">Item 3</a>
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带标题的菜单", async () => {
      const canvas = within(canvasElement);
      const menuItems = canvas.getAllByRole("listitem");
      
      // 验证菜单项数量（包括标题）
      await expect(menuItems.length).toBe(4);
      
      // 验证标题内容
      const titleItem = menuItems[0];
      await expect(titleItem).toHaveClass("ui-menu-title");
      await expect(titleItem.textContent).toBe("Title");
    });
  },
};

export const SubMenu: Story = {
  args: {
    className: "ui-w-56 ui-rounded ui-bg-base-200",
  },
  render: (args) => (
    <Menu {...args}>
      <MenuItem>
        <a aria-label="Menu item link">Item 1</a>
      </MenuItem>
      <MenuItem>
        <MenuDetails open={true} label="Level 2">
          <MenuItem>
            <a aria-label="Menu item link">Level 2 item 1</a>
          </MenuItem>
          <MenuItem>
            <a aria-label="Menu item link">Level 2 item 2</a>
          </MenuItem>
          <MenuItem>
            <MenuDetails open={true} label="Level 3">
              <MenuItem>
                <a aria-label="Menu item link">Level 3 item 1</a>
              </MenuItem>
              <MenuItem>
                <a aria-label="Menu item link">Level 3 item 2</a>
              </MenuItem>
            </MenuDetails>
          </MenuItem>
        </MenuDetails>
      </MenuItem>
      <MenuItem>
        <a aria-label="Menu item link">Item 3</a>
      </MenuItem>
    </Menu>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证子菜单结构", async () => {
      const details = canvasElement.querySelectorAll("details");
      
      // 验证子菜单数量
      await expect(details.length).toBe(2);
      
      // 验证子菜单是否默认打开
      for (let i = 0; i < details.length; i++) {
        await expect(details[i]).toHaveAttribute("open");
      }
    });
    
    await step("测试子菜单交互", async () => {
      const details = canvasElement.querySelectorAll("details");
      const firstSubMenuSummary = details[0].querySelector("summary");
      
      // 点击关闭子菜单
      await userEvent.click(firstSubMenuSummary!);
      await waitFor(() => {
        expect(details[0]).not.toHaveAttribute("open");
      });
      
      // 再次点击打开子菜单
      await userEvent.click(firstSubMenuSummary!);
      await waitFor(() => {
        expect(details[0]).toHaveAttribute("open");
      });
    });
  },
};

export const HorizontalSubMenu: Story = {
  args: {
    className: "ui-rounded ui-bg-base-200",
    horizontal: true,
  },
  render: (args) => (
    <div className="ui-h-64">
      <Menu {...args}>
        <MenuItem>
          <a aria-label="Menu item link">Item 1</a>
        </MenuItem>
        <MenuItem>
          <MenuDetails open={true} label="Level 2">
            <MenuItem>
              <a aria-label="Menu item link">Level 2 item 1</a>
            </MenuItem>
            <MenuItem>
              <a aria-label="Menu item link">Level 2 item 2</a>
            </MenuItem>
            <MenuItem>
              <MenuDetails open={true} label="Level 3" className="ui-w-48">
                <MenuItem>
                  <a aria-label="Menu item link">Level 3 item 1</a>
                </MenuItem>
                <MenuItem>
                  <a aria-label="Menu item link">Level 3 item 2</a>
                </MenuItem>
              </MenuDetails>
            </MenuItem>
          </MenuDetails>
        </MenuItem>
        <MenuItem>
          <a aria-label="Menu item link">Item 3</a>
        </MenuItem>
      </Menu>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证水平子菜单结构", async () => {
      const menu = canvasElement.querySelector(".ui-menu");
      await expect(menu).toHaveClass("ui-menu-horizontal");
      
      const details = canvasElement.querySelectorAll("details");
      
      // 验证子菜单数量
      await expect(details.length).toBe(2);
      
      // 验证子菜单是否默认打开
      for (let i = 0; i < details.length; i++) {
        await expect(details[i]).toHaveAttribute("open");
      }
    });
    
    await step("测试水平子菜单交互", async () => {
      const level2Details = canvasElement.querySelectorAll("details")[0];
      const level2Summary = level2Details.querySelector("summary");
      
      // 点击关闭 Level 2 子菜单
      await userEvent.click(level2Summary!);
      await waitFor(() => {
        expect(level2Details).not.toHaveAttribute("open");
      });
      
      // 再次点击打开 Level 2 子菜单
      await userEvent.click(level2Summary!);
      await waitFor(() => {
        expect(level2Details).toHaveAttribute("open");
      });
    });
  },
};

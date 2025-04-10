import type { StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import {
  Navbar,
  NavbarStart,
  NavbarCenter,
  NavbarEnd,
  NavbarSection,
} from "./index";
import { Button } from "../button";
import { Menu, MenuDetails, MenuItem } from "../menu";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
} from "../dropdown";
import { Badge } from "../badge";
import { Indicator, IndicatorItem } from "../indicator";
import { Card, CardActions, CardBody } from "../card";

const meta = {
  title: "Components/Navbar",
  component: Navbar,
  parameters: {
    docs: {
      description: {
        component: "导航栏组件，用于在页面顶部显示导航菜单。",
      },
    },
  },
  argTypes: {
    dataTheme: {
      control: "text",
      table: {
        type: { summary: "string" },
      },
      description: "主题",
    },
  },
  tags: ["autodocs"],
  subcomponents: { NavbarStart, NavbarCenter, NavbarEnd, NavbarSection },
};

export default meta;
type Story = StoryObj<typeof Navbar>;

export const Default: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  render: (args) => (
    <Navbar {...args}>
      <Button color="ghost" className="ui-text-xl">
        daisyUI
      </Button>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("渲染基本导航栏", async () => {
      const canvas = within(canvasElement);
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证按钮是否渲染
      const button = canvas.getByRole("button", { name: /daisyUI/i });
      await expect(button).toBeInTheDocument();
    });
  },
};

const MenuDotsIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
    />
  </svg>
);

const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M4 6h16M4 12h16M4 18h16"
    />
  </svg>
);

const MenuDropdownIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M4 6h16M4 12h16M4 18h7"
    />
  </svg>
);

const MenuListIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M4 6h16M4 12h8m-8 6h16"
    />
  </svg>
);

const CartIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
    />
  </svg>
);

const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

const NotificationIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
    />
  </svg>
);

export const WithTitleAndIcon: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  render: (args) => (
    <Navbar {...args}>
      <div className="ui-flex-1">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </div>
      <div className="ui-flex-none">
        <Button color="ghost" shape="square">
          <MenuDotsIcon className="ui-inline-block ui-h-5 ui-w-5 ui-stroke-current" />
        </Button>
      </div>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证标题和图标共存", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证按钮是否渲染
      const titleButton = canvas.getByRole("button", { name: /daisyUI/i });
      await expect(titleButton).toBeInTheDocument();
      
      // 验证图标按钮是否渲染
      const buttons = canvas.getAllByRole("button");
      await expect(buttons.length).toBe(2);
    });
  },
};

export const WithStartEndIcons: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  render: (args) => (
    <Navbar {...args}>
      <div className="ui-flex-none">
        <Button color="ghost" shape="square">
          <MenuIcon className="ui-inline-block ui-h-5 ui-w-5 ui-stroke-current" />
        </Button>
      </div>
      <div className="ui-flex-1">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </div>
      <div className="ui-flex-none">
        <Button color="ghost" shape="square">
          <MenuDotsIcon className="ui-inline-block ui-h-5 ui-w-5 ui-stroke-current" />
        </Button>
      </div>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证两端图标布局", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证按钮数量
      const buttons = canvas.getAllByRole("button");
      await expect(buttons.length).toBe(3);
      
      // 验证中间按钮是标题
      await expect(buttons[1]).toHaveTextContent("daisyUI");
      
      // 验证两端按钮是图标按钮
      await expect(buttons[0]).toHaveClass("ui-btn-square");
      await expect(buttons[2]).toHaveClass("ui-btn-square");
    });
  },
};

export const WithMenuAndSubmenu: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  parameters: {
    docs: {
      story: {
        height: "200px",
      },
    },
  },
  render: (args) => (
    <Navbar {...args}>
      <div className="ui-flex-1">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </div>
      <div className="ui-flex-none">
        <Menu horizontal className="ui-px-1 ui-bg-base-100">
          <MenuItem>
            <a aria-label="Menu item link">Link</a>
          </MenuItem>
          <MenuItem>
            <MenuDetails label="Parent">
              <MenuItem>
                <a aria-label="Menu item link">Link 1</a>
              </MenuItem>
              <MenuItem>
                <a aria-label="Menu item link">Link 2</a>
              </MenuItem>
            </MenuDetails>
          </MenuItem>
        </Menu>
      </div>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证菜单和子菜单", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证菜单项是否存在
      const menuItem = canvas.getByText("Link");
      await expect(menuItem).toBeInTheDocument();
      
      // 验证父菜单项
      const parentMenuItem = canvas.getByText("Parent");
      await expect(parentMenuItem).toBeInTheDocument();
      
      // 验证子菜单
      const subMenuItem1 = canvas.getByText("Link 1");
      const subMenuItem2 = canvas.getByText("Link 2");
      await expect(subMenuItem1).toBeInTheDocument();
      await expect(subMenuItem2).toBeInTheDocument();
    });
  },
};

export const WithSearchAndDropdown: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  parameters: {
    docs: {
      story: {
        height: "200px",
      },
    },
  },
  render: (args) => (
    <Navbar {...args}>
      <div className="ui-flex-1">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </div>
      <div className="ui-flex-none ui-gap-2">
        <div className="ui-form-control">
          <input
            type="text"
            placeholder="Search"
            className="ui-input ui-input-bordered ui-w-24 md:ui-w-auto"
          />
        </div>
        <Dropdown end>
          <DropdownToggle
            button={false}
            className="ui-btn ui-btn-ghost ui-btn-circle ui-avatar"
          >
            <div className="ui-w-10 ui-rounded-full">
              <img
                alt="Avatar"
                src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
              />
            </div>
          </DropdownToggle>
          <DropdownMenu className="ui-mt-3 ui-w-52 ui-menu-sm">
            <DropdownItem className="ui-justify-between">
              Profile
              <Badge>New</Badge>
            </DropdownItem>
            <DropdownItem>Settings</DropdownItem>
            <DropdownItem>Logout</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证搜索框和下拉菜单", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证搜索框是否存在
      const searchInput = canvas.getByPlaceholderText("Search");
      await expect(searchInput).toBeInTheDocument();
      
      // 验证头像是否存在
      const avatar = canvas.getByAltText("Avatar");
      await expect(avatar).toBeInTheDocument();
      
      // 测试点击头像打开下拉菜单
      await userEvent.click(avatar);
      
      // 验证下拉菜单
      const profileItem = canvas.getByText("Profile");
      const settingsItem = canvas.getByText("Settings");
      const logoutItem = canvas.getByText("Logout");
      const badgeNew = canvas.getByText("New");
      
      await expect(profileItem).toBeInTheDocument();
      await expect(settingsItem).toBeInTheDocument();
      await expect(logoutItem).toBeInTheDocument();
      await expect(badgeNew).toBeInTheDocument();
    });
  },
};

export const WithIconIndicatorAndDropdown: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  parameters: {
    docs: {
      story: {
        height: "250px",
      },
    },
  },
  render: (args) => (
    <Navbar {...args}>
      <div className="ui-flex-1">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </div>
      <div className="ui-flex-none">
        <Dropdown end>
          <DropdownToggle
            button={false}
            className="ui-btn ui-btn-ghost ui-btn-circle"
          >
            <Indicator>
              <CartIcon className="ui-h-5 ui-w-5" />
              <IndicatorItem>
                <Badge size="sm">8</Badge>
              </IndicatorItem>
            </Indicator>
          </DropdownToggle>
          <DropdownMenu className="ui-card ui-card-compact ui-mt-3 ui-w-52 ui-p-0">
            <Card>
              <CardBody>
                <span className="ui-font-bold ui-text-lg">8 Items</span>
                <span className="ui-text-info">Subtotal: $999</span>
                <CardActions>
                  <Button color="primary" className="ui-btn-block">
                    View cart
                  </Button>
                </CardActions>
              </CardBody>
            </Card>
          </DropdownMenu>
        </Dropdown>

        <Dropdown end>
          <DropdownToggle
            button={false}
            className="ui-btn ui-btn-ghost ui-btn-circle ui-avatar"
          >
            <div className="ui-w-10 ui-rounded-full">
              <img
                alt="Avatar"
                src="https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"
              />
            </div>
          </DropdownToggle>
          <DropdownMenu className="ui-w-52">
            <DropdownItem className="ui-justify-between">
              Profile
              <Badge>New</Badge>
            </DropdownItem>
            <DropdownItem>Settings</DropdownItem>
            <DropdownItem>Logout</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </div>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带指示器的图标和下拉菜单", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证徽章指示器是否存在
      const badge = canvas.getByText("8");
      await expect(badge).toBeInTheDocument();
      
      // 验证头像是否存在
      const avatar = canvas.getByAltText("Avatar");
      await expect(avatar).toBeInTheDocument();
      
      // 测试点击购物车图标打开下拉菜单
      const cartButton = badge.closest("button") || badge.closest(".ui-btn");
      if (cartButton) {
        await userEvent.click(cartButton);
        
        // 等待下拉菜单显示并验证内容
        await waitFor(async () => {
          const itemsText = canvas.getByText("8 Items");
          const subtotalText = canvas.getByText("Subtotal: $999");
          const viewCartButton = canvas.getByText("View cart");
          
          await expect(itemsText).toBeInTheDocument();
          await expect(subtotalText).toBeInTheDocument();
          await expect(viewCartButton).toBeInTheDocument();
        });
      }
      
      // 测试点击头像打开用户下拉菜单
      await userEvent.click(avatar);
      
      // 等待下拉菜单显示并验证菜单项
      await waitFor(async () => {
        const profileItem = canvas.getByText("Profile");
        const settingsItem = canvas.getByText("Settings");
        const logoutItem = canvas.getByText("Logout");
        
        await expect(profileItem).toBeInTheDocument();
        await expect(settingsItem).toBeInTheDocument();
        await expect(logoutItem).toBeInTheDocument();
      });
    });
  },
};

export const WithDropdownAndCenterLogo: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  parameters: {
    docs: {
      story: {
        height: "250px",
      },
    },
  },
  render: (args) => (
    <Navbar {...args}>
      <NavbarStart>
        <Dropdown>
          <DropdownToggle
            button={false}
            className="ui-btn ui-btn-ghost ui-btn-circle"
          >
            <MenuDropdownIcon className="ui-h-5 ui-w-5" />
          </DropdownToggle>
          <DropdownMenu className="ui-w-52">
            <DropdownItem>Homepage</DropdownItem>
            <DropdownItem>Portfolio</DropdownItem>
            <DropdownItem>About</DropdownItem>
          </DropdownMenu>
        </Dropdown>
      </NavbarStart>
      <NavbarCenter>
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </NavbarCenter>
      <NavbarEnd>
        <Button color="ghost" shape="circle">
          <SearchIcon className="ui-h-5 ui-w-5" />
        </Button>
        <Button color="ghost" shape="circle">
          <Indicator>
            <NotificationIcon className="ui-h-5 ui-w-5" />
            <IndicatorItem>
              <Badge size="xs" color="primary"></Badge>
            </IndicatorItem>
          </Indicator>
        </Button>
      </NavbarEnd>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证中央Logo和两端功能布局", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏是否渲染
      const navbar = canvas.getByRole("navigation");
      await expect(navbar).toBeInTheDocument();
      
      // 验证中央Logo按钮
      const logoButton = canvas.getByRole("button", { name: /daisyUI/i });
      await expect(logoButton).toBeInTheDocument();
      
      // 验证区域分布
      const navbarStart = canvasElement.querySelector(".ui-navbar-start");
      const navbarCenter = canvasElement.querySelector(".ui-navbar-center");
      const navbarEnd = canvasElement.querySelector(".ui-navbar-end");
      
      await expect(navbarStart).toBeInTheDocument();
      await expect(navbarCenter).toBeInTheDocument();
      await expect(navbarEnd).toBeInTheDocument();
      
      // 验证左侧下拉菜单
      const homepageItem = canvas.getByText("Homepage");
      const portfolioItem = canvas.getByText("Portfolio");
      const aboutItem = canvas.getByText("About");
      
      await expect(homepageItem).toBeInTheDocument();
      await expect(portfolioItem).toBeInTheDocument();
      await expect(aboutItem).toBeInTheDocument();
    });
  },
};

export const ResponsiveWithDropdown: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl ui-rounded-box",
  },
  parameters: {
    docs: {
      description: {
        story: "响应式导航栏，在小屏幕上显示下拉菜单，在大屏幕上居中显示菜单",
      },
      story: {
        height: "250px",
      },
    },
  },
  render: (args) => (
    <Navbar {...args}>
      <NavbarStart>
        <Dropdown>
          <DropdownToggle
            button={false}
            className="ui-btn ui-btn-ghost lg:ui-hidden"
          >
            <MenuListIcon className="ui-h-5 ui-w-5" />
          </DropdownToggle>
          <DropdownMenu className="ui-menu ui-menu-sm ui-bg-base-100 ui-rounded-box ui-mt-3 ui-w-52 ui-p-2 ui-shadow">
            <MenuItem>
              <a aria-label="Menu item link">Item 1</a>
            </MenuItem>
            <MenuItem>
              <MenuDetails label="Parent" open={true}>
                <MenuItem>
                  <a aria-label="Menu item link" className="ui-w-40">
                    Submenu 1
                  </a>
                </MenuItem>
                <MenuItem>
                  <a aria-label="Menu item link" className="ui-w-40">
                    Submenu 2
                  </a>
                </MenuItem>
              </MenuDetails>
            </MenuItem>
            <MenuItem>
              <a aria-label="Menu item link">Item 3</a>
            </MenuItem>
          </DropdownMenu>
        </Dropdown>
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </NavbarStart>
      <NavbarCenter className="ui-hidden lg:ui-flex">
        <Menu horizontal className="ui-px-1">
          <MenuItem>
            <a aria-label="Menu item link">Item 1</a>
          </MenuItem>
          <MenuItem>
            <MenuDetails label="Parent">
              <MenuItem>
                <a aria-label="Menu item link" className="ui-w-40">
                  Submenu 1
                </a>
              </MenuItem>
              <MenuItem>
                <a aria-label="Menu item link" className="ui-w-40">
                  Submenu 2
                </a>
              </MenuItem>
            </MenuDetails>
          </MenuItem>
          <MenuItem>
            <a aria-label="Menu item link">Item 3</a>
          </MenuItem>
        </Menu>
      </NavbarCenter>
      <NavbarEnd>
        <Button>Button</Button>
      </NavbarEnd>
    </Navbar>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证响应式类名", async () => {
      // 验证移动端菜单按钮
      const mobileMenuToggle = canvasElement.querySelector("label.lg\\:ui-hidden");
      await expect(mobileMenuToggle).toBeInTheDocument();
      
      // 验证大屏幕导航中心的响应式类
      const desktopNavCenter = canvasElement.querySelector(".ui-hidden.lg\\:ui-flex");
      await expect(desktopNavCenter).toBeInTheDocument();
    });
  },
};

export const Colors: Story = {
  render: () => (
    <div className="ui-space-y-4">
      <Navbar className="ui-bg-neutral ui-text-neutral-content ui-rounded-box">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </Navbar>
      <Navbar className="ui-bg-base-300 ui-rounded-box">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </Navbar>
      <Navbar className="ui-bg-primary ui-text-primary-content ui-rounded-box">
        <Button color="ghost" className="ui-text-xl">
          daisyUI
        </Button>
      </Navbar>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同颜色的导航栏", async () => {
      const canvas = within(canvasElement);
      
      // 验证导航栏数量
      const navbars = canvasElement.querySelectorAll(".ui-navbar");
      await expect(navbars.length).toBe(3);
      
      // 验证三种不同颜色的导航栏
      const neutralNavbar = canvasElement.querySelector(".ui-bg-neutral");
      const baseNavbar = canvasElement.querySelector(".ui-bg-base-300");
      const primaryNavbar = canvasElement.querySelector(".ui-bg-primary");
      
      await expect(neutralNavbar).toBeInTheDocument();
      await expect(baseNavbar).toBeInTheDocument();
      await expect(primaryNavbar).toBeInTheDocument();
      
      // 验证按钮存在
      const buttons = canvas.getAllByRole("button", { name: /daisyUI/i });
      await expect(buttons.length).toBe(3);
    });
  },
};

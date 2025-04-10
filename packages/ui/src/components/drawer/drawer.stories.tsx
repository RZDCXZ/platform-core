import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import { useState, useEffect } from "react";
import Drawer, { DrawerProps } from "./drawer";
import { Button } from "../button";
import { Menu, MenuItem } from "../menu";

const meta: Meta<DrawerProps> = {
  title: "Components/Drawer",
  component: Drawer,
  parameters: {
    docs: {
      description: {
        component: "抽屉组件，用于在屏幕边缘显示隐藏的内容面板。",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="ui-h-[100vh] ui-w-full ui-bg-base-200 ui-rounded-box ui-p-4">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    end: {
      control: "boolean",
      description: "是否从右侧打开抽屉",
    },
    open: {
      control: "boolean",
      description: "是否打开抽屉",
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
    toggleClassName: {
      control: "text",
      description: "切换按钮的自定义类名",
    },
    contentClassName: {
      control: "text",
      description: "内容区域的自定义类名",
    },
    sideClassName: {
      control: "text",
      description: "侧边栏的自定义类名",
    },
    overlayClassName: {
      control: "text",
      description: "遮罩层的自定义类名",
    },
    onClickOverlay: {
      control: false,
      description: "点击遮罩层时触发的事件",
    },
  },
};

export default meta;

type Story = StoryObj<DrawerProps>;

// 基础用法
export const Default: Story = {
  args: {
    open: false,
    side: (
      <Menu className="ui-h-full ui-w-80 ui-bg-base-200 ui-p-4 ui-text-base-content">
        <MenuItem>
          <a>Sidebar Item 1</a>
        </MenuItem>
        <MenuItem>
          <a>Sidebar Item 2</a>
        </MenuItem>
      </Menu>
    ),
  },
  render: (args) => {
    const [visible, setVisible] = useState(args.open);

    useEffect(() => {
      setVisible(args.open);
    }, [args.open]);

    return (
      <Drawer {...args} open={visible} onClickOverlay={() => setVisible(false)}>
        <Button color="primary" onClick={() => setVisible(true)}>
          Open Drawer
        </Button>
      </Drawer>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始状态下抽屉应该是关闭的", async () => {
      // 检查抽屉元素是否存在但不可见
      const sideElement = canvasElement.querySelector(".ui-drawer-side");
      expect(sideElement).toBeTruthy();
      
      // 检查是否未勾选抽屉的 checkbox
      const drawerToggle = canvas.getByLabelText("Drawer handler");
      expect(drawerToggle).not.toBeChecked();
    });
    
    await step("点击按钮应该打开抽屉", async () => {
      // 点击打开抽屉按钮
      const openButton = canvas.getByText("Open Drawer");
      await userEvent.click(openButton);
      
      // 等待抽屉打开并检查 checkbox 是否被勾选
      await waitFor(() => {
        const drawerToggle = canvas.getByLabelText("Drawer handler");
        expect(drawerToggle).toBeChecked();
      });
      
      // 验证侧边栏内容是否可见
      const menuItem = canvas.getByText("Sidebar Item 1");
      expect(menuItem).toBeVisible();
    });
    
    await step("点击遮罩层应该关闭抽屉", async () => {
      // 点击遮罩层
      const overlay = canvasElement.querySelector(".ui-drawer-overlay");
      if (!overlay) {
        throw new Error("Overlay element not found");
      }
      await userEvent.click(overlay);
      
      // 等待抽屉关闭并检查 checkbox 是否未被勾选
      await waitFor(() => {
        const drawerToggle = canvas.getByLabelText("Drawer handler");
        expect(drawerToggle).not.toBeChecked();
      });
    });
  },
};

// 右侧抽屉
export const End: Story = {
  args: {
    open: false,
    end: true,
    sideClassName: "z-[50]",
    side: (
      <Menu className="ui-h-full ui-w-80 ui-bg-base-200 ui-p-4 ui-text-base-content">
        <MenuItem>
          <a>Sidebar Item 1</a>
        </MenuItem>
        <MenuItem>
          <a>Sidebar Item 2</a>
        </MenuItem>
      </Menu>
    ),
  },
  render: (args) => {
    const [visible, setVisible] = useState(args.open);

    useEffect(() => {
      setVisible(args.open);
    }, [args.open]);

    return (
      <Drawer {...args} open={visible} onClickOverlay={() => setVisible(false)}>
        <Button color="primary" onClick={() => setVisible(true)}>
          Right Drawer
        </Button>
      </Drawer>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始状态下右侧抽屉应该是关闭的", async () => {
      // 检查抽屉元素是否存在但不可见
      const drawer = canvasElement.querySelector(".ui-drawer");
      expect(drawer).toHaveClass("ui-drawer-end");
      
      // 检查是否未勾选抽屉的 checkbox
      const drawerToggle = canvas.getByLabelText("Drawer handler");
      expect(drawerToggle).not.toBeChecked();
    });
    
    await step("点击按钮应该打开右侧抽屉", async () => {
      // 点击打开抽屉按钮
      const openButton = canvas.getByText("Right Drawer");
      await userEvent.click(openButton);
      
      // 等待抽屉打开并检查 checkbox 是否被勾选
      await waitFor(() => {
        const drawerToggle = canvas.getByLabelText("Drawer handler");
        expect(drawerToggle).toBeChecked();
      });
      
      // 验证侧边栏内容是否可见
      const menuItem = canvas.getByText("Sidebar Item 1");
      expect(menuItem).toBeVisible();
    });
    
    await step("验证抽屉的位置是在右侧", async () => {
      // 检查抽屉的类名，确保它有 drawer-end 类
      const drawer = canvasElement.querySelector(".ui-drawer");
      expect(drawer).toHaveClass("ui-drawer-end");
    });
    
    await step("点击遮罩层应该关闭右侧抽屉", async () => {
      // 点击遮罩层
      const overlay = canvasElement.querySelector(".ui-drawer-overlay");
      if (!overlay) {
        throw new Error("Overlay element not found");
      }
      await userEvent.click(overlay);
      
      // 等待抽屉关闭并检查 checkbox 是否未被勾选
      await waitFor(() => {
        const drawerToggle = canvas.getByLabelText("Drawer handler");
        expect(drawerToggle).not.toBeChecked();
      });
    });
  },
};

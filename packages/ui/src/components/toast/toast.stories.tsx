import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Toast from "./toast";
import { Alert, Button } from "..";
import { userEvent, within, expect, waitFor } from "@storybook/test";

const meta = {
  title: "Components/Toast",
  component: Toast,
  parameters: {
    docs: {
      description: {
        component: "Toast 组件用于显示简短的消息通知，支持自定义位置和样式。",
      },
    },
  },
  argTypes: {
    horizontal: {
      description: "水平位置，可选值：start（左）、center（中）、end（右）",
      control: "select",
      options: ["start", "center", "end"],
      defaultValue: "end",
    },
    vertical: {
      description:
        "垂直位置，可选值：top（顶部）、middle（中部）、bottom（底部）",
      control: "select",
      options: ["top", "middle", "bottom"],
      defaultValue: "bottom",
    },
    className: {
      description: "自定义类名，用于自定义样式",
      control: "text",
    },
    dataTheme: {
      description: "主题设置，用于切换深色/浅色主题",
      control: "text",
    },
  },
  tags: ["autodocs"],
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof Toast>;

export const Default: Story = {
  args: {
    horizontal: "end",
    vertical: "bottom",
  },

  render: (args) => {
    const [show, setShow] = useState(false);
    return (
      <div className="ui-space-y-4 ui-min-h-[300px]">
        <Button onClick={() => setShow(true)}>显示默认提示</Button>
        {show && <Toast {...args}>Default toast</Toast>}
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始状态应该没有显示toast", async () => {
      const initialToast = canvas.queryByText("Default toast");
      await expect(initialToast).toBeNull();
    });

    await step("点击按钮后应该显示toast", async () => {
      const button = canvas.getByRole("button", { name: "显示默认提示" });
      await userEvent.click(button);
      
      await waitFor(() => {
        const toast = canvas.getByText("Default toast");
        expect(toast).toBeInTheDocument();
      });
      
      const toastContainer = canvas.getByText("Default toast").closest(".ui-toast");
      expect(toastContainer).toHaveClass("ui-toast-end");
      expect(toastContainer).toHaveClass("ui-toast-bottom");
    });
  },
};

export const WithAlert: Story = {
  args: {
    horizontal: "end",
    vertical: "bottom",
  },
  render: (args) => {
    const [show, setShow] = useState(false);
    return (
      <div className="ui-space-y-4 ui-min-h-[300px]">
        <Button onClick={() => setShow(true)}>显示警告提示</Button>
        {show && (
          <Toast {...args}>
            <Alert status="info">新消息已到达</Alert>
          </Toast>
        )}
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始状态应该没有显示alert toast", async () => {
      const initialAlert = canvas.queryByText("新消息已到达");
      await expect(initialAlert).toBeNull();
    });

    await step("点击按钮后应该显示带Alert的toast", async () => {
      const button = canvas.getByRole("button", { name: "显示警告提示" });
      await userEvent.click(button);
      
      await waitFor(() => {
        const alertText = canvas.getByText("新消息已到达");
        expect(alertText).toBeInTheDocument();
      });
      
      const alertElement = canvas.getByText("新消息已到达").closest(".ui-alert");
      expect(alertElement).toBeInTheDocument();
      expect(alertElement).toHaveClass("ui-alert-info");
      
      const toastContainer = alertElement?.closest(".ui-toast");
      expect(toastContainer).toHaveClass("ui-toast-end");
      expect(toastContainer).toHaveClass("ui-toast-bottom");
    });
  },
};

export const Multiple: Story = {
  args: {
    horizontal: "end",
    vertical: "bottom",
  },
  render: (args) => {
    const [show, setShow] = useState(false);
    return (
      <div className="ui-space-y-4 ui-min-h-[300px]">
        <Button onClick={() => setShow(true)}>显示多条提示</Button>
        {show && (
          <Toast {...args}>
            <Alert status="info">新消息已到达</Alert>
            <Alert status="success">消息发送成功</Alert>
          </Toast>
        )}
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始状态应该没有显示多条提示", async () => {
      const initialInfoAlert = canvas.queryByText("新消息已到达");
      const initialSuccessAlert = canvas.queryByText("消息发送成功");
      await expect(initialInfoAlert).toBeNull();
      await expect(initialSuccessAlert).toBeNull();
    });

    await step("点击按钮后应该显示多条Alert提示", async () => {
      const button = canvas.getByRole("button", { name: "显示多条提示" });
      await userEvent.click(button);
      
      await waitFor(() => {
        const infoAlert = canvas.getByText("新消息已到达");
        const successAlert = canvas.getByText("消息发送成功");
        expect(infoAlert).toBeInTheDocument();
        expect(successAlert).toBeInTheDocument();
      });
      
      const infoAlertElement = canvas.getByText("新消息已到达").closest(".ui-alert");
      const successAlertElement = canvas.getByText("消息发送成功").closest(".ui-alert");
      
      expect(infoAlertElement).toHaveClass("ui-alert-info");
      expect(successAlertElement).toHaveClass("ui-alert-success");
      
      const toastContainer = infoAlertElement?.closest(".ui-toast");
      expect(successAlertElement?.closest(".ui-toast")).toBe(toastContainer);
      
      expect(toastContainer).toHaveClass("ui-toast-end");
      expect(toastContainer).toHaveClass("ui-toast-bottom");
    });
  },
};

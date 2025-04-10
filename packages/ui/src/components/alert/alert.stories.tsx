import { Meta, StoryObj } from "@storybook/react";
import { within, expect } from "@storybook/test";
import Alert, { AlertProps } from "./alert";
import { SVGProps } from "react";
import { Button } from "../button";

const InfoIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="ui-h-6 ui-w-6 ui-text-info"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <g
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
    >
      <circle cx={12} cy={12} r={10} />
      <path d="M12 16v-4m0-4h.01" />
    </g>
  </svg>
);

const CookieIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="ui-h-6 ui-w-6 ui-text-info"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <path
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5M8.5 8.5v.01M16 15.5v.01M12 12v.01M11 17v.01M7 14v.01"
    />
  </svg>
);

const MessageIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <path
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 6V5c0-1.1.9-2 2-2h2m4 0h3m4 0h1c1.1 0 2 .9 2 2m0 4v2m0 4c0 1.1-.9 2-2 2h-1m-4 0h-3m-4 0-4 4v-5m0-4v-2"
    />
  </svg>
);

const TrashIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="ui-h-6 ui-w-6"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    {...props}
  >
    <path
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2m-6 5v6m4-6v6"
    />
  </svg>
);

const meta: Meta<AlertProps> = {
  title: "Components/Alert",
  component: Alert,
  parameters: {
    docs: {
      description: {
        component: "Alert 组件用于显示警告信息。",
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
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    status: {
      control: "select",
      options: ["info", "success", "warning", "error"],
      description: "警告框状态样式",
      table: {
        type: { summary: "info | success | warning | error" },
      },
    },
    icon: {
      description: "警告框图标",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
    children: {
      description: "子组件",
      table: {
        type: { summary: "ReactNode" },
      },
      control: false,
    },
  },
};

export default meta;

type Story = StoryObj<AlertProps>;

export const Default: Story = {
  args: {
    icon: <InfoIcon className="ui-h-6 ui-w-6 ui-text-info" />,
  },
  render: (args: AlertProps) => (
    <Alert {...args}>
      <span>12 unread messages. Tap to see.</span>
    </Alert>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示警告信息", async () => {
      const alerts = canvasElement.querySelectorAll('.ui-alert');
      await expect(alerts.length).toBeGreaterThan(0);
    });
  },
};

export const WithButton: Story = {
  args: {
    icon: <CookieIcon className="ui-h-6 ui-w-6 ui-text-info" />,
  },
  render: (args: AlertProps) => (
    <Alert {...args}>
      <span>we use cookies for no reason.</span>
      <div className="ui-space-x-1">
        <Button size="sm">Deny</Button>
        <Button size="sm" color="primary">
          Accept
        </Button>
      </div>
    </Alert>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示按钮", async () => {
      const btns = canvasElement.querySelectorAll('.ui-btn');
      await expect(btns.length).toBeGreaterThan(0);
    });
  },
};

export const Description: Story = {
  args: {
    icon: <MessageIcon className="ui-h-6 ui-w-6" />,
  },
  render: (args: AlertProps) => (
    <Alert {...args}>
      <div>
        <h3 className="ui-font-bold">New message!</h3>
        <div className="ui-text-xs">You have 1 unread message</div>
      </div>
      <Button size="sm">See</Button>
    </Alert>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示描述信息和按钮", async () => {
      const message = within(canvasElement).getByText("New message!");
      await expect(message).toBeInTheDocument();
      const btns = canvasElement.querySelectorAll('.ui-btn');
      await expect(btns.length).toBeGreaterThan(0);
    });
  },
};

export const UseCase: Story = {
  args: {
    icon: <TrashIcon className="ui-h-6 ui-w-6" />,
  },
  render: (args: AlertProps) => (
    <Alert {...args}>
      <div>
        <h3 className="ui-font-bold">12.7 MB Saved</h3>
        <div className="ui-text-xs">Some file removed</div>
      </div>
      <div className="ui-space-x-1">
        <Button size="sm">Dismiss</Button>
        <Button size="sm" color="primary">
          Restore
        </Button>
      </div>
    </Alert>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示用例信息和按钮", async () => {
      const savedMessages = canvasElement.querySelectorAll('.ui-alert');
      await expect(savedMessages.length).toBeGreaterThan(0);
      const btns = canvasElement.querySelectorAll('.ui-btn');
      await expect(btns.length).toBeGreaterThan(0);
    });
  },
};

export const Colors: Story = {
  args: {
    icon: <InfoIcon className="ui-h-6 ui-w-6" />,
  },
  render: (args: AlertProps) => (
    <div className="ui-space-y-3">
      <Alert {...args} status="success">
        <span>New software update available.</span>
      </Alert>
      <Alert {...args} status="warning">
        <span>New software update available.</span>
      </Alert>
      <Alert {...args} status="info">
        <span>New software update available.</span>
      </Alert>
      <Alert {...args} status="error">
        <span>New software update available.</span>
      </Alert>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示不同状态的警告框", async () => {
      const successAlert = canvasElement.querySelector('.ui-alert-success');
      const warningAlert = canvasElement.querySelector('.ui-alert-warning');
      const infoAlert = canvasElement.querySelector('.ui-alert-info');
      const errorAlert = canvasElement.querySelector('.ui-alert-error');

      await expect(successAlert).toBeInTheDocument();
      await expect(warningAlert).toBeInTheDocument();
      await expect(infoAlert).toBeInTheDocument();
      await expect(errorAlert).toBeInTheDocument();
    });
  },
};

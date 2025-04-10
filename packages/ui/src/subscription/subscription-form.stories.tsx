import type { Meta, StoryObj } from "@storybook/react";
import { SubscribeForm } from "./subscription-form";

const meta: Meta<typeof SubscribeForm> = {
  title: "WWW/Subscribe Form",
  component: SubscribeForm,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    lang: {
      control: { type: "radio" },
      options: ["en", "zh"],
      description: "语言选项",
    },
    className: {
      control: { type: "text" },
      description: "自定义类名",
    },
    fontSize: {
      control: { type: "number" },
      description: "字体大小",
    },
    lineHeight: {
      control: { type: "number" },
      description: "行高",
    },
    emailPlaceholder: {
      control: { type: "text" },
      description: "Email 占位符",
    },
    submitButtonText: {
      control: { type: "text" },
      description: "提交按钮文字",
    },
    doPost: {
      action: (body: { email: string }) => {
        console.log("注册的email信息:", body.email);
      },
      description: "Submit button click handler",
    },
    onSuccess: {
      action: () => {
        console.log("注册成功");
      },
      description: "On success callback",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    lang: "zh",
    doPost: (body: Record<string, string>) => {
      return new Promise((resolve) => {
        resolve(true);
      });
    },
    fontSize: "16px",
    lineHeight: "24px",
    emailPlaceholder: "输入你的 Email",
    submitButtonText: "订阅 HAIVIVI",
  },
  render: (args) => (
    <div
      style={{
        width: 640,
        height: 480,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        border: "1px solid gray",
        borderRadius: 8,
        boxShadow: "0 4 4 16 rgba(0,0,0,0.8)",
      }}
    >
      <SubscribeForm lang={args.lang} doPost={args.doPost} {...args} />
    </div>
  ),
};

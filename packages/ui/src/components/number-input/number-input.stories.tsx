import type { Meta, StoryObj } from "@storybook/react";
import { NumberInput } from "./number-input";

const meta = {
  title: "Components/NumberInput",
  component: NumberInput,
  parameters: {
    docs: {
      description: {
        component: "NumberInput 组件用于接收用户数字输入。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "输入框尺寸",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    color: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "ghost",
      ],
      description: "输入框颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | ghost",
        },
      },
    },
    min: {
      control: "number",
      description: "最小值",
      type: "number",
    },
    max: {
      control: "number",
      description: "最大值",
      type: "number",
    },
    step: {
      control: "number",
      description: "步进值",
      type: "number",
    },
    precision: {
      control: "number",
      description: "小数位数",
      type: "number",
    },
    value: {
      control: "number",
      description: "输入框的值",
      type: "number",
    },
    defaultValue: {
      control: "number",
      description: "默认值",
      type: "number",
    },
    hideControls: {
      control: "boolean",
      description: "是否隐藏控制按钮",
      type: "boolean",
    },
    bordered: {
      control: "boolean",
      description: "是否显示边框",
      type: "boolean",
    },
    borderOffset: {
      control: "boolean",
      description: "是否启用边框偏移",
      type: "boolean",
    },
    placeholder: {
      control: "text",
      description: "占位符文本",
      type: "string",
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
    disabled: {
      control: "boolean",
      description: "是否禁用",
      type: "boolean",
    },
  },
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Basic: Story = {
  args: {
    placeholder: "请输入数字",
  },
  render: (args) => (
    <div className="ui-w-80">
      <NumberInput {...args} className="ui-w-full ui-max-w-xs" />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: 100,
  },
  render: (args) => (
    <div className="ui-w-80">
      <NumberInput {...args} className="ui-w-full ui-max-w-xs" />
    </div>
  ),
};

export const WithMinMax: Story = {
  args: {
    min: 0,
    max: 100,
    value: 50,
    placeholder: "请输入0-100之间的数字",
  },
  render: (args) => (
    <div className="ui-w-80">
      <NumberInput {...args} className="ui-w-full ui-max-w-xs" />
    </div>
  ),
};

export const WithPrecision: Story = {
  args: {
    precision: 2,
    value: 50.12,
    placeholder: "保留两位小数",
  },
  render: (args) => (
    <div className="ui-w-80">
      <NumberInput {...args} className="ui-w-full ui-max-w-xs" />
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      <div className="ui-w-80">
        <NumberInput {...args} size="lg" placeholder="Large" />
      </div>
      <div className="ui-w-80">
        <NumberInput {...args} size="md" placeholder="Medium" />
      </div>
      <div className="ui-w-80">
        <NumberInput {...args} size="sm" placeholder="Small" />
      </div>
      <div className="ui-w-80">
        <NumberInput {...args} size="xs" placeholder="Tiny" />
      </div>
    </div>
  ),
};

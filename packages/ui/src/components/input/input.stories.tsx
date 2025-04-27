import { Meta, StoryObj } from "@storybook/react";
import Input, { InputProps } from "./input";
import { Textarea } from "../textarea";
import SelectComponent from "../select/select";
import { expect, within, userEvent } from "@storybook/test";

const meta: Meta<InputProps> = {
  title: "Components/Input",
  component: Input,
  parameters: {
    docs: {
      description: {
        component: "Input 组件用于接收用户输入。",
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
    value: {
      control: "text",
      description: "输入框的值",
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
    type: {
      control: "select",
      options: ["text", "password", "email", "number"],
      description: "输入框类型",
      table: {
        type: { summary: "text | password | email | number" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<InputProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-80">
      <Input
        {...args}
        placeholder="输入内容"
        className="ui-w-full ui-max-w-xs"
      />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证默认输入框", async () => {
      const canvas = within(canvasElement);
      const input = canvas.getByRole("textbox");

      expect(input).toBeInTheDocument();
      // expect(input).toHaveClass("ui-input-bordered");
      expect(input).toHaveAttribute("placeholder", "输入内容");
    });
  },
};

export const TextArea: Story = {
  args: {},
  render: (args) => (
    <Textarea
      bordered={true}
      placeholder="输入内容"
      className="ui-w-full ui-max-w-xs"
    />
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证文本域", async () => {
      const textarea = canvasElement.querySelector(".ui-textarea");

      expect(textarea).toBeInTheDocument();
      expect(textarea?.tagName).toBe("TEXTAREA");
    });
  },
};

export const Select: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-80">
      <SelectComponent
        bordered={true}
        className="ui-w-full ui-max-w-xs"
        value="1"
        options={[
          { value: "1", label: "选项 1", isDisabled: true },
          { value: "2", label: "选项 2" },
          { value: "3", label: "选项 3" },
        ]}
      />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证选择框", async () => {
      const canvas = within(canvasElement);
      const select = canvas.getByRole("combobox");

      expect(select).toBeInTheDocument();
      expect(select).toHaveValue("1");
    });

    // 新增选项切换测试
    await step("验证选项切换", async () => {
      const canvas = within(canvasElement);
      const select = canvas.getByRole("combobox");

      // 选择第二个选项
      await userEvent.selectOptions(select, "2");
      expect(select).toHaveValue("2");

      // 选择第三个选项
      await userEvent.selectOptions(select, "3");
      expect(select).toHaveValue("3");
    });
  },
};

export const Color: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-gap-2 ui-w-56">
      <Input {...args} color="primary" placeholder="Primary" />
      <Input {...args} color="secondary" placeholder="Secondary" />
      <Input {...args} color="success" placeholder="Success" />
      <Input {...args} color="warning" placeholder="Warning" />
      <Input {...args} color="info" placeholder="Info" />
      <Input {...args} color="error" placeholder="Error" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证颜色变体", async () => {
      const canvas = within(canvasElement);
      const inputs = canvas.getAllByRole("textbox");

      expect(inputs.length).toBe(6);
      expect(inputs[0]).toHaveClass("ui-input-primary");
      expect(inputs[1]).toHaveClass("ui-input-secondary");
      expect(inputs[4]).toHaveClass("ui-input-info");
    });
  },
};

export const Sizes: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-end ui-gap-2">
      <div className="ui-w-60">
        <Input {...args} size="lg" placeholder="Large" />
      </div>
      <div className="ui-w-48">
        <Input {...args} size="md" placeholder="Medium" />
      </div>
      <div className="ui-w-48">
        <Input {...args} size="sm" placeholder="Small" />
      </div>
      <div className="ui-w-44">
        <Input {...args} size="xs" placeholder="Tiny" />
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸变体", async () => {
      const canvas = within(canvasElement);
      const inputs = canvas.getAllByRole("textbox");

      expect(inputs[0]).toHaveClass("ui-input-lg");
      expect(inputs[1]).toHaveClass("ui-input-md");
      expect(inputs[3]).toHaveClass("ui-input-xs");
    });
  },
};

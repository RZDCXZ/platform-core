import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect } from "@storybook/test";
import Toggle, { ToggleProps } from "./toggle";

const meta: Meta<ToggleProps> = {
  title: "Components/Toggle",
  component: Toggle,
  parameters: {
    docs: {
      description: {
        component:
          "Toggle 组件是一个开关组件，用于切换某个功能的开启或关闭状态。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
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
      ],
      description: "切换开关的颜色主题",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "切换开关的尺寸",
    },
    disabled: {
      control: "boolean",
      description: "是否禁用切换开关",
    },
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    defaultChecked: {
      control: "boolean",
      description: "默认是否选中",
      defaultValue: false,
    },
  },
};

export default meta;

type Story = StoryObj<ToggleProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <div className="ui-flex ui-gap-2">
      <Toggle {...args} defaultChecked />
      <Toggle defaultChecked />
      <Toggle defaultChecked={false} />
      <Toggle disabled defaultChecked />
      <Toggle disabled defaultChecked={false} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("默认状态验证", async () => {
      const toggles = canvas.getAllByRole("checkbox");
      
      await expect(toggles[0]).toBeChecked();
      await expect(toggles[1]).toBeChecked();
      await expect(toggles[2]).not.toBeChecked();
      await expect(toggles[3]).toBeDisabled();
      await expect(toggles[3]).toBeChecked();
      await expect(toggles[4]).toBeDisabled();
      await expect(toggles[4]).not.toBeChecked();
    });
    
    await step("点击切换状态", async () => {
      const toggles = canvas.getAllByRole("checkbox");
      
      await userEvent.click(toggles[0]);
      await expect(toggles[0]).not.toBeChecked();
      await userEvent.click(toggles[0]);
      await expect(toggles[0]).toBeChecked();
      
      await userEvent.click(toggles[2]);
      await expect(toggles[2]).toBeChecked();
      
      await userEvent.click(toggles[3]);
      await expect(toggles[3]).toBeChecked();
      await userEvent.click(toggles[4]);
      await expect(toggles[4]).not.toBeChecked();
    });
  },
};

export const Color: Story = {
  args: {
    color: "primary",
  },
  render: (args) => (
    <div className="ui-flex ui-gap-2">
      <Toggle color="primary" {...args} defaultChecked />
      <Toggle color="secondary" defaultChecked />
      <Toggle color="success" defaultChecked />
      <Toggle color="warning" defaultChecked />
      <Toggle color="info" defaultChecked />
      <Toggle color="error" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("验证不同颜色的Toggle", async () => {
      const toggles = canvas.getAllByRole("checkbox");
      
      for (let i = 0; i < toggles.length; i++) {
        await expect(toggles[i]).toBeChecked();
      }
      
      await expect(toggles[0]).toHaveClass("ui-toggle-primary");
      await expect(toggles[1]).toHaveClass("ui-toggle-secondary");
      await expect(toggles[2]).toHaveClass("ui-toggle-success");
      await expect(toggles[3]).toHaveClass("ui-toggle-warning");
      await expect(toggles[4]).toHaveClass("ui-toggle-info");
      await expect(toggles[5]).toHaveClass("ui-toggle-error");
    });
    
    await step("点击切换状态", async () => {
      const toggles = canvas.getAllByRole("checkbox");
      
      for (let i = 0; i < toggles.length; i++) {
        await userEvent.click(toggles[i]);
        await expect(toggles[i]).not.toBeChecked();
        await userEvent.click(toggles[i]);
        await expect(toggles[i]).toBeChecked();
      }
    });
  },
};

export const Size: Story = {
  args: {
    size: "xs",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-gap-2">
      <Toggle size="xs" {...args} defaultChecked />
      <Toggle size="sm" defaultChecked />
      <Toggle size="md" defaultChecked />
      <Toggle size="lg" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("验证不同尺寸的Toggle", async () => {
      const toggles = canvas.getAllByRole("checkbox");
      
      for (let i = 0; i < toggles.length; i++) {
        await expect(toggles[i]).toBeChecked();
      }
      
      await expect(toggles[0]).toHaveClass("ui-toggle-xs");
      await expect(toggles[1]).toHaveClass("ui-toggle-sm");
      await expect(toggles[2]).toHaveClass("ui-toggle-md");
      await expect(toggles[3]).toHaveClass("ui-toggle-lg");
    });
    
    await step("测试不同尺寸的Toggle交互", async () => {
      const toggles = canvas.getAllByRole("checkbox");
      
      for (let i = 0; i < toggles.length; i++) {
        await userEvent.click(toggles[i]);
        await expect(toggles[i]).not.toBeChecked();
        await userEvent.click(toggles[i]);
        await expect(toggles[i]).toBeChecked();
      }
    });
  },
};

export const FormControl: Story = {
  args: {
    color: "secondary",
  },
  render: (args) => (
    <div className="ui-bg-gray-100 ui-rounded-lg ui-p-4 ui-w-[240px] ">
      <label className="ui-flex ui-items-center ui-justify-between">
        <span className="ui-text-gray-700">Remember me</span>
        <Toggle {...args} defaultChecked />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("验证表单控件内的Toggle", async () => {
      const toggle = canvas.getByRole("checkbox");
      const label = canvas.getByText("Remember me");
      
      await expect(toggle).toBeChecked();
      await expect(toggle).toHaveClass("ui-toggle-secondary");
      await expect(label).toBeInTheDocument();
    });
    
    await step("测试点击标签也可以切换Toggle状态", async () => {
      const toggle = canvas.getByRole("checkbox");
      const label = canvas.getByText("Remember me");
      
      await userEvent.click(label);
      await expect(toggle).not.toBeChecked();
      
      await userEvent.click(label);
      await expect(toggle).toBeChecked();
      
      await userEvent.click(toggle);
      await expect(toggle).not.toBeChecked();
    });
  },
};

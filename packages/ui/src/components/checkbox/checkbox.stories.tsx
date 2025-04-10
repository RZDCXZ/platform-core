import type { StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import { Checkbox } from "./index";

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  parameters: {
    docs: {
      description: {
        component: "复选框用于选择或取消选择一个值。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    // 保持原有的 argTypes 定义不变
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
      description: "复选框颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error",
        },
      },
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "复选框大小",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    indeterminate: {
      control: "boolean",
      description: "不确定状态",
      table: {
        type: { summary: "boolean" },
      },
    },
    disabled: {
      control: "boolean",
      description: "禁用状态",
      table: {
        type: { summary: "boolean" },
      },
    },
    checked: {
      control: "boolean",
      description: "选中状态",
      table: {
        type: { summary: "boolean" },
      },
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    defaultChecked: {
      control: "boolean",
      description: "默认选中状态",
      table: {
        type: { summary: "boolean" },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

export const Default: Story = {
  args: {
    defaultChecked: true,
  },
  play: async ({ canvasElement, step }) => {
    await step("默认选中状态验证", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      await expect(checkbox).toBeChecked();
    });
    
    await step("点击切换选中状态", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 点击切换选中状态
      await userEvent.click(checkbox);
      await expect(checkbox).not.toBeChecked();
      
      // 再次点击恢复选中状态
      await userEvent.click(checkbox);
      await expect(checkbox).toBeChecked();
    });
  },
};

export const WithLabel: Story = {
  args: {
    defaultChecked: true,
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("标签与复选框交互测试", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      const label = canvas.getByText("Remember me");
      
      // 验证初始状态
      await expect(checkbox).toBeChecked();
      
      // 点击标签应该切换复选框状态
      await userEvent.click(label);
      await expect(checkbox).not.toBeChecked();
      
      // 再次点击复选框本身
      await userEvent.click(checkbox);
      await expect(checkbox).toBeChecked();
    });
  },
};

export const PrimaryColor: Story = {
  args: {
    defaultChecked: true,
    color: "primary",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证主要颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-primary");
    });
  },
};

export const SecondaryColor: Story = {
  args: {
    defaultChecked: true,
    color: "secondary",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证次要颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-secondary");
    });
  },
};

export const AccentColor: Story = {
  args: {
    defaultChecked: true,
    color: "accent",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证强调颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-accent");
    });
  },
};

export const SuccessColor: Story = {
  args: {
    defaultChecked: true,
    color: "success",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证成功颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-success");
    });
  },
};

export const WarningColor: Story = {
  args: {
    defaultChecked: true,
    color: "warning",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证警告颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-warning");
    });
  },
};

export const InfoColor: Story = {
  args: {
    defaultChecked: true,
    color: "info",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证信息颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-info");
    });
  },
};

export const ErrorColor: Story = {
  args: {
    defaultChecked: true,
    color: "error",
  },
  render: (args) => (
    <div className="ui-form-control ui-w-52">
      <label className="ui-label ui-cursor-pointer">
        <span className="ui-label-text">Remember me</span>
        <Checkbox {...args} />
      </label>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证错误颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证类名包含正确的颜色样式
      await expect(checkbox).toHaveClass("ui-checkbox-error");
    });
  },
};

export const Sizes: Story = {
  args: {
    defaultChecked: true,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-gap-2">
      <Checkbox {...args} size="xs" />
      <Checkbox {...args} size="sm" />
      <Checkbox {...args} size="md" />
      <Checkbox {...args} size="lg" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同大小样式", async () => {
      const canvas = within(canvasElement);
      const checkboxes = canvas.getAllByRole("checkbox");
      
      // 验证每个复选框具有相应的大小类名
      await expect(checkboxes[0]).toHaveClass("ui-checkbox-xs");
      await expect(checkboxes[1]).toHaveClass("ui-checkbox-sm");
      await expect(checkboxes[2]).toHaveClass("ui-checkbox-md");
      await expect(checkboxes[3]).toHaveClass("ui-checkbox-lg");
      
      // 验证所有复选框都是选中状态
      checkboxes.forEach(async (checkbox) => {
        await expect(checkbox).toBeChecked();
      });
    });
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  play: async ({ canvasElement, step }) => {
    await step("验证禁用状态", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证复选框是禁用状态
      await expect(checkbox).toBeDisabled();
      
      // 尝试点击禁用的复选框，状态不应改变
      await userEvent.click(checkbox);
      await expect(checkbox).not.toBeChecked();
    });
  },
};

export const DisabledAndChecked: Story = {
  args: {
    disabled: true,
    defaultChecked: true,
  },
  play: async ({ canvasElement, step }) => {
    await step("验证禁用且选中状态", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox");
      
      // 验证复选框是禁用且选中状态
      await expect(checkbox).toBeDisabled();
      await expect(checkbox).toBeChecked();
      
      // 尝试点击禁用的复选框，状态不应改变
      await userEvent.click(checkbox);
      await expect(checkbox).toBeChecked(); // 仍然保持选中状态
    });
  },
};

export const Indeterminate: Story = {
  args: {
    indeterminate: true,
  },
  parameters: {
    docs: {
      description: {
        story: "使用 indeterminate 属性可以设置复选框为不确定状态。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证不确定状态", async () => {
      const canvas = within(canvasElement);
      const checkbox = canvas.getByRole("checkbox") as HTMLInputElement;
      
      // 验证复选框处于不确定状态
      await waitFor(() => {
        // 转换为 HTMLInputElement 类型，因为 indeterminate 是 HTMLInputElement 的属性
        expect(checkbox.indeterminate).toBe(true);
      });
      
      // 点击不确定状态的复选框应该切换为选中状态
      await userEvent.click(checkbox);
      await expect(checkbox).toBeChecked();
      await waitFor(() => {
        expect(checkbox.indeterminate).toBe(false);
      });
    });
  },
};

export const CustomColors: Story = {
  args: {
    defaultChecked: true,
  },
  render: (args) => (
    <div className="ui-flex ui-gap-2">
      <Checkbox
        {...args}
        className="ui-border-orange-400 ui-checked:border-indigo-800 [--chkbg:theme(colors.indigo.600)] [--chkfg:orange]"
      />
      <Checkbox
        {...args}
        className="[--chkbg:oklch(var(--a))] [--chkfg:oklch(var(--p))]"
      />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证自定义颜色样式", async () => {
      const canvas = within(canvasElement);
      const checkboxes = canvas.getAllByRole("checkbox");
      
      // 验证自定义颜色的复选框具有正确的类名
      await expect(checkboxes[0]).toHaveClass("ui-border-orange-400");
      
      // 验证复选框状态
      checkboxes.forEach(async (checkbox) => {
        await expect(checkbox).toBeChecked();
        
        // 点击切换状态测试
        await userEvent.click(checkbox);
        await expect(checkbox).not.toBeChecked();
        
        // 再次点击恢复选中状态
        await userEvent.click(checkbox);
        await expect(checkbox).toBeChecked();
      });
    });
  },
};

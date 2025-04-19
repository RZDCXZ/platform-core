import { StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import { ColorPicker } from "./color-picker";
import type { ColorPickerProps } from "./color-picker";

const meta = {
  title: "Components/ColorPicker",
  component: ColorPicker,
  parameters: {
    docs: {
      description: {
        component: "ColorPicker 组件用于选择颜色。",
      },
      story: {
        height: "400px",
      },
    },
  },
  decorators: [
    (Story: React.ComponentType) => (
      <div className="ui-p-2">
        <Story />
      </div>
    ),
  ],
  tags: ["autodocs"],
  argTypes: {
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    bordered: {
      control: "boolean",
      description: "是否显示边框",
    },
    borderOffset: {
      control: "boolean",
      description: "是否显示边框偏移",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "选择器尺寸",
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
        "ghost",
        "link",
        "info",
        "success",
        "warning",
        "error",
      ],
      description: "选择器颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | ghost | link | info | success | warning | error",
        },
      },
    },
    placeholder: {
      control: "text",
      description: "占位文本",
      table: {
        type: { summary: "string" },
      },
    },
    value: {
      control: "text",
      description: "当前颜色值",
      table: {
        type: { summary: "string" },
      },
    },
    allowClear: {
      control: "boolean",
      description: "是否允许清除颜色",
      table: {
        type: { summary: "boolean" },
      },
    },
    defaultValue: {
      control: "text",
      description: "默认颜色值",
    },
    defaultFormat: {
      control: "select",
      options: ["rgb", "hex", "hsl"],
      description: "默认颜色格式",
      table: {
        type: { summary: "rgb | hex | hsl" },
      },
    },
    readonly: {
      control: "boolean",
      description: "是否只读",
      table: {
        type: { summary: "boolean" },
      },
    },
    disabled: {
      control: "boolean",
      description: "是否禁用",
      table: {
        type: { summary: "boolean" },
      },
    },
    showText: {
      control: "boolean",
      description: "是否显示颜色文本",
    },
    showAlpha: {
      control: "boolean",
      description: "是否显示透明度（hex 格式下无效）",
    },
  },
};

export default meta;

type Story = StoryObj<ColorPickerProps>;

export const Default: Story = {
  args: {
    defaultValue: "#1890ff",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证点击后显示颜色选择器面板", async () => {
      await waitFor(async () => {
        const trigger = canvasElement.querySelector(".ui-input");
        expect(trigger).toBeInTheDocument();

        await userEvent.click(trigger!);

        // 等待颜色选择器面板出现
        await waitFor(async () => {
          const colorPanel = document.querySelector(".chrome-picker");
          await expect(colorPanel).toBeVisible();
        });
      });
    });
  },
};

export const WithText: Story = {
  args: {
    defaultValue: "#1890ff",
    showText: true,
  },
  play: async ({ canvasElement, step }) => {
    await step("验证颜色文本显示", async () => {
      const colorText = within(canvasElement).getByText("#1890ff");
      await expect(colorText).toBeVisible();
    });
  },
};

export const Disabled: Story = {
  args: {
    defaultValue: "#1890ff",
    disabled: true,
  },
  play: async ({ canvasElement, step }) => {
    await step("验证禁用状态下点击不会出现面板", async () => {
      await waitFor(async () => {
        const trigger = canvasElement.querySelector(".ui-input");
        expect(trigger).toBeInTheDocument();

        await userEvent.click(trigger!);

        // 验证颜色选择器面板没有出现
        const colorPanel = document.querySelector(".chrome-picker");
        expect(colorPanel).not.toBeInTheDocument();
      });
    });
  },
};

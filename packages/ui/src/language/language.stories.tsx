import type { Meta, StoryObj } from "@storybook/react";
import { Language } from "./language";

const meta: Meta<typeof Language> = {
  title: "WWW/Language",
  component: Language,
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
    whiteIcon: {
      control: "boolean",
      description: "是否使用白色图标",
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
    footer: {
      control: "boolean",
      description: "是否在页脚中使用",
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    lang: "zh",
    whiteIcon: false,
    className: "",
    footer: false,
  },
  render: (args) => (
    <div style={{ paddingTop: "100px", paddingBottom: "100px" }}>
      <Language {...args} />
    </div>
  ),
};

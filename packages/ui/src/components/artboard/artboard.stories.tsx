import { Meta, StoryObj } from "@storybook/react";
import Artboard, { ArtboardProps } from "./artboard";
import { expect } from "@storybook/test";

const meta: Meta<ArtboardProps> = {
  title: "Components/Artboard",
  component: Artboard,
  parameters: {
    docs: {
      description: {
        component: "Artboard 组件用于展示不同尺寸的设备预览框。",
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
    size: {
      control: "select",
      options: [1, 2, 3, 4, 5, 6],
      description: "预览框尺寸",
      table: {
        type: { summary: "1 | 2 | 3 | 4 | 5 | 6" },
      },
    },
    horizontal: {
      control: "boolean",
      description: "是否水平显示",
      type: "boolean",
    },
    demo: {
      control: "boolean",
      description: "是否显示演示样式",
      type: "boolean",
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

type Story = StoryObj<ArtboardProps>;

export const Size1: Story = {
  args: {
    size: 1,
  },
  render: (args) => <Artboard {...args}>320×568</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸为 320×568", async () => {
      const size = canvasElement.querySelector(".ui-phone-1");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const Size2: Story = {
  args: {
    size: 2,
  },
  render: (args) => <Artboard {...args}>375×667</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸为 375×667", async () => {
      const size = canvasElement.querySelector(".ui-phone-2");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const Size3: Story = {
  args: {
    size: 3,
  },
  render: (args) => <Artboard {...args}>414×736</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸为 414×736", async () => {
      const size = canvasElement.querySelector(".ui-phone-3");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const Size4: Story = {
  args: {
    size: 4,
  },
  render: (args) => <Artboard {...args}>375×812</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸为 375×812", async () => {
      const size = canvasElement.querySelector(".ui-phone-4");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const Size5: Story = {
  args: {
    size: 5,
  },
  render: (args) => <Artboard {...args}>414×896</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸为 414×896", async () => {
      const size = canvasElement.querySelector(".ui-phone-5");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const Size6: Story = {
  args: {
    size: 6,
  },
  render: (args) => <Artboard {...args}>320×1024</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证尺寸为 320×1024", async () => {
      const size = canvasElement.querySelector(".ui-phone-6");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const HorizontalSize1: Story = {
  args: {
    size: 1,
    horizontal: true,
  },
  render: (args) => <Artboard {...args}>568×320</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证水平尺寸为 568×320", async () => {
      const size = canvasElement.querySelector(".ui-phone-1");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const HorizontalSize2: Story = {
  args: {
    size: 2,
    horizontal: true,
  },
  render: (args) => <Artboard {...args}>667×375</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证水平尺寸为 667×375", async () => {
      const size = canvasElement.querySelector(".ui-phone-2");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const HorizontalSize3: Story = {
  args: {
    size: 3,
    horizontal: true,
  },
  render: (args) => <Artboard {...args}>736×414</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证水平尺寸为 736×414", async () => {
      const size = canvasElement.querySelector(".ui-phone-3");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const HorizontalSize4: Story = {
  args: {
    size: 4,
    horizontal: true,
  },
  render: (args) => <Artboard {...args}>812×375</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证水平尺寸为 812×375", async () => {
      const size = canvasElement.querySelector(".ui-phone-4");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const HorizontalSize5: Story = {
  args: {
    size: 5,
    horizontal: true,
  },
  render: (args) => <Artboard {...args}>896×414</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证水平尺寸为 896×414", async () => {
      const size = canvasElement.querySelector(".ui-phone-5");
      await expect(size).toBeInTheDocument();
    });
  },
};

export const HorizontalSize6: Story = {
  args: {
    size: 6,
    horizontal: true,
  },
  render: (args) => <Artboard {...args}>1024×320</Artboard>,
  play: async ({ canvasElement, step }) => {
    await step("验证水平尺寸为 1024×320", async () => {
      const size = canvasElement.querySelector(".ui-phone-6");
      await expect(size).toBeInTheDocument();
    });
  },
};

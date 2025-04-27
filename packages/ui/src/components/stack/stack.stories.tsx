import { Meta, StoryObj } from "@storybook/react";
import Stack, { StackProps } from "./stack";
import { Card, CardBody, CardTitle } from "../card";
import { expect, within } from "@storybook/test";

const meta: Meta<StackProps> = {
  title: "Components/Stack",
  component: Stack,
  parameters: {
    docs: {
      description: {
        component: "Stack 组件元素在视觉上有重叠的效果。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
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
  },
};

export default meta;

type Story = StoryObj<StackProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Stack {...args}>
      <div className="ui-bg-primary ui-text-primary-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded">
        1
      </div>
      <div className="ui-bg-accent ui-text-accent-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded">
        2
      </div>
      <div className="ui-bg-secondary ui-text-secondary-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded">
        3
      </div>
    </Stack>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认堆叠效果", async () => {
      const canvas = within(canvasElement);
      const stackItems = canvas.getAllByRole("generic") as HTMLElement[];

      // 验证堆叠项的数量
      await expect(stackItems.length).toBe(4);

      // 验证每个堆叠项的CSS类
      await expect(stackItems[0]).toHaveClass("ui-stack");
      await expect(stackItems[1]).toHaveClass(
        "ui-bg-primary ui-text-primary-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded",
      );
      await expect(stackItems[2]).toHaveClass(
        "ui-bg-accent ui-text-accent-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded",
      );
    });
  },
};
export const WithoutStack: Story = {
  args: {},
  render: (args) => (
    <div>
      <div className="ui-bg-primary ui-text-primary-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded">
        1
      </div>
      <div className="ui-bg-accent ui-text-accent-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded">
        2
      </div>
      <div className="ui-bg-secondary ui-text-secondary-content ui-grid ui-h-20 ui-w-32 ui-place-content-center ui-rounded">
        3
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查无堆叠效果", async () => {
      const canvas = within(canvasElement);
      const items = canvas.getAllByRole("generic") as HTMLElement[];

      // 验证项的数量
      await expect(items.length).toBe(4);
    });
  },
};

export const Images: Story = {
  args: {},
  render: (args) => (
    <Stack {...args}>
      <img
        src="https://img.daisyui.com/images/stock/photo-1559703248-dcaaec9fab78.webp"
        className="ui-rounded"
      />
      <img
        src="https://img.daisyui.com/images/stock/photo-1565098772267-60af42b81ef2.webp"
        className="ui-rounded"
      />
      <img
        src="https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp"
        className="ui-rounded"
      />
    </Stack>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有图片的堆叠效果", async () => {
      const images = canvasElement.querySelectorAll(".ui-rounded");
      // 验证图片的数量
      await expect(images.length).toBe(3);

      // 验证每个图片的src属性
      await expect(images[0]).toHaveAttribute(
        "src",
        "https://img.daisyui.com/images/stock/photo-1559703248-dcaaec9fab78.webp",
      );
      await expect(images[1]).toHaveAttribute(
        "src",
        "https://img.daisyui.com/images/stock/photo-1565098772267-60af42b81ef2.webp",
      );
      await expect(images[2]).toHaveAttribute(
        "src",
        "https://img.daisyui.com/images/stock/photo-1572635148818-ef6fd45eb394.webp",
      );

      // 验证每个图片的CSS类
      await expect(images[0]).toHaveClass("ui-rounded");
      await expect(images[1]).toHaveClass("ui-rounded");
      await expect(images[2]).toHaveClass("ui-rounded");
    });
  },
};

export const Shadow: Story = {
  args: {},
  render: (args) => (
    <Stack {...args}>
      <Card className="ui-shadow-lg ui-bg-gray-200 ui-text-primary-content ui-rounded ui-p-4">
        <CardBody>A</CardBody>
      </Card>
      <Card className="ui-shadow-lg ui-bg-gray-200 ui-text-accent-content ui-rounded ui-p-4">
        <CardBody>B</CardBody>
      </Card>
      <Card className="ui-shadow-lg ui-bg-gray-200 ui-text-secondary-content ui-rounded ui-p-4">
        <CardBody>C</CardBody>
      </Card>
    </Stack>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有阴影的堆叠效果", async () => {
      const canvas = within(canvasElement);
      const cards = canvas.getAllByRole("generic") as HTMLElement[];

      // 验证卡片的数量
      await expect(cards.length).toBe(7);

      // 验证每个卡片的CSS类
      await expect(cards[0]).toHaveClass("ui-stack");
      await expect(cards[1]).toHaveClass(
        "ui-card ui-shadow-lg ui-bg-gray-200 ui-text-primary-content ui-rounded ui-p-4 ui-card-bordered",
      );
      await expect(cards[2]).toHaveClass("ui-card-body");

      // 验证每个卡片的内容
      await expect(cards[0]).toHaveTextContent("A");
      await expect(cards[1]).toHaveTextContent("A");
      await expect(cards[2]).toHaveTextContent("A");
    });
  },
};

export const Cards: Story = {
  args: {},
  render: (args) => (
    <Stack {...args}>
      <Card className="ui-bg-primary ui-text-primary-content ui-rounded ui-p-4">
        <CardBody>
          <CardTitle>Card 1</CardTitle>
          <p>This is a card without shadow.</p>
        </CardBody>
      </Card>
      <Card className="ui-bg-accent ui-text-accent-content ui-rounded ui-p-4">
        <CardBody>
          <CardTitle>Card 2</CardTitle>
          <p>This is a card without shadow.</p>
        </CardBody>
      </Card>
      <Card className="ui-bg-secondary ui-text-secondary-content ui-rounded ui-p-4">
        <CardBody>
          <CardTitle>Card 3</CardTitle>
          <p>This is a card without shadow.</p>
        </CardBody>
      </Card>
    </Stack>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有卡片的堆叠效果", async () => {
      const canvas = within(canvasElement);
      const cards = canvas.getAllByRole("generic") as HTMLElement[];

      // 验证卡片的数量
      await expect(cards.length).toBe(10);

      // 验证每个卡片的CSS类
      await expect(cards[0]).toHaveClass("ui-stack");
      await expect(cards[1]).toHaveClass(
        "ui-card ui-bg-primary ui-text-primary-content ui-rounded ui-p-4 ui-card-bordered",
      );
      await expect(cards[2]).toHaveClass("ui-card-body");

      // 验证每个卡片的内容
      await expect(cards[0]).toHaveTextContent("Card 1");
      await expect(cards[1]).toHaveTextContent(
        "Card 1This is a card without shadow.",
      );
      await expect(cards[2]).toHaveTextContent(
        "Card 1This is a card without shadow.",
      );
    });
  },
};

import type { StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { Mask } from "./index";

const meta = {
  title: "Components/Mask",
  component: Mask,
  parameters: {
    docs: {
      description: {
        component: "遮罩组件用于将内容裁剪成常见的形状。",
      },
    },
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "squircle",
        "heart",
        "hexagon",
        "hexagon-2",
        "decagon",
        "pentagon",
        "diamond",
        "square",
        "circle",
        "parallelogram",
        "parallelogram-2",
        "parallelogram-3",
        "parallelogram-4",
        "star",
        "star-2",
        "triangle",
        "triangle-2",
        "triangle-3",
        "triangle-4",
        "half-1",
        "half-2",
      ],
      table: {
        type: {
          summary:
            "squircle | heart | hexagon | hexagon-2 | decagon | pentagon | diamond | square | circle | parallelogram | parallelogram-2 | parallelogram-3 | parallelogram-4 | star | star-2 | triangle | triangle-2 | triangle-3 | triangle-4 | half-1 | half-2",
        },
      },
      description: "遮罩形状变体",
    },
    dataTheme: {
      control: "text",
      table: {
        type: { summary: "string" },
      },
      description: "主题",
    },
    src: {
      control: "text",
      description: "图片源地址",
    },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Mask>;

const defaultProps = {
  src: "https://img.daisyui.com/images/stock/photo-1567653418876-5bb0e566e1c2.webp",
  className: "ui-w-40 ui-h-40",
};

export const Squircle: Story = {
  args: {
    ...defaultProps,
    variant: "squircle",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 squircle 形状遮罩是否正确应用", async () => {
      const mask = canvasElement.querySelector(".ui-mask") as HTMLElement;
      await expect(mask).toHaveClass("ui-mask-squircle");
      await expect(mask.tagName.toLowerCase()).toBe("img");
      await expect(mask).toHaveAttribute("src", defaultProps.src);
    });
  },
};

export const Heart: Story = {
  args: {
    ...defaultProps,
    variant: "heart",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 heart 形状遮罩是否正确应用", async () => {
      const mask = canvasElement.querySelector(".ui-mask") as HTMLElement;
      await expect(mask).toHaveClass("ui-mask-heart");
    });
  },
};

export const Hexagon: Story = {
  args: {
    ...defaultProps,
    variant: "hexagon",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 hexagon 形状遮罩是否正确应用", async () => {
      const mask = canvasElement.querySelector(".ui-mask") as HTMLElement;
      await expect(mask).toHaveClass("ui-mask-hexagon");
    });
  },
};

export const HexagonTwo: Story = {
  args: {
    ...defaultProps,
    variant: "hexagon-2",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 hexagon-2 形状遮罩是否正确应用", async () => {
      const mask = canvasElement.querySelector(".ui-mask") as HTMLElement;
      await expect(mask).toHaveClass("ui-mask-hexagon-2");
    });
  },
};

export const Decagon: Story = {
  args: {
    ...defaultProps,
    variant: "decagon",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 decagon 形状遮罩是否正确应用", async () => {
      const mask = canvasElement.querySelector(".ui-mask") as HTMLElement;
      await expect(mask).toHaveClass("ui-mask-decagon");
    });
  },
};

export const Pentagon: Story = {
  args: {
    ...defaultProps,
    variant: "pentagon",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 pentagon 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-pentagon");
    });
  },
};

export const Diamond: Story = {
  args: {
    ...defaultProps,
    variant: "diamond",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 diamond 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-diamond");
    });
  },
};

export const Square: Story = {
  args: {
    ...defaultProps,
    variant: "square",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 square 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-square");
    });
  },
};

export const Circle: Story = {
  args: {
    ...defaultProps,
    variant: "circle",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 circle 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-circle");
    });
  },
};

export const Parallelogram: Story = {
  args: {
    ...defaultProps,
    variant: "parallelogram",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 parallelogram 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-parallelogram");
    });
  },
};

export const ParallelogramTwo: Story = {
  args: {
    ...defaultProps,
    variant: "parallelogram-2",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 parallelogram-2 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-parallelogram-2");
    });
  },
};

export const ParallelogramThree: Story = {
  args: {
    ...defaultProps,
    variant: "parallelogram-3",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 parallelogram-3 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-parallelogram-3");
    });
  },
};

export const ParallelogramFour: Story = {
  args: {
    ...defaultProps,
    variant: "parallelogram-4",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 parallelogram-4 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-parallelogram-4");
    });
  },
};

export const Star: Story = {
  args: {
    ...defaultProps,
    variant: "star",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 star 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-star");
    });
  },
};

export const StarTwo: Story = {
  args: {
    ...defaultProps,
    variant: "star-2",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 star-2 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-star-2");
    });
  },
};

export const Triangle: Story = {
  args: {
    ...defaultProps,
    variant: "triangle",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 triangle 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-triangle");
    });
  },
};

export const TriangleTwo: Story = {
  args: {
    ...defaultProps,
    variant: "triangle-2",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 triangle-2 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-triangle-2");
    });
  },
};

export const TriangleThree: Story = {
  args: {
    ...defaultProps,
    variant: "triangle-3",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 triangle-3 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-triangle-3");
    });
  },
};

export const TriangleFour: Story = {
  args: {
    ...defaultProps,
    variant: "triangle-4",
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 triangle-4 形状遮罩是否正确应用", async () => {
      const mask = within(canvasElement).getByAltText("Mask");
      await expect(mask).toHaveClass("ui-mask-triangle-4");
    });
  },
};

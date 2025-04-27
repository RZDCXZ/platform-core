import { Meta, StoryObj } from "@storybook/react";
import Skeleton, { SkeletonProps } from "./skeleton";
import { expect, within } from "@storybook/test";

const meta: Meta<SkeletonProps> = {
  title: "Components/Skeleton",
  component: Skeleton,
  parameters: {
    docs: {
      description: {
        component: "骨架屏是一种可用于显示组件加载状态的组件。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
  },
};
export default meta;

type Story = StoryObj<SkeletonProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-h-40 ui-w-40",
  },
  render: (args: SkeletonProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <Skeleton {...args} />
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认骨架屏属性", async () => {
      const skeletonElement = canvasElement.querySelector(".ui-skeleton");
      // 验证CSS类
      await expect(skeletonElement).toHaveClass("ui-h-40", "ui-w-40");
    });
  },
};

export const CircleWithContent: Story = {
  args: {},
  render: (args: SkeletonProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <div className="ui-flex ui-w-52 ui-flex-col ui-gap-4">
        <div className="ui-flex ui-items-center ui-gap-4">
          <Skeleton className="ui-h-16 ui-w-16 ui-shrink-0 ui-rounded-full" />

          <div className="ui-flex ui-flex-col ui-gap-4">
            <Skeleton className="ui-h-4 ui-w-20" />
            <Skeleton className="ui-h-4 ui-w-28" />
          </div>
        </div>
        <Skeleton className="ui-h-16 w-full" />
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证带有圆形内容的骨架屏属性", async () => {
      // 验证圆形骨架屏
      const circleSkeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(circleSkeleton).toHaveClass(
        "ui-h-16",
        "ui-w-16",
        "ui-shrink-0",
        "ui-rounded-full",
      );

      // 验证矩形骨架屏 1
      const rect1Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect1Skeleton).toHaveClass(
        "ui-skeleton ui-h-16 ui-w-16 ui-shrink-0 ui-rounded-full",
      );

      // 验证矩形骨架屏 2
      const rect2Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect2Skeleton).toHaveClass(
        "ui-skeleton ui-h-16 ui-w-16 ui-shrink-0 ui-rounded-full",
      );

      // 验证矩形骨架屏 3
      const rect3Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect3Skeleton).toHaveClass(
        "ui-skeleton ui-h-16 ui-w-16 ui-shrink-0 ui-rounded-full",
      );
    });
  },
};

export const RectangleWithContent: Story = {
  args: {},
  render: (args: SkeletonProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <div className="ui-flex ui-w-52 ui-flex-col ui-gap-4">
        <Skeleton className="ui-h-32 ui-w-full" />
        <Skeleton className="ui-h-4 ui-w-28" />
        <Skeleton className="ui-h-4 ui-w-full" />
        <Skeleton className="ui-h-4 ui-w-full" />
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证带有矩形内容的骨架屏属性", async () => {
      const canvas = within(canvasElement);

      // 验证矩形骨架屏 1
      const rect1Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect1Skeleton).toHaveClass("ui-h-32", "ui-w-full");

      // 验证矩形骨架屏 2
      const rect2Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect2Skeleton).toHaveClass("ui-skeleton ui-h-32 ui-w-full");

      // 验证矩形骨架屏 3
      const rect3Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect3Skeleton).toHaveClass("ui-skeleton ui-h-32 ui-w-full");

      // 验证矩形骨架屏 4
      const rect4Skeleton = canvasElement.querySelector(".ui-skeleton");
      await expect(rect4Skeleton).toHaveClass("ui-skeleton ui-h-32 ui-w-full");
    });
  },
};

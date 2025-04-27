import { Meta, StoryObj } from "@storybook/react";
import Rating, { RatingProps } from "./rating";
import RatingItem from "./rating-item";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";

const meta: Meta<RatingProps> = {
  title: "Components/Rating",
  component: Rating,
  parameters: {
    docs: {
      description: {
        component: "评分是一组单选按钮，允许用户对某物进行评分。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      table: {
        type: {
          summary: "xs | sm | md | lg",
        },
      },
      description: "大小",
    },
  },
};

export default meta;

type Story = StoryObj<RatingProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "",
    value: 2,
  },
  render: (args: RatingProps & { className?: string }) => {
    const [value, setValue] = React.useState(args.value);

    return (
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <Rating {...args} value={value} onChange={(val) => setValue(val)}>
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
          <RatingItem className="ui-mask ui-mask-star" />
        </Rating>
      </div>
    );
  },

  play: async ({ canvasElement, step }) => {
    await step("检查默认评分组件属性", async () => {
      const canvas = within(canvasElement);
      const ratingItems = canvas.getAllByRole("checkbox");

      // 验证默认评分值
      await expect(ratingItems[1]).toHaveClass("ui-mask ui-mask-star");
      await expect(ratingItems[2]).toHaveClass("ui-mask ui-mask-star");

      // 点击评分项
      await userEvent.click(ratingItems[3]);

      // 验证点击后的评分值
      await expect(ratingItems[2]).toHaveClass("ui-mask ui-mask-star");
      await expect(ratingItems[3]).toHaveClass("ui-mask ui-mask-star");
    });
  },
};

export const Colors: Story = {
  args: {
    className: "",
    value: 3,
  },
  render: (args: RatingProps & { className?: string }) => {
    const [value, setValue] = React.useState(args.value);
    return (
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <Rating {...args} value={value} onChange={(val) => setValue(val)}>
          <RatingItem className="ui-mask ui-mask-star ui-bg-orange-400" />
          <RatingItem className="ui-mask ui-mask-star ui-bg-orange-400" />
          <RatingItem className="ui-mask ui-mask-star ui-bg-orange-400" />
          <RatingItem className="ui-mask ui-mask-star ui-bg-orange-400" />
          <RatingItem className="ui-mask ui-mask-star ui-bg-orange-400" />
        </Rating>
      </div>
    );
  },

  play: async ({ canvasElement, step }) => {
    await step("检查带有颜色的评分组件属性", async () => {
      const canvas = within(canvasElement);
      const ratingItems = canvas.getAllByRole("checkbox");

      // 验证默认评分值
      await expect(ratingItems[2]).toHaveClass("ui-mask ui-mask-star");
      await expect(ratingItems[3]).toHaveClass("ui-mask ui-mask-star");
      await expect(ratingItems[4]).toHaveClass("ui-mask ui-mask-star");

      // 点击评分项
      await userEvent.click(ratingItems[1]);

      // 验证点击后的评分值
      await expect(ratingItems[0]).toHaveClass("ui-mask ui-mask-star");
      await expect(ratingItems[1]).toHaveClass("ui-mask ui-mask-star");
      await expect(ratingItems[2]).toHaveClass("ui-mask ui-mask-star");
    });
  },
};

export const Icon: Story = {
  args: {
    className: "",
    value: 4,
  },
  render: (args: RatingProps & { className?: string }) => {
    const [value, setValue] = React.useState(args.value);

    return (
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <Rating {...args} value={value} onChange={(val) => setValue(val)}>
          <RatingItem className="ui-mask ui-mask-heart ui-bg-red-400" />
          <RatingItem className="ui-mask ui-mask-heart ui-bg-orange-400" />
          <RatingItem className="ui-mask ui-mask-heart ui-bg-yellow-400" />
          <RatingItem className="ui-mask ui-mask-heart ui-bg-lime-400" />
          <RatingItem className="ui-mask ui-mask-heart ui-bg-green-400" />
        </Rating>
      </div>
    );
  },

  play: async ({ canvasElement, step }) => {
    await step("检查带有图标评分组件属性", async () => {
      const canvas = within(canvasElement);
      const ratingItems = canvas.getAllByRole("checkbox");

      // 验证默认评分值
      await expect(ratingItems[3]).toHaveClass(
        "ui-mask ui-mask-heart ui-bg-lime-400",
      );
      await expect(ratingItems[4]).toHaveClass(
        "ui-mask ui-mask-heart ui-bg-green-400",
      );

      // 点击评分项
      await userEvent.click(ratingItems[2]);

      // 验证点击后的评分值
      await expect(ratingItems[2]).toHaveClass(
        "ui-mask ui-mask-heart ui-bg-yellow-400",
      );
      await expect(ratingItems[3]).toHaveClass(
        "ui-mask ui-mask-heart ui-bg-lime-400",
      );
      await expect(ratingItems[4]).toHaveClass(
        "ui-mask ui-mask-heart ui-bg-green-400",
      );
    });
  },
};

export const HalfStart: Story = {
  args: {
    className: "",
    value: 5,
    half: true,
  },
  render: (args: RatingProps & { className?: string }) => {
    const [value, setValue] = React.useState(args.value);
    return (
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <Rating {...args} value={value} onChange={(val) => setValue(val)}>
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500" />
          <RatingItem className="ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500" />
        </Rating>
      </div>
    );
  },

  play: async ({ canvasElement, step }) => {
    await step("检查带有半星评分组件属性", async () => {
      const canvas = within(canvasElement);
      const ratingItems = canvas.getAllByRole("checkbox");

      // 验证默认评分值
      await expect(ratingItems[8]).toHaveClass(
        "ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500",
      );
      await expect(ratingItems[9]).toHaveClass(
        "ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500",
      );

      // 点击评分项
      await userEvent.click(ratingItems[6]);

      // 验证点击后的评分值
      await expect(ratingItems[6]).toHaveClass(
        "ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500",
      );
      await expect(ratingItems[7]).toHaveClass(
        "ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500",
      );
      await expect(ratingItems[8]).toHaveClass(
        "ui-mask ui-mask-star ui-mask-half-1 ui-bg-green-500",
      );
      await expect(ratingItems[9]).toHaveClass(
        "ui-mask ui-mask-star ui-mask-half-2 ui-bg-green-500",
      );
    });
  },
};

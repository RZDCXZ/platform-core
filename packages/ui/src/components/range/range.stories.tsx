import { Meta, StoryObj } from "@storybook/react";
import Range, { RangeProps } from "./range";
import { expect, within } from "@storybook/test";

const meta: Meta<RangeProps> = {
  title: "Components/Range",
  component: Range,
  parameters: {
    docs: {
      description: {
        component: "范围滑块用于通过滑动来选择一个值。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    min: {
      control: "number",
      description: "最大值",
    },
    max: {
      control: "number",
      description: "最大值",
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
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | ghost",
        },
      },
      description: "颜色",
    },
    defaultValue: {
      control: "number",
      description: "值",
    },
  },
};

export default meta;

type Story = StoryObj<RangeProps> & { className?: string };

export const Default: Story = {
  args: {
    className: "ui-w-96",
    min: 0,
    max: 100,
    defaultValue: 50,
    color: undefined,
    size: undefined,
  },
  render: (args: RangeProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <div>
        <Range {...args} />
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认范围滑块属性", async () => {
      const canvas = within(canvasElement);
      const rangeInput = canvas.getByRole("slider") as HTMLInputElement;

      // 验证默认值
      await expect(rangeInput.value).toBe("50");

      // 验证最小值和最大值
      await expect(rangeInput.min).toBe("0");
      await expect(rangeInput.max).toBe("100");

      // 验证CSS类
      await expect(rangeInput).toHaveClass("ui-range", "ui-w-96");
    });
  },
};

export const Step: Story = {
  args: {
    className: "ui-w-96",
    min: 0,
    max: 100,
    defaultValue: 50,
    step: 10,
    displayTicks: true,
    color: undefined,
    size: undefined,
  },
  render: (args: RangeProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <div>
        <Range {...args} />
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证带有步长的范围滑块属性", async () => {
      const canvas = within(canvasElement);
      const rangeInput = canvas.getByRole("slider") as HTMLInputElement;

      // 验证默认值
      await expect(rangeInput.value).toBe("50");

      // 验证最小值、最大值和步长
      await expect(rangeInput.min).toBe("0");
      await expect(rangeInput.max).toBe("100");
      await expect(rangeInput.step).toBe("10");

      // 验证CSS类
      await expect(rangeInput).toHaveClass("ui-range", "ui-w-96");
    });
  },
};

export const Color: Story = {
  args: {
    className: "ui-w-96",
    min: 0,
    max: 100,
    defaultValue: 50,
    size: undefined,
    color: undefined,
  },
  render: (args: RangeProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-6">
      Under Control:
      <Range {...args} />
      Colors:
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">primary</div>
          <Range {...args} color="primary" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">secondary</div>
          <Range {...args} color="secondary" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">accent</div>
          <Range {...args} color="accent" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">info</div>
          <Range {...args} color="info" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">success</div>
          <Range {...args} color="success" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">warning</div>
          <Range {...args} color="warning" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">error</div>
          <Range {...args} color="error" />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有颜色变体的范围滑块", async () => {
      const canvas = within(canvasElement);
      const rangeInputs = canvas.getAllByRole("slider") as HTMLInputElement[];

      // 验证各种颜色的范围滑块
      const colorVariants = [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
      ];

      for (let i = 0; i < colorVariants.length; i++) {
        const color = colorVariants[i];
        const rangeInput = rangeInputs[i + 1];

        await expect(rangeInput).toHaveClass(`ui-range-${color}`);
      }
    });
  },
};

export const Size: Story = {
  args: {
    className: "ui-w-96",
    min: 0,
    max: 100,
    defaultValue: 50,
    color: undefined,
    size: "md",
  },
  render: (args: RangeProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-6">
      Under Control:
      <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
        <Range {...args} />
      </div>
      Sizes:
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-6">
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-text-lg ui-font-bold">sm</div>
          <Range {...args} size="sm" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-text-lg ui-font-bold">md</div>
          <Range {...args} size="md" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-text-lg ui-font-bold">sm</div>
          <Range {...args} size="sm" />
        </div>
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-text-lg ui-font-bold">lg</div>
          <Range {...args} size="lg" />
        </div>
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证所有尺寸变体的范围滑块", async () => {
      const canvas = within(canvasElement);
      const rangeInputs = canvas.getAllByRole("slider") as HTMLInputElement[];

      // 验证各种尺寸的范围滑块
      const sizeVariants = ["sm", "md", "sm", "lg"];

      for (let i = 0; i < sizeVariants.length; i++) {
        const size = sizeVariants[i];
        const rangeInput = rangeInputs[i + 1];
        await expect(rangeInput).toHaveClass(`ui-range-${size}`);
      }
    });
  },
};

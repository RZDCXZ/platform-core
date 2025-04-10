import { Meta, StoryObj } from "@storybook/react";
import Progress, { ProgressProps } from "./progress";
import { within, expect } from "@storybook/test";

const meta: Meta<ProgressProps> = {
  title: "Components/Progress",
  component: Progress,
  parameters: {
    docs: {
      description: {
        component: "进度条组件可用于展示任务的进度或显示时间的流逝。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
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
    value: {
      control: "number",
      description: "值",
    },
    max: {
      control: "number",
      description: "最大值",
    },
  },
};

export default meta;

type Story = StoryObj<ProgressProps & { className: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-56",
    max: 100,
    value: 50,
  },
  render: (args: ProgressProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <Progress {...args} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查默认进度条属性", async () => {
      const canvas = within(canvasElement);
      const progressBar = canvas.getByRole("progressbar") as HTMLProgressElement;
      
      // 验证进度条的值和最大值
      await expect(progressBar.value).toBe(50);
      await expect(progressBar.max).toBe(100);
      
      // 验证CSS类
      await expect(progressBar).toHaveClass("ui-progress", "ui-w-56");
    });
  },
};

export const Indeterminate: Story = {
  args: {
    className: "ui-w-56",
    color: "primary",
  },
  render: (args: ProgressProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <Progress {...args} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不确定状态进度条", async () => {
      const canvas = within(canvasElement);
      const progressBar = canvas.getByRole("progressbar") as HTMLProgressElement;
      
      // 不确定状态的进度条没有value属性
      await expect(progressBar.hasAttribute("value")).toBe(false);
      
      // 验证颜色类
      await expect(progressBar).toHaveClass("ui-progress-primary", "ui-w-56");
    });
  },
};

export const Colors: Story = {
  args: {
    className: "ui-w-56",
    value: 50,
    max: 100,
  },
  render: (args: ProgressProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-6">
      Under Control:
      <Progress {...args} />
      Colors:
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">accent</div>
          <Progress {...args} color="accent" value={10} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">error</div>
          <Progress {...args} color="error" value={20} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">ghost</div>
          <Progress {...args} color="ghost" value={30} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">info</div>
          <Progress {...args} color="info" value={40} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">primary</div>
          <Progress {...args} color="primary" value={50} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">secondary</div>
          <Progress {...args} color="secondary" value={60} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">success</div>
          <Progress {...args} color="success" value={70} max={100} />
        </div>

        <div className="ui-flex ui-items-center ui-justify-center ui-gap-4">
          <div className="ui-w-24 ui-text-right">warning</div>
          <Progress {...args} color="warning" value={80} max={100} />
        </div>
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证所有颜色变体的进度条", async () => {
      const canvas = within(canvasElement);
      const progressBars = canvas.getAllByRole("progressbar");
      
      // 验证控制器进度条
      const controlProgress = progressBars[0] as HTMLProgressElement;
      await expect(controlProgress.value).toBe(50);
      await expect(controlProgress.max).toBe(100);
      
      // 验证各种颜色的进度条
      const colorVariants = [
        { color: "accent", value: 10 },
        { color: "error", value: 20 },
        { color: "ghost", value: 30 },
        { color: "info", value: 40 },
        { color: "primary", value: 50 },
        { color: "secondary", value: 60 },
        { color: "success", value: 70 },
        { color: "warning", value: 80 }
      ];
      
      for (let i = 0; i < colorVariants.length; i++) {
        const { color, value } = colorVariants[i];
        const progressBar = progressBars[i + 1] as HTMLProgressElement;
        
        await expect(progressBar).toHaveClass(`ui-progress-${color}`);
        await expect(progressBar.value).toBe(value);
        await expect(progressBar.max).toBe(100);
      }
    });
  },
};

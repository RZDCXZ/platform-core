import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import RadialProgress, { RadialProgressProps } from "./radial-progress";

const meta: Meta<RadialProgressProps> = {
  title: "Components/RadialProgress",
  component: RadialProgress,
  parameters: {
    docs: {
      description: {
        component: "环形进度组件可用于展示任务的进度或显示时间的流逝。",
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
  },
};

export default meta;

type Story = StoryObj<RadialProgressProps & { className: string }>;

export const Default: Story = {
  args: {
    value: 70,
  },
  render: (args: RadialProgressProps & { className: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-gap-1">
      <RadialProgress {...args}>{args.value}%</RadialProgress>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证进度值正确显示", async () => {
      const radialProgress = within(canvasElement).getByRole("progressbar");
      
      // 验证aria属性值
      await expect(radialProgress).toHaveAttribute("aria-valuenow", "70");
      await expect(radialProgress).toHaveAttribute("aria-valuemin", "0");
      await expect(radialProgress).toHaveAttribute("aria-valuemax", "100");
      
      // 验证CSS变量
      await expect(radialProgress).toHaveStyle("--value: 70");
      
      // 验证内容显示
      const content = radialProgress.textContent;
      await expect(content).toBe("70%");
    });
  },
};

export const WithBackgroundAndBorder: Story = {
  args: {
    value: 70,
    className:
      "ui-bg-primary ui-text-primary-content ui-border-primary ui-border-4",
  },
  render: (args: RadialProgressProps & { className: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-gap-1">
      <RadialProgress {...args}>{args.value}%</RadialProgress>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证自定义样式类正确应用", async () => {
      const radialProgress = within(canvasElement).getByRole("progressbar");
      
      // 验证类名
      await expect(radialProgress).toHaveClass("ui-bg-primary");
      await expect(radialProgress).toHaveClass("ui-text-primary-content");
      await expect(radialProgress).toHaveClass("ui-border-primary");
      await expect(radialProgress).toHaveClass("ui-border-4");
      
      // 验证进度值
      await expect(radialProgress).toHaveAttribute("aria-valuenow", "70");
    });
  },
};

export const Colors: Story = {
  args: {
    value: 70,
  },
  render: (args: RadialProgressProps & { className: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-6">
      Under control:
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
        <RadialProgress {...args}>{args.value}%</RadialProgress>
      </div>
      Colors:
      <div className="ui-flex ui-items-center ui-justify-center ui-gap-6">
        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2 ">
          primary
          <RadialProgress {...args} value={20} color="primary">
            20%
          </RadialProgress>
        </div>

        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
          secondary
          <RadialProgress {...args} value={30} color="secondary">
            30%
          </RadialProgress>
        </div>

        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
          accent
          <RadialProgress {...args} value={40} color="accent">
            40%
          </RadialProgress>
        </div>

        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
          info
          <RadialProgress {...args} value={50} color="info">
            50%
          </RadialProgress>
        </div>

        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
          success
          <RadialProgress {...args} value={60} color="success">
            60%
          </RadialProgress>
        </div>

        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
          warning
          <RadialProgress {...args} value={70} color="warning">
            70%
          </RadialProgress>
        </div>

        <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-2">
          error
          <RadialProgress {...args} value={80} color="error">
            80%
          </RadialProgress>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同颜色的进度条正确显示", async () => {
      const progressBars = within(canvasElement).getAllByRole("progressbar");
      
      // 第一个是控制进度条
      await expect(progressBars[0]).toHaveAttribute("aria-valuenow", "70");
      
      // 验证primary颜色
      await expect(progressBars[1]).toHaveAttribute("aria-valuenow", "20");
      await expect(progressBars[1]).toHaveClass("ui-text-primary");
      await expect(progressBars[1].textContent).toBe("20%");
      
      // 验证secondary颜色
      await expect(progressBars[2]).toHaveAttribute("aria-valuenow", "30");
      await expect(progressBars[2]).toHaveClass("ui-text-secondary");
      await expect(progressBars[2].textContent).toBe("30%");
      
      // 验证accent颜色
      await expect(progressBars[3]).toHaveAttribute("aria-valuenow", "40");
      await expect(progressBars[3]).toHaveClass("ui-text-accent");
      await expect(progressBars[3].textContent).toBe("40%");
      
      // 验证info颜色
      await expect(progressBars[4]).toHaveAttribute("aria-valuenow", "50");
      await expect(progressBars[4]).toHaveClass("ui-text-info");
      await expect(progressBars[4].textContent).toBe("50%");
      
      // 验证success颜色
      await expect(progressBars[5]).toHaveAttribute("aria-valuenow", "60");
      await expect(progressBars[5]).toHaveClass("ui-text-success");
      await expect(progressBars[5].textContent).toBe("60%");
      
      // 验证warning颜色
      await expect(progressBars[6]).toHaveAttribute("aria-valuenow", "70");
      await expect(progressBars[6]).toHaveClass("ui-text-warning");
      await expect(progressBars[6].textContent).toBe("70%");
      
      // 验证error颜色
      await expect(progressBars[7]).toHaveAttribute("aria-valuenow", "80");
      await expect(progressBars[7]).toHaveClass("ui-text-error");
      await expect(progressBars[7].textContent).toBe("80%");
    });
  },
};

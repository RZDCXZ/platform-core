import { Meta, StoryObj } from "@storybook/react";
import Steps, { StepsProps } from "./steps";
import Step, { StepProps } from "./step";
import { expect, within } from "@storybook/test";

const meta: Meta<StepsProps> = {
  title: "Components/Steps",
  component: Steps,
  parameters: {
    docs: {
      description: {
        component: "Steps 组件用于显示步骤列表。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    vertical: {
      control: "boolean",
      description: "是否垂直排列",
      type: "boolean",
    },
    horizontal: {
      control: "boolean",
      description: "是否水平排列",
      type: "boolean",
    },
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

type Story = StoryObj<StepsProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Steps {...args}>
      <Step value="1" color="primary">
        Step 1
      </Step>
      <Step value="2" color="primary">
        Step 2
      </Step>
      <Step value="3">Step 3</Step>
    </Steps>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认步骤组件属性", async () => {
      const canvas = within(canvasElement);
      const steps = canvas.getAllByRole("listitem") as HTMLElement[];

      // 验证步骤的数量
      await expect(steps.length).toBe(3);

      // 验证每个步骤的文本内容和颜色类
      await expect(steps[0]).toHaveTextContent("Step 1");
      await expect(steps[0]).toHaveClass("ui-step-primary");

      await expect(steps[1]).toHaveTextContent("Step 2");
      await expect(steps[1]).toHaveClass("ui-step-primary");

      await expect(steps[2]).toHaveTextContent("Step 3");
    });
  },
};

export const Vertical: Story = {
  args: {
    vertical: true,
  },
  render: (args) => (
    <Steps {...args}>
      <Step value="1" color="primary">
        Step 1
      </Step>
      <Step value="2" color="primary">
        Step 2
      </Step>
      <Step value="3">Step 3</Step>
    </Steps>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查垂直排列的步骤组件属性", async () => {
      const canvas = within(canvasElement);
      const steps = canvas.getAllByRole("listitem") as HTMLElement[];

      // 验证步骤的数量
      await expect(steps.length).toBe(3);

      // 验证每个步骤的文本内容和颜色类
      await expect(steps[0]).toHaveTextContent("Step 1");
      await expect(steps[0]).toHaveClass("ui-step-primary");

      await expect(steps[1]).toHaveTextContent("Step 2");
      await expect(steps[1]).toHaveClass("ui-step-primary");

      await expect(steps[2]).toHaveTextContent("Step 3");

      // 验证垂直排列
      const stepsElement = canvas.getByRole("group") as HTMLElement;
      await expect(stepsElement).toHaveClass("ui-steps-vertical");
    });
  },
};

export const Colors: Story = {
  args: {},
  render: (args) => (
    <div>
      <Steps {...args}>
        <Step value="1" color="primary">
          Primary
        </Step>
        <Step value="2" color="secondary">
          Secondary
        </Step>
        <Step value="3" color="accent">
          Accent
        </Step>
      </Steps>

      <Steps {...args} className="ui-mt-4">
        <Step value="4" color="info">
          Info
        </Step>
        <Step value="5" color="success">
          Success
        </Step>
        <Step value="6" color="warning">
          Warning
        </Step>
        <Step value="7" color="error">
          Error
        </Step>
      </Steps>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有颜色变体的步骤组件属性", async () => {
      const steps1 = canvasElement.querySelectorAll(".ui-step");
      const steps2 = canvasElement.querySelectorAll(".ui-steps");

      await expect(steps1.length).toBe(7);
      await expect(steps2.length).toBe(2);
      await expect(steps1[0]).toHaveTextContent("Primary");
      await expect(steps1[0]).toHaveClass("ui-step-primary");

      await expect(steps1[1]).toHaveTextContent("Secondary");
      await expect(steps1[1]).toHaveClass("ui-step-secondary");

      await expect(steps1[2]).toHaveTextContent("Accent");
      await expect(steps1[2]).toHaveClass("ui-step-accent");

      await expect(steps1[3]).toHaveTextContent("Info");
      await expect(steps1[3]).toHaveClass("ui-step-info");

      await expect(steps1[4]).toHaveTextContent("Success");
      await expect(steps1[4]).toHaveClass("ui-step-success");

      await expect(steps1[5]).toHaveTextContent("Warning");
      await expect(steps1[5]).toHaveClass("ui-step-warning");

      await expect(steps1[6]).toHaveTextContent("Error");
      await expect(steps1[6]).toHaveClass("ui-step-error");
    });
  },
};

export const WithDataContent: Story = {
  args: {},
  render: (args) => (
    <Steps {...args}>
      <Step value="?" color="secondary">
        Step 1
      </Step>
      <Step value="!" color="secondary">
        Step 2
      </Step>
      <Step value="✓" color="secondary">
        Step 3
      </Step>
      <Step value="★" color="secondary">
        Step 3
      </Step>
    </Steps>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有数据内容的步骤组件属性", async () => {
      const canvas = within(canvasElement);
      const steps = canvas.getAllByRole("listitem") as HTMLElement[];

      // 验证步骤的数量
      await expect(steps.length).toBe(4);

      // 验证每个步骤的文本内容和数据内容
      await expect(steps[0]).toHaveTextContent("Step 1");
      await expect(steps[0]).toHaveClass("ui-step-secondary");

      await expect(steps[1]).toHaveTextContent("Step 2");
      await expect(steps[1]).toHaveClass("ui-step-secondary");

      await expect(steps[2]).toHaveTextContent("Step 3");
      await expect(steps[2]).toHaveClass("ui-step-secondary");

      await expect(steps[3]).toHaveTextContent("Step 3");
      await expect(steps[3]).toHaveClass("ui-step-secondary");
    });
  },
};

export const WithScrollableWrapper: Story = {
  args: {},
  render: (args) => (
    <div className="ui-overflow-x-auto ui-w-full">
      <Steps {...args} className="ui-inline-flex">
        <Step value="1" color="primary">
          1
        </Step>
        <Step value="2" color="primary">
          2
        </Step>
        <Step value="3">3</Step>
        <Step value="4" color="secondary">
          4
        </Step>
        <Step value="5" color="secondary">
          5
        </Step>
        <Step value="6">6</Step>
        <Step value="7" color="accent">
          7
        </Step>
        <Step value="8" color="accent">
          8
        </Step>
        <Step value="9">9</Step>
        <Step value="10" color="info">
          10
        </Step>
        <Step value="11" color="info">
          11
        </Step>
        <Step value="12">12</Step>
        <Step value="13" color="success">
          13
        </Step>
        <Step value="14" color="success">
          14
        </Step>
        <Step value="15">15</Step>
        <Step value="16">16</Step>
      </Steps>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有滚动容器的步骤组件属性", async () => {
      const canvas = within(canvasElement);
      const steps = canvas.getAllByRole("listitem") as HTMLElement[];

      // 验证步骤的数量
      await expect(steps.length).toBe(16);

      // 验证每个步骤的文本内容和颜色类
      await expect(steps[0]).toHaveTextContent("1");
      await expect(steps[0]).toHaveClass("ui-step-primary");

      await expect(steps[1]).toHaveTextContent("2");
      await expect(steps[1]).toHaveClass("ui-step-primary");

      await expect(steps[2]).toHaveTextContent("3");

      await expect(steps[3]).toHaveTextContent("4");
      await expect(steps[3]).toHaveClass("ui-step-secondary");

      await expect(steps[4]).toHaveTextContent("5");
      await expect(steps[4]).toHaveClass("ui-step-secondary");

      await expect(steps[5]).toHaveTextContent("6");

      await expect(steps[6]).toHaveTextContent("7");
      await expect(steps[6]).toHaveClass("ui-step-accent");

      await expect(steps[7]).toHaveTextContent("8");
      await expect(steps[7]).toHaveClass("ui-step-accent");

      await expect(steps[8]).toHaveTextContent("9");

      await expect(steps[9]).toHaveTextContent("10");
      await expect(steps[9]).toHaveClass("ui-step-info");

      await expect(steps[10]).toHaveTextContent("11");
      await expect(steps[10]).toHaveClass("ui-step-info");

      await expect(steps[11]).toHaveTextContent("12");

      await expect(steps[12]).toHaveTextContent("13");
      await expect(steps[12]).toHaveClass("ui-step-success");

      await expect(steps[13]).toHaveTextContent("14");
      await expect(steps[13]).toHaveClass("ui-step-success");

      await expect(steps[14]).toHaveTextContent("15");

      await expect(steps[15]).toHaveTextContent("16");

      // 验证滚动容器
      const wrapper = canvas.getByRole("group") as HTMLElement;
      await expect(wrapper).toHaveClass("ui-inline-flex");
    });
  },
};

import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import { useEffect, useState } from "react";
import Countdown, { CountdownProps } from "./countdown";

const meta: Meta<CountdownProps> = {
  title: "Components/Countdown",
  component: Countdown,
  parameters: {
    docs: {
      description: {
        component: "倒计时组件,用于显示倒计时数值。",
      },
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="ui-w-full ui-bg-base-200 ui-rounded-box ui-p-4">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    value: {
      control: { type: "number", min: 0, max: 99 },
      description: "倒计时数值",
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
    dataTheme: {
      control: "text",
      description: "主题",
    },
  },
};

export default meta;

type Story = StoryObj<CountdownProps>;

// 基础用法
export const Default: Story = {
  args: {
    value: 59,
    className: "ui-text-2xl ui-text-neutral-content",
  },
  parameters: {
    docs: {
      source: {
        code: `
const CountdownExample = () => {
  const [value, setValue] = useState(59);

  useEffect(() => {
    const timer = setInterval(() => {
      setValue((v) => (v <= 0 ? 99 : v - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="ui-space-y-1">
      <Countdown className="ui-text-2xl ui-text-neutral-content" value={value} />
    </div>
  );
};
        `,
      },
    },
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);

    useEffect(() => {
      setValue(args.value);
    }, [args.value]);

    useEffect(() => {
      const timer = setInterval(() => {
        setValue((v) => (v <= 0 ? 99 : v - 1));
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    return (
      <div className="ui-space-y-1">
        <Countdown {...args} value={value} />
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证倒计时显示正确的值", async () => {
      const countdownElement = within(canvasElement).getByRole("timer");
      const spanElement = countdownElement.querySelector("span");

      // 空值检查
      if (!spanElement) {
        throw new Error("Countdown span element not found");
      }

      // 验证有样式属性
      expect(spanElement).toHaveAttribute("style");

      // 保存初始值
      const initialValue = spanElement.style.getPropertyValue("--value");

      // 等待计时器减少值
      await waitFor(
        () => {
          const currentValue = spanElement.style.getPropertyValue("--value");
          // 验证值减少了（考虑到从0到99的特殊情况）
          if (initialValue === "0") {
            expect(currentValue).toBe("99");
          } else {
            const expectedValue = String(Number(initialValue) - 1);
            expect(currentValue).toBe(expectedValue);
          }
        },
        { timeout: 2000 },
      );
    });
  },
};

// 时钟样式
export const Clock: Story = {
  args: {
    value: 24,
  },
  render: (args) => {
    const [hours, setHours] = useState(10);
    const [minutes, setMinutes] = useState(24);
    const [seconds, setSeconds] = useState(59);

    useEffect(() => {
      setHours(args.value);
    }, [args.value]);

    useEffect(() => {
      const timer = setInterval(() => {
        setSeconds((s) => (s <= 0 ? 59 : s - 1));
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    return (
      <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-2">
        <Countdown value={hours} />
        <span>:</span>
        <Countdown value={minutes} />
        <span>:</span>
        <Countdown value={seconds} />
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证时钟格式正确显示", async () => {
      const countdownElements = within(canvasElement).getAllByRole("timer");

      // 验证有3个计时器元素
      expect(countdownElements.length).toBe(3);
    });
  },
};

// 轮廓样式
export const Outline: Story = {
  args: {
    value: 15,
  },
  render: (args) => {
    const [days, setDays] = useState(args.value);
    const [hours, setHours] = useState(10);
    const [minutes, setMinutes] = useState(24);
    const [seconds, setSeconds] = useState(59);

    useEffect(() => {
      const timer = setInterval(() => {
        setSeconds((s) => (s <= 0 ? 59 : s - 1));
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    return (
      <div className="ui-grid ui-auto-cols-max ui-grid-flow-col ui-gap-5 ui-text-center">
        <div className="ui-flex ui-flex-col">
          <Countdown
            {...args}
            value={days}
            className="ui-text-xl md:ui-text-5xl"
          />
          <span>days</span>
        </div>
        <div className="ui-flex ui-flex-col">
          <Countdown
            {...args}
            value={hours}
            className="ui-text-xl md:ui-text-5xl"
          />
          <span>hours</span>
        </div>
        <div className="ui-flex ui-flex-col">
          <Countdown
            {...args}
            value={minutes}
            className="ui-text-xl md:ui-text-5xl"
          />
          <span>min</span>
        </div>
        <div className="ui-flex ui-flex-col">
          <Countdown
            {...args}
            value={seconds}
            className="ui-text-xl md:ui-text-5xl"
          />
          <span>sec</span>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证轮廓样式布局和计时", async () => {
      const countdownElements = within(canvasElement).getAllByRole("timer");

      // 验证有4个计时器元素
      expect(countdownElements.length).toBe(4);

      // 验证日/时/分/秒标签存在
      const labels = canvasElement.querySelectorAll(
        "span[role='timer'] + span",
      );
      expect(labels[0].textContent).toBe("days");
      expect(labels[1].textContent).toBe("hours");
      expect(labels[2].textContent).toBe("min");
      expect(labels[3].textContent).toBe("sec");
    });
  },
};

// 盒子样式
export const Boxes: Story = {
  args: {
    value: 15,
  },
  render: (args) => {
    const [days, setDays] = useState(args.value);
    const [hours, setHours] = useState(10);
    const [minutes, setMinutes] = useState(24);
    const [seconds, setSeconds] = useState(59);

    useEffect(() => {
      const timer = setInterval(() => {
        setSeconds((s) => (s <= 0 ? 59 : s - 1));
      }, 1000);

      return () => clearInterval(timer);
    }, []);

    return (
      <div className="ui-grid ui-auto-cols-max ui-grid-flow-col ui-gap-3 ui-text-center md:ui-gap-5">
        <div className="ui-flex ui-flex-col ui-items-center ui-rounded-box ui-bg-neutral ui-p-2 ui-text-sm ui-text-neutral-content md:ui-text-base">
          <Countdown
            {...args}
            value={days}
            className="ui-text-lg md:ui-text-5xl"
          />
          <span>Days</span>
        </div>
        <div className="ui-flex ui-flex-col ui-items-center ui-rounded-box ui-bg-neutral ui-p-2 ui-text-sm ui-text-neutral-content md:ui-text-base">
          <Countdown
            {...args}
            value={hours}
            className="ui-text-lg md:ui-text-5xl"
          />
          <span>Hours</span>
        </div>
        <div className="ui-flex ui-flex-col ui-items-center ui-rounded-box ui-bg-neutral ui-p-2 ui-text-sm ui-text-neutral-content md:ui-text-base">
          <Countdown
            {...args}
            value={minutes}
            className="ui-text-lg md:ui-text-5xl"
          />
          <span>Minutes</span>
        </div>
        <div className="ui-flex ui-flex-col ui-items-center ui-rounded-box ui-bg-neutral ui-p-2 ui-text-sm ui-text-neutral-content md:ui-text-base">
          <Countdown
            {...args}
            value={seconds}
            className="ui-text-lg md:ui-text-5xl"
          />
          <span>Seconds</span>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证盒子样式布局和计时", async () => {
      const countdownElements = within(canvasElement).getAllByRole("timer");

      // 验证有4个计时器元素
      expect(countdownElements.length).toBe(4);

      // 验证每个计时器都在一个 ui-rounded-box 容器内
      countdownElements.forEach((timerElement) => {
        // 查找最近的父元素中是否包含 ui-rounded-box 类
        const boxContainer = timerElement.closest(".ui-rounded-box");
        expect(boxContainer).not.toBeNull();
        expect(boxContainer).toHaveClass("ui-rounded-box", "ui-bg-neutral");
      });
    });
  },
};

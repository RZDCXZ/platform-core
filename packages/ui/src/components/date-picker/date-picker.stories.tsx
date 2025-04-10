import { useState } from "react";

import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect } from "@storybook/test";
import { DatePicker } from "./date-picker";

const meta: Meta<typeof DatePicker> = {
  title: "Components/DatePicker",
  component: DatePicker,
  decorators: [
    (Story) => (
      <div className="ui-w-full ui-h-[400px] ui-ml-48">
        <Story />
      </div>
    ),
  ],
  // 由于一些props会相互冲突，所以这里暂时禁用了实时预览的control，具体不同prop预览效果可参考react-datepicker官方文档
  argTypes: {
    // 基础属性
    className: {
      control: false,
      type: "string",
      description: "自定义类名",
    },
    selected: {
      control: false,
      description: "选中的日期",
      type: "string",
    },
    onChange: {
      control: false,
      description: "日期变化时的回调函数",
      type: "function",
    },
    dateFormat: {
      control: false,
      description: "日期格式，例如：yyyy-MM-dd",
      type: "string",
    },
    placeholderText: {
      control: false,
      description: "占位文本",
      type: "string",
    },
    // 时间相关
    showTimeInput: {
      control: false,
      description: "是否显示时间选择",
      type: "boolean",
    },
    showTimeSelect: {
      control: false,
      description: "是否显示时间选择下拉框",
      type: "boolean",
    },
    timeFormat: {
      control: false,
      description: "时间格式，例如：HH:mm",
      type: "string",
    },
    timeIntervals: {
      control: false,
      description: "时间选择间隔（分钟）",
      type: "number",
    },
    timeInputLabel: {
      control: false,
      description: "时间输入标签",
      type: "string",
    },

    // 显示控制
    showIcon: {
      control: false,
      description: "是否显示日历图标",
      type: "boolean",
    },
    disabled: {
      control: false,
      description: "是否禁用",
      type: "boolean",
    },
    isClearable: {
      control: false,
      description: "是否可清除",
      type: "boolean",
    },
    readOnly: {
      control: false,
      description: "是否只读",
      type: "boolean",
    },
    required: {
      control: false,
      description: "是否必填",
      type: "boolean",
    },
    withPortal: {
      control: false,
      description: "是否使用portal",
      type: "boolean",
    },
    // 日期范围
    minDate: {
      control: false,
      description: "最小可选日期",
      type: "string",
    },
    maxDate: {
      control: false,
      description: "最大可选日期",
      type: "string",
    },
    selectsRange: {
      control: false,
      description: "是否支持日期范围选择",
      type: "boolean",
    },
    selectsMultiple: {
      control: false,
      description: "是否支持多选",
      type: "boolean",
    },
    startDate: {
      control: false,
      description: "范围选择的开始日期",
      type: "string",
    },
    endDate: {
      control: false,
      description: "范围选择的结束日期",
      type: "string",
    },

    // 本地化
    locale: {
      control: false,
      description: "语言包，默认：zh-CN",
      type: "string",
    },
    monthsShown: {
      control: false,
      description: "同时显示的月份数量",
      type: "number",
    },

    // 自定义
    customInput: {
      control: false,
      description: "自定义输入组件",
      type: "function",
    },
    calendarClassName: {
      control: false,
      description: "日历容器的类名",
      type: "string",
    },
    popperClassName: {
      control: false,
      description: "弹出层的类名",
      type: "string",
    },
    popperPlacement: {
      control: false,
      description: "弹出层位置",
      type: "string",
    },
    popperModifiers: {
      control: false,
      description: "弹出层修饰器",
      type: "string",
    },
    // 事件处理
    onCalendarOpen: {
      control: false,
      description: "日历打开回调",
      type: "function",
    },
    onCalendarClose: {
      control: false,
      description: "日历关闭回调",
      type: "function",
    },
  },
  parameters: {
    docs: {
      description: {
        component: `
### 日期选择器组件

基于 react-datepicker 封装的日期选择器组件

更多使用示例和配置选项，请参考 [react-datepicker 官方文档](https://reactdatepicker.com/)
        `,
      },
    },
  },
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof DatePicker>;

export const Default: Story = {
  args: {
    selected: null,
  },
  render: (args) => {
    const [selected, setSelected] = useState<Date | null>(null);
    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return <DatePicker selected={selected} onConfirm={onConfirm} />;
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story: "基础日期选择器，支持选择单个日期。",
      },
    },
  },
};

export const WithTimeSelect: Story = {
  args: {
    showTimeSelect: true,
    dateFormat: "yyyy-MM-dd HH:mm",
    timeIntervals: 1,
  },
  render: (args) => {
    const { showTimeSelect, dateFormat, timeIntervals } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        showTimeSelect={showTimeSelect}
        dateFormat={dateFormat}
        timeIntervals={timeIntervals}
        selected={selected}
        onConfirm={onConfirm}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");

    await userEvent.click(datePicker);
    const timeInput = within(canvasElement).getByText("Time");
    await expect(timeInput).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story: "带时间选择下拉框的日期选择器，可以同时选择日期和时间。",
      },
    },
  },
};

export const WithTimeInput: Story = {
  args: {
    showTimeInput: true,
    dateFormat: "yyyy-MM-dd HH:mm",
  },
  render: (args) => {
    const { showTimeInput, dateFormat } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        showTimeInput={showTimeInput}
        dateFormat={dateFormat}
        selected={selected}
        onConfirm={onConfirm}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    // 展开日期选择框，选择框中应该有时间两个中文
    await userEvent.click(datePicker);
    const timeInput = within(canvasElement).getByText("时间");
    await expect(timeInput).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story: "带时间输入框的日期选择器，可以同时选择日期和时间。",
      },
    },
  },
};

export const WithIcon: Story = {
  args: {
    showIcon: true,
  },
  render: (args) => {
    const { showIcon } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
      console.log("Selected date:", date);
    };

    return (
      <DatePicker
        selected={selected}
        onConfirm={onConfirm}
        showIcon={showIcon}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector(
      ".react-datepicker__view-calendar-icon",
    );
    await expect(icon).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story: "显示日历图标的日期选择器。",
      },
    },
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  render: (args) => {
    const { disabled } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        selected={selected}
        onConfirm={onConfirm}
        disabled={disabled}
      />
    );
  },

  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeDisabled();
  },
  parameters: {
    docs: {
      description: {
        story: "禁用状态的日期选择器，不可交互。",
      },
    },
  },
};

export const WithDateLimit: Story = {
  args: {
    minDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    maxDate: new Date(new Date().setDate(new Date().getDate() + 7)),
  },
  render: (args) => {
    const { minDate, maxDate } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        selected={selected}
        onConfirm={onConfirm}
        minDate={minDate}
        maxDate={maxDate}
      />
    );
  },

  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
    // 点击日期选择器展开日历
    await userEvent.click(datePicker);

    // 等待日历弹出框显示
    const calendar = document.querySelector(".react-datepicker");
    await expect(calendar).toBeInTheDocument();

    // 验证存在禁用日期
    const disabledDays = document.querySelectorAll(
      ".react-datepicker__day--disabled",
    );
    await expect(disabledDays.length).toBeGreaterThan(0);

    // 验证今天的日期应该可选
    const today = document.querySelector(".react-datepicker__day--today");
    await expect(today).not.toHaveClass("react-datepicker__day--disabled");
  },
  parameters: {
    docs: {
      description: {
        story: "限制可选日期范围的日期选择器，只能选择指定范围内的日期。",
      },
    },
  },
};

export const CustomFormat: Story = {
  args: {
    dateFormat: "yyyy年MM月dd日",
  },
  render: (args) => {
    const { dateFormat } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        selected={selected}
        onConfirm={onConfirm}
        dateFormat={dateFormat}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toHaveAttribute("placeholder", "请选择日期");

    // 验证日期格式
    await userEvent.click(datePicker);
    const today = document.querySelector(".react-datepicker__day--today");
    await userEvent.click(today as HTMLElement);

    // 检查输入框的值是否符合自定义格式 yyyy年MM月dd日
    const inputValue = (datePicker as HTMLInputElement).value;
    const dateFormatRegex = /^\d{4}年\d{2}月\d{2}日$/;
    await expect(dateFormatRegex.test(inputValue)).toBe(true);
  },
  parameters: {
    docs: {
      description: {
        story: "自定义日期格式的日期选择器，支持自定义显示格式。",
      },
    },
  },
};

export const WithDateRange: Story = {
  args: {
    className: "ui-w-[230px]",
    selectsRange: true,
    placeholderText: "请选择日期范围",
  },
  render: (args) => {
    const { placeholderText, className } = args;

    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    const onConfirm = (dates: [Date | null, Date | null] | null) => {
      if (!dates) return;
      const [start, end] = dates;
      setStartDate(start);
      setEndDate(end);
    };

    return (
      <DatePicker
        className={className}
        selected={startDate}
        onConfirm={onConfirm}
        startDate={startDate}
        endDate={endDate}
        selectsRange
        placeholderText={placeholderText}
      />
    );
  },

  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
    await expect(datePicker).toHaveAttribute("placeholder", "请选择日期范围");

    // 点击展开日历
    await userEvent.click(datePicker);

    // 验证日历弹出
    const calendar = document.querySelector(".react-datepicker");
    await expect(calendar).toBeInTheDocument();

    // 选择开始日期
    const today = document.querySelector(".react-datepicker__day--today");
    await userEvent.click(today as HTMLElement);

    // 选择结束日期 (当前日期后的第3天)
    const days = document.querySelectorAll(
      ".react-datepicker__day:not(.react-datepicker__day--disabled)",
    );
    let endDateEl = null;
    for (let i = 0; i < days.length; i++) {
      if (days[i].classList.contains("react-datepicker__day--today")) {
        // 选择今天后的第3天
        if (i + 3 < days.length) {
          endDateEl = days[i + 3];
          break;
        }
      }
    }

    if (endDateEl) {
      await userEvent.click(endDateEl as HTMLElement);
    }

    // 验证输入框内容包含两个日期
    const inputValue = (datePicker as HTMLInputElement).value;
    await expect(inputValue).toContain(" - ");
  },
  parameters: {
    docs: {
      description: {
        story: "日期范围选择器，可以同时选择开始日期和结束日期。",
      },
    },
  },
};

export const WithPortal: Story = {
  args: {
    withPortal: true,
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");

    // 点击展开日历
    await userEvent.click(datePicker);

    // 验证日历弹出
    const calendar = document.querySelector(".react-datepicker");
    await expect(calendar).toBeInTheDocument();
  },
  render: (args) => {
    const { withPortal } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        withPortal={withPortal}
        selected={selected}
        onConfirm={onConfirm}
      />
    );
  },
  parameters: {
    docs: {
      description: {
        story: "使用 Portal 渲染的日期选择器，可以避免被父元素遮挡。",
      },
    },
  },
};

export const WithMultiple: Story = {
  args: {
    selectsMultiple: true,
    shouldCloseOnSelect: false,
    placeholderText: "请选择多个日期",
  },
  render: (args) => {
    const [selected, setSelected] = useState<Date[] | undefined>(undefined);

    const onConfirm = (dates: Date[] | undefined) => {
      setSelected(dates);
    };

    return (
      <DatePicker
        selectedDates={selected}
        onConfirm={onConfirm}
        placeholderText={args.placeholderText}
        shouldCloseOnSelect={false}
        selectsMultiple
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
    await expect(datePicker).toHaveAttribute("placeholder", "请选择多个日期");

    // 点击展开日历
    await userEvent.click(datePicker);

    // 选择多个日期
    const days = document.querySelectorAll(
      ".react-datepicker__day:not(.react-datepicker__day--outside-month)",
    );
    // 选择3个日期
    if (days.length >= 3) {
      await userEvent.click(days[0] as HTMLElement);
      await userEvent.click(days[1] as HTMLElement);
      await userEvent.click(days[2] as HTMLElement);
    }

    // 验证日历仍然打开（因为shouldCloseOnSelect={false}）
    const calendar = document.querySelector(".react-datepicker");
    await expect(calendar).toBeInTheDocument();
  },
  parameters: {
    docs: {
      description: {
        story: "多日期选择器，可以同时选择多个日期。",
      },
    },
  },
};

export const WithMonthPicker: Story = {
  args: {
    showMonthYearPicker: true,
    showFullMonthYearPicker: true,
    dateFormat: "yyyy-MM",
    placeholderText: "请选择月份",
  },
  render: (args) => {
    const {
      showMonthYearPicker,
      showFullMonthYearPicker,
      dateFormat,
      placeholderText,
    } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        showMonthYearPicker={showMonthYearPicker}
        showFullMonthYearPicker={showFullMonthYearPicker}
        dateFormat={dateFormat}
        placeholderText={placeholderText}
        selected={selected}
        onConfirm={onConfirm}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
    await expect(datePicker).toHaveAttribute("placeholder", "请选择月份");

    // 点击展开月份选择器
    await userEvent.click(datePicker);

    // 验证月份选择器的显示
    const monthContainer = document.querySelector(
      ".react-datepicker__month-wrapper",
    );
    await expect(monthContainer).toBeInTheDocument();

    // 验证显示的是月份而不是日期
    const dayElements = document.querySelectorAll(".react-datepicker__day");
    await expect(dayElements.length).toBe(0);

    // 验证显示月份
    const monthElements = document.querySelectorAll(
      ".react-datepicker__month-text",
    );
    await expect(monthElements.length).toBeGreaterThan(0);
  },
  parameters: {
    docs: {
      description: {
        story: "月份选择器，用于选择年月。",
      },
    },
  },
};

export const WithYearPicker: Story = {
  args: {
    showYearPicker: true,
    dateFormat: "yyyy",
    placeholderText: "请选择年份",
  },
  render: (args) => {
    const { showYearPicker, dateFormat, placeholderText } = args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        showYearPicker={showYearPicker}
        dateFormat={dateFormat}
        placeholderText={placeholderText}
        selected={selected}
        onConfirm={onConfirm}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
    await expect(datePicker).toHaveAttribute("placeholder", "请选择年份");

    // 点击展开年份选择器
    await userEvent.click(datePicker);

    // 验证年份选择器的显示
    const yearContainer = document.querySelector(
      ".react-datepicker__year-wrapper",
    );
    await expect(yearContainer).toBeInTheDocument();

    // 验证显示的是年份而不是日期或月份
    const monthElements = document.querySelectorAll(
      ".react-datepicker__month-text",
    );
    await expect(monthElements.length).toBe(0);

    // 验证显示年份
    const yearElements = document.querySelectorAll(
      ".react-datepicker__year-text",
    );
    await expect(yearElements.length).toBeGreaterThan(0);
  },
  parameters: {
    docs: {
      description: {
        story: "年份选择器，用于选择年份。",
      },
    },
  },
};

export const WithWeekPicker: Story = {
  args: {
    showWeekNumbers: true,
    showWeekPicker: true,
    placeholderText: "请选择周",
    dateFormat: "I/R",
  },
  render: (args) => {
    const { showWeekNumbers, showWeekPicker, placeholderText, dateFormat } =
      args;

    const [selected, setSelected] = useState<Date | null>(null);

    const onConfirm = (date: Date | null) => {
      setSelected(date);
    };

    return (
      <DatePicker
        showWeekNumbers={showWeekNumbers}
        showWeekPicker={showWeekPicker}
        dateFormat={dateFormat}
        placeholderText={placeholderText}
        selected={selected}
        onConfirm={onConfirm}
      />
    );
  },
  play: async ({ canvasElement }) => {
    const datePicker = within(canvasElement).getByRole("textbox");
    await expect(datePicker).toBeInTheDocument();
    await expect(datePicker).toHaveAttribute("placeholder", "请选择周");

    // 点击展开周选择器
    await userEvent.click(datePicker);

    // 验证日历显示
    const calendar = document.querySelector(".react-datepicker");
    await expect(calendar).toBeInTheDocument();

    // 验证周选择器的显示
    const weekNumbers = document.querySelectorAll(
      ".react-datepicker__week-number",
    );
    await expect(weekNumbers.length).toBeGreaterThan(0);

    // 点击一个周号
    if (weekNumbers.length > 0) {
      await userEvent.click(weekNumbers[1] as HTMLElement);
    }
  },
  parameters: {
    docs: {
      description: {
        story: "周选择器，用于选择周，支持显示周数。",
      },
    },
  },
};

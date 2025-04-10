import type { StoryObj } from "@storybook/react";
import { Pagination } from "./index";
import { userEvent, within, expect, waitFor } from "@storybook/test";

const meta = {
  title: "Components/Pagination",
  component: Pagination,
  parameters: {
    docs: {
      description: {
        component: "分页组件,用于在多个页面间进行导航。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    dataTheme: {
      control: "text",
      table: {
        type: { summary: "string" },
      },
      description: "主题",
    },
    className: {
      control: "text",
      description: "自定义类名",
      table: {
        type: { summary: "string" },
      },
    },
    responsive: {
      control: "boolean",
      description: "响应式",
      table: {
        type: { summary: "boolean" },
      },
    },
    vertical: {
      control: "boolean",
      description: "垂直",
      table: {
        type: { summary: "boolean" },
      },
    },
    horizontal: {
      control: "boolean",
      description: "水平",
      table: {
        type: { summary: "boolean" },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const Default: Story = {
  args: {
    current: 0,
    pageSize: 10,
    total: 10
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查分页组件是否正确渲染", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");
      
      // 验证按钮数量
      await expect(buttons.length).toBe(3);
      
      // 验证第二个按钮是否处于激活状态
      await expect(buttons[0]).toBeDisabled();
      await expect(buttons[1]).toHaveClass("ui-btn-active");
      await expect(buttons[1]).toHaveTextContent("1");
      await expect(buttons[2]).toBeDisabled();
    });
  },
};

export const WithDisabled: Story = {
  args: {
    current: 0,
    pageSize: 10,
    total: 10,
    disabled: true
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查禁用按钮是否正确显示", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");
      
      // 验证按钮数量
      await expect(buttons.length).toBe(3);
      
      // 验证第二个按钮是否被禁用
      await expect(buttons[1]).toBeDisabled();
      await expect(buttons[1]).toHaveTextContent("1");
    });
  },
};


export const WithShowTotal: Story = {
  args: {
    current: 0,
    pageSize: 10,
    total: 10,
    showTotal: true
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查数据总数是否正确显示", async () => {
      const div = canvasElement.querySelectorAll(
        ".ui-whitespace-nowrap",
      )[0] ;
      await expect(div).toHaveTextContent("共 10 条");
    });
  },
};

export const WithLessData: Story = {
  args: {
    current: 0,
    pageSize: 10,
    total: 70,
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("测试少量数据分页组件是否正确渲染", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");
      
      // 验证按钮数量和内容
      await expect(buttons.length).toBe(9);
      await expect(buttons[1]).toHaveTextContent("1");
      await expect(buttons[7]).toHaveTextContent("7");
      
      // 验证激活状态
      await expect(buttons[1]).toHaveClass("ui-btn-active");
    });
  },
};

export const WithMoreDataHead: Story = {
  args: {
    current: 2,
    pageSize: 10,
    total: 100,
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("测试大量数据分页组件开始页码是否正确渲染", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");
      
      // 验证按钮数量和内容
      await expect(buttons.length).toBe(10);
      await expect(buttons[1]).toHaveTextContent("1");
      await expect(buttons[6]).toHaveTextContent("6");
      await expect(buttons[7]).toHaveTextContent("...");
      await expect(buttons[8]).toHaveTextContent("10");
      
      // 验证激活状态
      await expect(buttons[3]).toHaveClass("ui-btn-active");
      await expect(buttons[7]).toHaveClass("ui-btn-disabled");
    });
  },
};

export const WithMoreDataMiddle: Story = {
  args: {
    current: 5,
    pageSize: 10,
    total: 100,
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("测试大量数据分页组件中间页码是否正确渲染", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");
      
      // 验证按钮数量和内容
      await expect(buttons.length).toBe(11);
      await expect(buttons[1]).toHaveTextContent("1");
      await expect(buttons[2]).toHaveTextContent("...");
      await expect(buttons[5]).toHaveTextContent("6");
      await expect(buttons[8]).toHaveTextContent("...");
      await expect(buttons[9]).toHaveTextContent("10");
      
      // 验证激活状态
      await expect(buttons[2]).toHaveClass("ui-btn-disabled");
      await expect(buttons[5]).toHaveClass("ui-btn-active");
      await expect(buttons[8]).toHaveClass("ui-btn-disabled");
    });
  },
};

export const WithMoreDataTail: Story = {
  args: {
    current: 7,
    pageSize: 10,
    total: 100,
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("测试大量数据分页组件尾部页码是否正确渲染", async () => {
      const canvas = within(canvasElement);
      const buttons = canvas.getAllByRole("button");
      
      // 验证按钮数量和内容
      await expect(buttons.length).toBe(10);
      await expect(buttons[1]).toHaveTextContent("1");
      await expect(buttons[2]).toHaveTextContent("...");
      await expect(buttons[3]).toHaveTextContent("5");
      await expect(buttons[6]).toHaveTextContent("8");
      await expect(buttons[8]).toHaveTextContent("10");
      
      // 验证激活状态
      await expect(buttons[2]).toHaveClass("ui-btn-disabled");
      await expect(buttons[6]).toHaveClass("ui-btn-active");
    });
  },
};

export const WithPageSizeChange: Story = {
  args: {
    current: 0,
    pageSize: 10,
    total: 100,
    showSizeChanger: true,
    pageSizeOptions: [5, 10, 20]
  },
  render: (args) => (
    <Pagination {...args}>
    </Pagination>
  ),
  play: async ({ canvasElement, step }) => {
    await step("测试每页显示数据下拉框是否正确渲染", async () => {
      const canvas = within(canvasElement);
      const options = canvas.getAllByRole("option");
      
      // 验证按钮数量和内容
      await expect(options.length).toBe(3);
      await expect(options[0]).toHaveTextContent("5");
      await expect(options[1]).toHaveTextContent("10");
      await expect(options[2]).toHaveTextContent("20");
    });
  },
};
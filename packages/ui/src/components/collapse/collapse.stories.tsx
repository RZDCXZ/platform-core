import type { StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import {
  Collapse,
  CollapseContent,
  CollapseDetails,
  CollapseSummary,
  CollapseTitle,
} from "./index";

const meta = {
  title: "Components/Collapse",
  component: Collapse,
  parameters: {
    docs: {
      description: {
        component: "折叠面板用于显示和隐藏内容。",
      },
    },
  },
  argTypes: {
    checkbox: {
      control: "boolean",
      description: "使用复选框控制展开/收起",
    },
    icon: {
      control: "select",
      options: ["arrow", "plus"],
      description: "图标类型",
      table: {
        type: { summary: "arrow | plus" },
      },
    },
    open: {
      control: "boolean",
      description: "是否展开",
    },
    onOpen: {
      description: "展开时的回调函数",
    },
    onClose: {
      description: "收起时的回调函数",
    },
    onToggle: {
      description: "切换时的回调函数",
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
    className: {
      description: "自定义类名",
      table: {
        type: { summary: "string" },
      },
    },
  },
  tags: ["autodocs"],
  subcomponents: {
    CollapseTitle,
    CollapseContent,
    CollapseDetails,
    CollapseSummary,
  },
};

export default meta;
type Story = StoryObj<typeof Collapse>;

export const WithFocus: Story = {
  args: {
    className: "ui-bg-base-200",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        Focus me to see content
      </CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证聚焦状态下内容显示", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;
      const content = collapse.querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;

      // 初始状态内容应该是隐藏的
      expect(content).toHaveStyle("visibility: hidden");

      // 聚焦折叠面板
      await userEvent.tab();

      // 验证内容区域变为可见
      await waitFor(() => {
        expect(content).toHaveStyle("visibility: visible");
      });

      // 失去焦点时内容应该再次隐藏
      await userEvent.tab();
      await waitFor(() => {
        expect(content).toHaveStyle("visibility: hidden");
      });
    });
  },
};

export const WithCheckbox: Story = {
  args: {
    className: "ui-bg-base-200",
    checkbox: true,
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        Click me to show/hide content
      </CollapseTitle>
      <CollapseContent>
        <p>hello</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证点击展开/收起功能", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;
      const title = collapse.querySelector(".ui-collapse-title") as HTMLElement;
      const content = collapse.querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;
      const checkbox = within(collapse).getByRole("checkbox");

      // 初始状态内容应该是隐藏的
      expect(content).toHaveStyle("visibility: hidden");
      expect(checkbox).not.toBeChecked();

      // 点击标题展开内容
      // 在 checkbox 模式下，复选框覆盖在标题上，因此需要触发点击复选框
      await userEvent.click(checkbox);

      // 验证内容可见
      await waitFor(() => {
        expect(content).toHaveStyle("visibility: visible");
        expect(checkbox).toBeChecked();
      });

      // 再次点击收起内容
      await userEvent.click(checkbox);

      // 验证内容隐藏
      await waitFor(() => {
        expect(content).toHaveStyle("visibility: hidden");
        expect(checkbox).not.toBeChecked();
      });
    });
  },
};

export const WithDetails: Story = {
  args: {
    className: "ui-bg-base-200",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseDetails>
        <CollapseSummary className="ui-text-xl ui-font-medium">
          Click to open/close
        </CollapseSummary>
        <CollapseContent>
          <p>content</p>
        </CollapseContent>
      </CollapseDetails>
    </Collapse>
  ),
  parameters: {
    docs: {
      description: {
        story: "使用 details 和 summary 标签实现的折叠面板。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证details/summary交互", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;
      const details = collapse.querySelector("details") as HTMLDetailsElement;
      const summary = details.querySelector("summary") as HTMLElement;
      const content = collapse.querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;

      // 初始状态details不应该是open
      expect(details.open).toBe(false);

      // 点击summary展开内容
      await userEvent.click(summary);

      // 验证details元素变为open状态
      await waitFor(() => {
        expect(details.open).toBe(true);
        expect(content).toHaveStyle("visibility: visible");
      });

      // 再次点击收起内容
      await userEvent.click(summary);

      // 验证details元素变为非open状态
      await waitFor(() => {
        expect(details.open).toBe(false);
        expect(content).toHaveStyle("visibility: hidden");
      });
    });
  },
};

export const WithBorder: Story = {
  args: {
    className: "ui-border ui-border-black ui-bg-base-200",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        Focus me to see content
      </CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证边框样式", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;

      // 验证边框样式正确应用
      expect(collapse).toHaveClass("ui-border");
      expect(collapse).toHaveClass("ui-border-black");
    });
  },
};

export const WithArrow: Story = {
  args: {
    className: "ui-border ui-border-base-300 ui-bg-base-200",
    icon: "arrow",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        Focus me to see content
      </CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证箭头图标显示", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;

      // 验证折叠面板包含指定的箭头图标类
      expect(collapse).toHaveClass("ui-collapse-arrow");
      expect(collapse).not.toHaveClass("ui-collapse-plus");
    });
  },
};

export const WithPlus: Story = {
  args: {
    className: "ui-border ui-border-base-300 ui-bg-base-200",
    icon: "plus",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        Focus me to see content
      </CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证加号图标显示", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;

      // 验证折叠面板包含指定的加号图标类
      expect(collapse).toHaveClass("ui-collapse-plus");
      expect(collapse).not.toHaveClass("ui-collapse-arrow");
    });
  },
};

export const ForceOpen: Story = {
  args: {
    className: "ui-border ui-border-base-300 ui-bg-base-200",
    open: true,
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        I have collapse-open class
      </CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证强制打开状态", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;
      const content = collapse.querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;
      const title = collapse.querySelector(".ui-collapse-title") as HTMLElement;

      // 验证折叠面板已打开
      expect(collapse).toHaveClass("ui-collapse-open");
      expect(collapse).not.toHaveClass("ui-collapse-close");

      // 验证内容可见
      expect(content).toHaveStyle("visibility: visible");

      // 验证点击后依然保持打开状态
      await userEvent.click(title);

      // 验证状态没有改变
      expect(collapse).toHaveClass("ui-collapse-open");
      expect(collapse).not.toHaveClass("ui-collapse-close");
      expect(content).toHaveStyle("visibility: visible");
    });
  },
};

export const ForceClose: Story = {
  args: {
    className: "ui-border ui-border-base-300 ui-bg-base-200",
    open: false,
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-text-xl ui-font-medium">
        I have collapse-close class
      </CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证强制关闭状态", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;
      const content = collapse.querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;
      const title = collapse.querySelector(".ui-collapse-title") as HTMLElement;

      // 验证折叠面板已关闭
      expect(collapse).toHaveClass("ui-collapse-close");
      expect(collapse).not.toHaveClass("ui-collapse-open");

      // 验证内容隐藏
      expect(content).toHaveStyle("visibility: hidden");

      // 验证点击后依然保持关闭状态
      await userEvent.click(title);

      // 验证状态没有改变
      expect(collapse).toHaveClass("ui-collapse-close");
      expect(collapse).not.toHaveClass("ui-collapse-open");
      expect(content).toHaveStyle("visibility: hidden");
    });
  },
};

export const CustomColors: Story = {
  args: {
    className:
      "ui-bg-primary ui-text-primary-content focus:ui-bg-secondary focus:ui-text-secondary-content",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle>Focus me to see content</CollapseTitle>
      <CollapseContent>
        <p>tabindex="0" attribute is necessary to make the div focusable</p>
      </CollapseContent>
    </Collapse>
  ),
  parameters: {
    docs: {
      description: {
        story: "使用 Tailwind CSS focus: 工具类来自定义聚焦时的样式。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证自定义颜色和聚焦样式", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;

      // 验证初始样式类
      expect(collapse).toHaveClass("ui-bg-primary");
      expect(collapse).toHaveClass("ui-text-primary-content");

      // 聚焦时验证样式变化
      await userEvent.tab();
      await waitFor(() => {
        expect(collapse).toHaveFocus();
      });
    });
  },
};

export const CustomColorsWithCheckbox: Story = {
  args: {
    checkbox: true,
    className: "ui-bg-base-200",
  },
  render: (args) => (
    <Collapse {...args}>
      <CollapseTitle className="ui-bg-[#455df6] ui-text-primary-content peer-checked:ui-bg-[#494949] peer-checked:ui-text-secondary-content">
        Click me to show/hide content
      </CollapseTitle>
      <CollapseContent className="ui-bg-[#455df6] ui-text-primary-content peer-checked:ui-bg-[#494949] peer-checked:ui-text-secondary-content">
        <p>hello</p>
      </CollapseContent>
    </Collapse>
  ),
  parameters: {
    docs: {
      description: {
        story: "使用 Tailwind CSS peer-checked: 工具类来自定义选中时的样式。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("验证复选框状态下的样式变化", async () => {
      const collapse = canvasElement.querySelector(
        ".ui-collapse",
      ) as HTMLElement;
      const title = collapse.querySelector(".ui-collapse-title") as HTMLElement;
      const content = collapse.querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;
      const checkbox = within(collapse).getByRole("checkbox");

      // 验证初始样式
      expect(title).toHaveStyle("background-color: #455df6");

      // 点击标题选中复选框
      // 在 checkbox 模式下，复选框覆盖在标题上，因此需要触发点击复选框
      await userEvent.click(checkbox);

      // 验证选中状态下的样式变化
      await waitFor(() => {
        expect(title).toHaveStyle("background-color: #494949");
        expect(content).toHaveStyle("visibility: visible");
        expect(content).toHaveStyle("background-color: #494949");
      });
    });
  },
};

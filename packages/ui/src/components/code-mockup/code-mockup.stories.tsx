import type { StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CodeMockup, CodeMockupLine } from "./index";

const meta = {
  title: "Components/CodeMockup",
  component: CodeMockup,
  subcomponents: {
    CodeMockupLine,
  },
  parameters: {
    docs: {
      description: {
        component: "代码模拟器用于在类似代码编辑器的框中显示代码块。",
      },
    },
  },
  argTypes: {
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
    },
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CodeMockup>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <CodeMockup {...args}>
      <CodeMockupLine dataPrefix="$">npm i daisyui</CodeMockupLine>
    </CodeMockup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证基本结构和前缀", async () => {
      const canvas = within(canvasElement);
      const mockupContainer = canvas.getByLabelText("Code mockup");
      
      // 验证包含 mockup-code 类
      expect(mockupContainer).toHaveClass("ui-mockup-code");
      
      // 验证是否有正确的前缀
      const codeLine = mockupContainer.querySelector("pre");
      expect(codeLine).toHaveAttribute("data-prefix", "$");
      
      // 验证内容是否正确
      const codeContent = codeLine?.querySelector("code");
      expect(codeContent).toHaveTextContent("npm i daisyui");
    });
  },
};

export const MultiLine: Story = {
  args: {},
  render: (args) => (
    <CodeMockup {...args}>
      <CodeMockupLine dataPrefix="$">npm i daisyui</CodeMockupLine>
      <CodeMockupLine status="warning">installing...</CodeMockupLine>
      <CodeMockupLine status="success">Done!</CodeMockupLine>
    </CodeMockup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证多行展示和状态样式", async () => {
      const canvas = within(canvasElement);
      const mockupContainer = canvas.getByLabelText("Code mockup");
      
      // 验证行数
      const codeLines = mockupContainer.querySelectorAll("pre");
      expect(codeLines.length).toBe(3);
      
      // 验证状态样式
      const warningLine = codeLines[1];
      const successLine = codeLines[2];
      
      expect(warningLine).toHaveClass("ui-bg-warning");
      expect(warningLine).toHaveClass("ui-text-warning-content");
      
      expect(successLine).toHaveClass("ui-bg-success");
      expect(successLine).toHaveClass("ui-text-success-content");
      
      // 验证内容
      expect(warningLine).toHaveTextContent("installing...");
      expect(successLine).toHaveTextContent("Done!");
    });
  },
};

export const HighlightedLine: Story = {
  args: {},
  render: (args) => (
    <CodeMockup {...args}>
      <CodeMockupLine dataPrefix="1">npm i daisyui</CodeMockupLine>
      <CodeMockupLine dataPrefix="2">installing...</CodeMockupLine>
      <CodeMockupLine dataPrefix="3" status="warning">
        Error!
      </CodeMockupLine>
    </CodeMockup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证行号前缀和高亮行", async () => {
      const canvas = within(canvasElement);
      const mockupContainer = canvas.getByLabelText("Code mockup");
      
      // 验证行号前缀
      const codeLines = mockupContainer.querySelectorAll("pre");
      expect(codeLines[0]).toHaveAttribute("data-prefix", "1");
      expect(codeLines[1]).toHaveAttribute("data-prefix", "2");
      expect(codeLines[2]).toHaveAttribute("data-prefix", "3");
      
      // 验证高亮行样式
      const warningLine = codeLines[2];
      expect(warningLine).toHaveClass("ui-bg-warning");
      expect(warningLine).toHaveTextContent("Error!");
    });
  },
};

export const LongLine: Story = {
  args: {},
  render: (args) => (
    <CodeMockup {...args}>
      <CodeMockupLine dataPrefix="~">
        Magnam dolore beatae necessitatibus nemopsum itaque sit. Et porro quae
        qui et et dolore ratione.
      </CodeMockupLine>
    </CodeMockup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证长文本行展示", async () => {
      const canvas = within(canvasElement);
      const mockupContainer = canvas.getByLabelText("Code mockup");
      
      // 验证长文本内容
      const codeLine = mockupContainer.querySelector("pre");
      const codeContent = codeLine?.querySelector("code");
      
      const expectedText = "Magnam dolore beatae necessitatibus nemopsum itaque sit. Et porro quae qui et et dolore ratione.";
      expect(codeContent).toHaveTextContent(expectedText);
      
      // 验证前缀
      expect(codeLine).toHaveAttribute("data-prefix", "~");
    });
  },
};

export const WithoutPrefix: Story = {
  args: {},
  render: (args) => (
    <CodeMockup {...args}>
      <CodeMockupLine dataPrefix={false}>without prefix</CodeMockupLine>
    </CodeMockup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证无前缀显示", async () => {
      const canvas = within(canvasElement);
      const mockupContainer = canvas.getByLabelText("Code mockup");
      
      // 验证是否没有前缀
      const codeLine = mockupContainer.querySelector("pre");
      expect(codeLine).not.toHaveAttribute("data-prefix");
      
      // 验证内容
      const codeContent = codeLine?.querySelector("code");
      expect(codeContent).toHaveTextContent("without prefix");
    });
  },
};

export const WithColor: Story = {
  args: {
    className: "ui-bg-primary ui-text-primary-content",
  },
  render: (args) => (
    <CodeMockup {...args}>
      <CodeMockupLine dataPrefix={false}>can be any color!</CodeMockupLine>
    </CodeMockup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证自定义颜色", async () => {
      const canvas = within(canvasElement);
      const mockupContainer = canvas.getByLabelText("Code mockup");
      
      // 验证自定义颜色类名
      expect(mockupContainer).toHaveClass("ui-bg-primary");
      expect(mockupContainer).toHaveClass("ui-text-primary-content");
      
      // 验证内容
      const codeLine = mockupContainer.querySelector("pre");
      const codeContent = codeLine?.querySelector("code");
      expect(codeContent).toHaveTextContent("can be any color!");
    });
  },
};

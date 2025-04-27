import { Meta, StoryObj } from "@storybook/react";
import Select, { SelectProps } from "./select";
import { expect, within } from "@storybook/test";

const meta: Meta<SelectProps> = {
  title: "Components/Select",
  component: Select,
  parameters: {
    docs: {
      description: {
        component: "选择框用于从选项列表中选取一个值。",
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
    isDisabled: {
      control: "boolean",
      description: "是否禁用",
    },
    options: {
      control: "object",
      description: "选项列表",
    },
    isMulti: {
      control: "boolean",
      description: "是否允许多选",
    },
  },
};

export default meta;

type Story = StoryObj<SelectProps & { className?: string }>;

// 示例选项数据
const sampleOptions = [
  { value: "", label: "Select an option", isDisabled: true },
  { value: "homer", label: "Homer" },
  { value: "marge", label: "Marge" },
  { value: "bart", label: "Bart" },
  { value: "lisa", label: "Lisa" },
  { value: "maggie", label: "Maggie" },
];

export const Default: Story = {
  args: {
    className: "ui-w-56",
    options: sampleOptions,
  },

  render: (args: SelectProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <Select {...args} placeholder="Select an option" />
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认选择框属性", async () => {
      const canvas = within(canvasElement);
      const selectElement = canvas.getByRole("combobox") as HTMLSelectElement;

      // 验证默认选中的选项
      await expect(selectElement.value).toBe("Select an option");

      // 验证CSS类
      await expect(selectElement).toHaveClass("ui-select", "ui-w-56");
    });
  },
};

export const Disabled: Story = {
  args: {
    className: "ui-w-56",
    isDisabled: true,
    options: sampleOptions,
  },
  render: (args: SelectProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <Select {...args} placeholder="Select an option" />
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证禁用的选择框属性", async () => {
      const canvas = within(canvasElement);
      const selectElement = canvas.getByRole("combobox") as HTMLSelectElement;

      // 验证默认选中的选项
      await expect(selectElement.value).toBe("Select an option");

      // 验证禁用状态
      await expect(selectElement.disabled).toBe(true);

      // 验证CSS类
      await expect(selectElement).toHaveClass("ui-select", "ui-w-56");
    });
  },
};

export const WithFormControl: Story = {
  args: {
    className: "ui-w-56",
    options: sampleOptions,
  },
  render: (args: SelectProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <label className="ui-form-control ui-w-full ui-max-w-xs">
        <div className="ui-label">
          <span className="ui-label-text">Pick the best fantasy franchise</span>
          <span className="ui-label-text-alt">Pick any 2</span>
        </div>
        <Select {...args} placeholder="Select an option" />
        <div className="ui-label">
          <span className="ui-label-text-alt">* Require</span>
          <span className="ui-label-text-alt">1 of 5</span>
        </div>
      </label>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证带有表单控件的选择框属性", async () => {
      const canvas = within(canvasElement);
      const selectElement = canvas.getByRole("combobox") as HTMLSelectElement;

      // 验证默认选中的选项
      await expect(selectElement.value).toBe("Select an option");

      // 验证CSS类
      await expect(selectElement).toHaveClass("ui-select", "ui-w-56");
    });
  },
};

export const Size: Story = {
  args: {
    className: "ui-w-56",
    size: "lg",
    options: sampleOptions,
  },
  render: (args: SelectProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
      Under Control:
      <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
        <Select {...args} placeholder="Select an option" />
      </div>
      Sizes:
      <div className="ui-flex ui-gap-2 ui-items-center">
        <div className="ui-flex ui-gap-2 ui-items-center">xs</div>
        <Select {...args} size="xs" placeholder="Select an option" />
      </div>
      <div className="ui-flex ui-gap-2 ui-items-center">
        <div className="ui-flex ui-gap-2 ui-items-center">sm</div>
        <Select {...args} size="sm" placeholder="Select an option" />
      </div>
      <div className="ui-flex ui-gap-2 ui-items-center">
        <div className="ui-flex ui-gap-2 ui-items-center">md</div>
        <Select {...args} size="md" placeholder="Select an option" />
      </div>
      <div className="ui-flex ui-gap-2 ui-items-center">
        <div className="ui-flex ui-gap-2 ui-items-center">lg</div>
        <Select {...args} size="lg" placeholder="Select an option" />
      </div>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证所有尺寸变体的选择框", async () => {
      const canvas = within(canvasElement);
      const selectElements = canvas.getAllByRole(
        "combobox",
      ) as HTMLSelectElement[];

      // 验证各种尺寸的选择框
      const sizeVariants = ["xs", "sm", "md", "lg"];

      for (let i = 0; i < sizeVariants.length; i++) {
        const size = sizeVariants[i];
        const selectElement = selectElements[i + 1];

        await expect(selectElement).toHaveClass(`ui-select-${size}`);
      }
    });
  },
};

export const MultiSelect: Story = {
  args: {
    className: "ui-w-56",
    isMulti: true,
    options: sampleOptions,
  },
  render: (args: SelectProps & { className?: string }) => (
    <div className="ui-flex ui-flex-col ui-items-center ui-justify-center ui-gap-1">
      <Select {...args} placeholder="Select an option" />
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("验证多选选择框属性", async () => {
      const canvas = within(canvasElement);
      const selectElement = canvas.getByRole("combobox") as HTMLSelectElement;

      // 验证默认选中的选项
      await expect(selectElement.value).toBe("Select an option");

      // 验证CSS类
      await expect(selectElement).toHaveClass("ui-select", "ui-w-56");
    });
  },
};

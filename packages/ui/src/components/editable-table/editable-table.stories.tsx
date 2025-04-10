import { Meta, StoryObj } from "@storybook/react";
import { useForm, useFieldArray, FieldArrayWithId } from "react-hook-form";
import { z } from "zod";
import { FormInput, FormSelect } from "../forms";
import { EditableTable } from "./editable-table";
import { Button } from "../button";
import { Check, Edit, Eye, Plus } from "src/components/icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import { ColumnDef } from "@tanstack/react-table";

const meta: Meta<typeof EditableTable> = {
  title: "Components/EditableTable",
  component: EditableTable,
  parameters: {
    docs: {
      description: {
        component: `
可编辑的表格组件，基于 react-hook-form + zod + @tanstack/react-table 实现表单验证和表格渲染。

特性：
- 支持表单验证
- 可自定义列宽
- 可自定义操作列
- 支持删除行
- 使用 @tanstack/react-table 提供高性能表格渲染
        `,
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="ui-w-full ui-p-4 ui-bg-base-100">
        <Story />
      </div>
    ),
  ],
  tags: ["autodocs"],
  argTypes: {
    columns: {
      control: "object",
      table: {
        type: {
          summary: "ColumnDef<FieldArrayWithId<TData, ArrayPath<TData>>>[]",
        },
      },
      description: "列定义",
    },
    fieldArray: {
      control: false,
      description: "useFieldArray 返回值",
    },
    loading: {
      control: "boolean",
      description: "加载状态",
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
    canDelete: {
      control: "boolean",
      description: "是否可以删除行",
    },
  },
};

export default meta;

type Story = StoryObj<typeof EditableTable>;

// 示例数据类型
interface ExampleData {
  name: string;
  age: string;
  status: string;
  desc: string;
}

// 示例表单 Schema
const formSchema = z.object({
  items: z.array(
    z.object({
      name: z.string().min(1, "名称不能为空"),
      age: z.string().min(1, "年龄不能为空"),
      status: z.string(),
      desc: z.string(),
    }),
  ),
});

export const Default: Story = {
  args: {
    loading: false,
    className: "",
    canDelete: false,
  },
  render: (args) => {
    // 定义行类型
    type ItemRow = FieldArrayWithId<{ items: ExampleData[] }, "items">;

    const { control, handleSubmit } = useForm({
      defaultValues: {
        items: [
          { name: "张三", age: "25", status: "active" },
          { name: "李四", age: "30", status: "inactive" },
        ],
      },
      resolver: zodResolver(formSchema),
    });

    const fieldArray = useFieldArray({
      control,
      name: "items",
    });

    const onSubmit = handleSubmit((data) => {
      console.log("表单数据:", data);
    });

    const columns: ColumnDef<ItemRow>[] = [
      {
        header: "姓名",
        accessorKey: "name",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.name`}
            placeholder="请输入姓名"
            size="sm"
          />
        ),
      },
      {
        header: "年龄",
        accessorKey: "age",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.age`}
            placeholder="请输入年龄"
            size="sm"
          />
        ),
      },
      {
        header: "状态",
        accessorKey: "status",
        cell: ({ row }) => (
          <FormSelect
            className="ui-w-full !ui-border-0 ui-text-base"
            control={control}
            name={`items.${row.index}.status`}
            options={[
              { label: "激活", value: "active" },
              { label: "未激活", value: "inactive" },
            ]}
            placeholder="请选择状态"
            size="sm"
          />
        ),
      },
    ];

    return (
      <div>
        <div
          className="ui-flex ui-items-center ui-gap-2 ui-cursor-pointer ui-mb-4"
          data-cy="add-button"
          data-testid="add-button"
          onClick={() => {
            fieldArray.prepend({
              name: "",
              age: "",
              status: "active",
            });
          }}
        >
          <Plus className="ui-text-blue-600" size={16} />
          <span className="ui-text-sm ui-text-blue-600 ui-font-bold">新增</span>
        </div>

        {/* @ts-expect-error 类型不匹配但实际使用没有问题 */}
        <EditableTable {...args} columns={columns} fieldArray={fieldArray} />

        <Button
          className="ui-text-xs !ui-min-w-[100px] !ui-min-h-[38px] !ui-h-[38px] md:!ui-h-[48px] md:ui-text-sm ui-mt-4 ui-w-1/6"
          color="primary"
          data-cy="save-button"
          onClick={onSubmit}
          startIcon={<Check size={16} />}
        >
          保存
        </Button>
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证表格基础渲染", async () => {
      const canvas = within(canvasElement);
      const table = canvas.getByRole("table");
      await expect(table).toBeInTheDocument();

      // 验证初始行数
      const rows = canvas.getAllByRole("row");
      await expect(rows.length).toBe(3); // 包含表头行和两行数据

      // 验证表头内容
      const headers = canvas.getAllByRole("columnheader");
      await expect(headers[0]).toHaveTextContent("姓名");
      await expect(headers[1]).toHaveTextContent("年龄");
      await expect(headers[2]).toHaveTextContent("状态");
    });

    await step("测试新增行功能", async () => {
      const addButton = within(canvasElement).getByTestId("add-button");
      await userEvent.click(addButton);

      // 验证新行已添加
      const rows = within(canvasElement).getAllByRole("row");
      await expect(rows.length).toBe(4); // 新增一行后总行数
    });

    await step("测试表单输入", async () => {
      const inputs = within(canvasElement).getAllByRole("textbox");
      const nameInput = inputs[0];

      // 输入测试数据
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, "测试姓名");

      // 验证输入值
      await expect(nameInput).toHaveValue("测试姓名");
    });
  },
};

export const DefaultOperation: Story = {
  args: {
    canDelete: true,
  },
  render: (args) => {
    interface OperationItemRow {
      name: string;
      age: string;
      status: string;
    }

    // 定义行类型
    type ItemRow = FieldArrayWithId<{ items: OperationItemRow[] }, "items">;

    const { control } = useForm({
      defaultValues: {
        items: [
          { name: "张三", age: "25", status: "active" },
          { name: "李四", age: "30", status: "inactive" },
        ],
      },
    });

    const fieldArray = useFieldArray({
      control,
      name: "items",
    });

    const columns: ColumnDef<ItemRow>[] = [
      {
        header: "姓名",
        accessorKey: "name",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.name`}
            placeholder="请输入姓名"
            size="sm"
          />
        ),
      },
      {
        header: "年龄",
        accessorKey: "age",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.age`}
            placeholder="请输入年龄"
            size="sm"
          />
        ),
      },
    ];

    return (
      <EditableTable {...args} columns={columns} fieldArray={fieldArray} />
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证默认操作列", async () => {
      const canvas = within(canvasElement);

      // 验证删除按钮存在
      const deleteButtons = canvas.getAllByTestId("trash2-icon");
      await expect(deleteButtons.length).toBe(2); // 两行数据，两个删除按钮

      // 测试删除功能
      await userEvent.click(deleteButtons[0]);
      const confirmButton = canvas.getByRole("button", { name: /删除/i });
      await userEvent.click(confirmButton);
      // 验证行已被删除
      await waitFor(() => {
        const rows = canvas.getAllByRole("row");
        expect(rows.length).toBe(2); // 删除一行后剩余表头和一行数据
      });
    });
  },
};

export const CustomOperation: Story = {
  args: {
    canDelete: false,
  },
  render: (args) => {
    interface OperationItemRow {
      name: string;
      age: string;
      status: string;
    }
    // 定义行类型
    type ItemRow = FieldArrayWithId<{ items: OperationItemRow[] }, "items">;

    const { control } = useForm({
      defaultValues: {
        items: [
          { name: "张三", age: "25", status: "active" },
          { name: "李四", age: "30", status: "inactive" },
        ],
      },
    });

    const fieldArray = useFieldArray({
      control,
      name: "items",
    });

    const columns: ColumnDef<ItemRow>[] = [
      {
        header: "姓名",
        accessorKey: "name",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.name`}
            placeholder="请输入姓名"
            size="sm"
          />
        ),
      },
      {
        header: "年龄",
        accessorKey: "age",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.age`}
            placeholder="请输入年龄"
            size="sm"
          />
        ),
      },
      {
        header: "操作",
        accessorKey: "operation",
        meta: { isOperation: true },
        cell: ({ row }) => (
          <div className="ui-flex ui-items-center ui-gap-2">
            <Button
              data-testid="eye-icon"
              className="ui-h-8 ui-w-8 ui-min-h-0 ui-p-0"
              color="ghost"
              onClick={() => {
                console.log("查看详情", row.index);
              }}
              size="sm"
            >
              <Eye className="ui-text-primary" size={16} />
            </Button>
            <Button
              data-testid="edit-icon"
              className="ui-h-8 ui-w-8 ui-min-h-0 ui-p-0"
              color="ghost"
              onClick={() => {
                console.log("编辑", row.index);
              }}
              size="sm"
            >
              <Edit className="ui-text-warning" size={16} />
            </Button>
          </div>
        ),
      },
    ];

    return (
      <EditableTable {...args} columns={columns} fieldArray={fieldArray} />
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证自定义操作列", async () => {
      const canvas = within(canvasElement);
      const table = canvas.getByRole("table");
      await expect(table).toBeInTheDocument();

      // 验证表格基础渲染
      const rows = canvas.getAllByRole("row");
      await expect(rows.length).toBe(3); // 包含表头行和两行数据

      // 验证自定义操作按钮存在
      const eyeIcons = canvas.getAllByTestId("eye-icon");
      const editIcons = canvas.getAllByTestId("edit-icon");
      await expect(eyeIcons.length).toBe(2); // 每行一个查看按钮
      await expect(editIcons.length).toBe(2); // 每行一个编辑按钮

      // 验证自定义操作按钮点击事件
      let consoleOutput: any[] = [];
      const originalConsoleLog = console.log;

      // 重写 console.log 来捕获输出
      console.log = (...args: any[]) => {
        consoleOutput.push(args);
      };

      // 测试查看详情按钮
      await userEvent.click(eyeIcons[0]);
      await expect(consoleOutput[0]).toEqual(["查看详情", 0]);

      // 测试编辑按钮
      await userEvent.click(editIcons[1]);
      await expect(consoleOutput[1]).toEqual(["编辑", 1]);

      // 恢复原始的 console.log
      console.log = originalConsoleLog;
    });
  },
};

export const CustomColumnWidth: Story = {
  args: {},
  render: (args) => {
    interface CustomColumnWidthItemRow {
      name: string;
      age: string;
      desc: string;
    }

    // 定义行类型
    type ItemRow = FieldArrayWithId<
      { items: CustomColumnWidthItemRow[] },
      "items"
    >;

    const { control } = useForm({
      defaultValues: {
        items: [
          {
            name: "张三",
            age: "25",
            desc: "这是一段很长的描述文字，用来测试宽列的展示效果",
          },
          {
            name: "李四",
            age: "30",
            desc: "这是另一段很长的描述文字，确保内容能够正确换行显示",
          },
        ],
      },
    });

    const fieldArray = useFieldArray({
      control,
      name: "items",
    });

    const columns: ColumnDef<ItemRow>[] = [
      {
        header: "姓名",
        accessorKey: "name",
        size: 120,
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.name`}
            placeholder="请输入姓名"
            size="sm"
          />
        ),
      },
      {
        header: "年龄",
        accessorKey: "age",
        size: 80,
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.age`}
            placeholder="年龄"
            size="sm"
          />
        ),
      },
      {
        header: "描述",
        accessorKey: "desc",
        size: 400,
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.desc`}
            placeholder="请输入描述信息"
            size="sm"
          />
        ),
      },
    ];

    return (
      <EditableTable {...args} columns={columns} fieldArray={fieldArray} />
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证自定义列宽", async () => {
      const canvas = within(canvasElement);
      const table = canvas.getByRole("table");
      await expect(table).toBeInTheDocument();

      // 验证表格基础渲染
      const rows = canvas.getAllByRole("row");
      await expect(rows.length).toBe(3); // 包含表头行和两行数据

      // 获取第一行的所有单元格
      const firstRow = rows[1];
      const cells = within(firstRow).getAllByRole("cell");
      const divElements = cells.map((cell) => cell.querySelector("div"));

      // 验证每列的宽度
      await expect(divElements[0]).toHaveStyle({ width: "120px" }); // 姓名列
      await expect(divElements[1]).toHaveStyle({ width: "80px" }); // 年龄列
      await expect(divElements[2]).toHaveStyle({ width: "400px" }); // 描述列
    });
  },
};

export const WithValidation: Story = {
  args: {},
  render: (args) => {
    interface ValidationItemRow {
      name: string;
      age: string;
      email: string;
    }

    // 定义行类型
    type ItemRow = FieldArrayWithId<{ items: ValidationItemRow[] }, "items">;

    // 定义验证规则
    const validationSchema = z.object({
      items: z.array(
        z.object({
          name: z
            .string()
            .min(2, "名称至少2个字符")
            .max(10, "名称最多10个字符"),
          age: z
            .string()
            .min(1, "年龄不能为空")
            .regex(/^\d+$/, "年龄必须是数字")
            .refine((val) => parseInt(val) >= 18 && parseInt(val) <= 60, {
              message: "年龄必须在18-60岁之间",
            }),
          email: z
            .string()
            .min(1, "邮箱不能为空")
            .email("请输入有效的邮箱地址"),
        }),
      ),
    });

    const {
      control,
      handleSubmit,
      formState: { errors },
    } = useForm({
      defaultValues: {
        items: [
          { name: "张", age: "16", email: "invalid-email" },
          { name: "李四李四李四", age: "65", email: "test@example" },
        ],
      },
      resolver: zodResolver(validationSchema),
    });

    const fieldArray = useFieldArray({
      control,
      name: "items",
    });

    const onSubmit = handleSubmit((data) => {
      console.log("验证通过的数据:", data);
    });

    const columns: ColumnDef<ItemRow>[] = [
      {
        header: "姓名",
        accessorKey: "name",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.name`}
            placeholder="请输入姓名(2-10字符)"
            size="sm"
          />
        ),
      },
      {
        header: "年龄",
        accessorKey: "age",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.age`}
            placeholder="请输入年龄(18-60)"
            size="sm"
          />
        ),
      },
      {
        header: "邮箱",
        accessorKey: "email",
        cell: ({ row }) => (
          <FormInput
            className="ui-w-full !ui-border-0"
            control={control}
            name={`items.${row.index}.email`}
            placeholder="请输入邮箱"
            size="sm"
          />
        ),
      },
    ];

    return (
      <div>
        <EditableTable {...args} columns={columns} fieldArray={fieldArray} />

        <Button
          className="ui-text-xs !ui-min-w-[100px] !ui-min-h-[38px] !ui-h-[38px] md:!ui-h-[48px] md:ui-text-sm ui-mt-4 ui-w-1/6"
          color="primary"
          data-cy="save-button"
          onClick={onSubmit}
          startIcon={<Check size={16} />}
        >
          保存
        </Button>

        {Object.keys(errors).length > 0 && (
          <div className="ui-mt-4 ui-text-error ui-text-sm">
            表单存在错误，请检查输入
          </div>
        )}
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证表单错误提示", async () => {
      const canvas = within(canvasElement);
      const table = canvas.getByTestId("editable-table");
      await expect(table).toBeInTheDocument();

      // 获取所有输入框和保存按钮
      const inputs = canvas.getAllByRole("textbox");
      const [nameInput, ageInput, emailInput] = inputs;
      const saveButton = canvas.getByRole("button", { name: /保存/i });

      // 输入无效数据
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, "李");

      await userEvent.clear(ageInput);
      await userEvent.type(ageInput, "17");

      await userEvent.clear(emailInput);
      await userEvent.type(emailInput, "invalid-email");

      // 点击保存按钮触发验证
      await userEvent.click(saveButton);

      // 验证错误提示
      const nameErrors = canvas.getAllByText("名称至少2个字符");
      const ageErrors = canvas.getAllByText("年龄必须在18-60岁之间");
      const emailErrors = canvas.getAllByText("请输入有效的邮箱地址");

      await expect(nameErrors.length).toBeGreaterThan(0);
      await expect(ageErrors.length).toBeGreaterThan(0);
      await expect(emailErrors.length).toBeGreaterThan(0);
    });
  },
};

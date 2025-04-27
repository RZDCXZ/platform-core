import { Meta, StoryObj } from "@storybook/react";
import Table from "./table";
import { Avatar } from "../avatar";
import { Button } from "../button";
import { Checkbox } from "../checkbox";
import { TableHead, TableBody, TableRow, TableFooter } from "./index";
import { expect, userEvent, within } from "@storybook/test";

const meta: Meta<typeof Table> = {
  title: "Components/Table",
  component: Table,
  subcomponents: {
    TableHead: TableHead as any,
    TableBody: TableBody as any,
    TableRow: TableRow as any,
    TableFooter: TableFooter as any,
  },
  parameters: {
    docs: {
      description: {
        component: "Table 组件用于创建表格。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["lg", "md", "sm", "xs"],
      description: "表格大小",
      table: {
        type: { summary: "lg | md | sm | xs" },
      },
    },
    zebra: {
      control: "boolean",
      description: "是否使用斑马条纹",
      table: {
        type: { summary: "boolean" },
      },
    },
    pinRows: {
      control: "boolean",
      description: "是否固定行",
      table: {
        type: { summary: "boolean" },
      },
    },
    pinCols: {
      control: "boolean",
      description: "是否固定列",
      table: {
        type: { summary: "boolean" },
      },
    },
    dataTheme: {
      control: "text",
      description: "主题",
      table: {
        type: { summary: "string" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof Table>;

export const Default: Story = {
  args: {
    size: "md",
    zebra: false,
    pinRows: false,
    pinCols: false,
  },
  render: (args) => (
    <Table {...args}>
      <thead>
        <TableHead>
          <div></div>
          <div>Name</div>
          <div>Job</div>
          <div>Favorite Color</div>
        </TableHead>
      </thead>
      <TableBody>
        <TableRow>
          <div>1</div>
          <div>Cy Ganderton</div>
          <div>Quality Control Specialist</div>
          <div>Blue</div>
        </TableRow>
        <TableRow>
          <div>2</div>
          <div>Hart Hagerty</div>
          <div>Desktop Support Technician</div>
          <div>Purple</div>
        </TableRow>
        <TableRow>
          <div>3</div>
          <div>Brice Swyre</div>
          <div>Tax Accountant</div>
          <div>Red</div>
        </TableRow>
      </TableBody>
      <TableFooter></TableFooter>
    </Table>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查默认表格属性", async () => {
      const canvas = within(canvasElement);
      const table = canvas.getByRole("table") as HTMLTableElement;
      const rows = canvas.getAllByRole("row") as HTMLTableRowElement[];

      // 验证表格大小
      await expect(table).toHaveClass("ui-table-md");

      // 验证行数
      await expect(rows.length).toBe(5);
      await expect(table).toHaveClass("ui-table");
    });
  },
};

export const Zebra: Story = {
  args: {
    size: "md",
    zebra: true,
    pinRows: false,
    pinCols: false,
  },
  render: (args) => (
    <Table {...args}>
      <thead>
        <TableHead>
          <div>Header 1</div>
          <div>Header 2</div>
          <div>Header 3</div>
        </TableHead>
      </thead>
      <TableBody>
        <TableRow>
          <div>Row 1, Cell 1</div>
          <div>Row 1, Cell 2</div>
          <div>Row 1, Cell 3</div>
        </TableRow>
        <TableRow>
          <div>Row 2, Cell 1</div>
          <div>Row 2, Cell 2</div>
          <div>Row 2, Cell 3</div>
        </TableRow>
        <TableRow>
          <div>Row 3, Cell 1</div>
          <div>Row 3, Cell 2</div>
          <div>Row 3, Cell 3</div>
        </TableRow>
      </TableBody>
    </Table>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有斑马条纹的表格属性", async () => {
      const table = canvasElement.querySelector(".ui-table-zebra");
      await expect(table).toBeInTheDocument();
    });
  },
};

export const PinRows: Story = {
  args: {
    size: "md",
    zebra: false,
    pinRows: true,
    pinCols: false,
  },
  render: (args) => (
    <div className="ui-overflow-x-auto ui-h-80">
      <Table {...args}>
        <thead>
          <TableHead>
            <div></div>
            <div>Name</div>
            <div>Job</div>
            <div>company</div>
            <div>location</div>
            <div>Last Login</div>
            <div>Favorite Color</div>
          </TableHead>
        </thead>
        <TableBody>
          <TableRow>
            <div>1</div>
            <div>Cy Ganderton</div>
            <div>Quality Control Specialist</div>
            <div>Littel, Schaden and Vandervort</div>
            <div>Canada</div>
            <div>12/16/2020</div>
            <div>Blue</div>
          </TableRow>
          <TableRow>
            <div>2</div>
            <div>Hart Hagerty</div>
            <div>Desktop Support Technician</div>
            <div>Zemlak, Daniel and Leannon</div>
            <div>United States</div>
            <div>12/5/2020</div>
            <div>Purple</div>
          </TableRow>
          <TableRow>
            <div>3</div>
            <div>Brice Swyre</div>
            <div>Tax Accountant</div>
            <div>Carroll Group</div>
            <div>China</div>
            <div>8/15/2020</div>
            <div>Red</div>
          </TableRow>
          <TableRow>
            <div>4</div>
            <div>Brice Swyre</div>
            <div>Tax Accountant</div>
            <div>Carroll Group</div>
            <div>China</div>
            <div>8/15/2020</div>
            <div>Red</div>
          </TableRow>
          <TableRow>
            <div>5</div>
            <div>Brice Swyre</div>
            <div>Tax Accountant</div>
            <div>Carroll Group</div>
            <div>China</div>
            <div>8/15/2020</div>
            <div>Red</div>
          </TableRow>
          <TableRow>
            <div>6</div>
            <div>Brice Swyre</div>
            <div>Tax Accountant</div>
            <div>Carroll Group</div>
            <div>China</div>
            <div>8/15/2020</div>
            <div>Red</div>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查固定行的表格", async () => {
      const pin = canvasElement.querySelector(".ui-table-pin-rows");
      await expect(pin).toBeInTheDocument();
    });
  },
};

export const PinCols: Story = {
  args: {
    size: "md",
    zebra: false,
    pinRows: true,
    pinCols: true,
  },
  render: (args) => (
    <div className="ui-overflow-x-auto">
      <Table {...args}>
        <thead>
          <TableHead>
            <div></div>
            <div>Name</div>
            <div>Job</div>
            <div>company</div>
            <div>location</div>
            <div>Last Login</div>
            <div>Favorite Color</div>
            <div>Favorite Color</div>
            <div>Favorite Color</div>
            <div>Favorite Color</div>
          </TableHead>
        </thead>
        <TableBody>
          <TableRow>
            <div>1</div>
            <div>Cy Ganderton</div>
            <div>Quality Control Specialist</div>
            <div>Littel, Schaden and Vandervort</div>
            <div>Canada</div>
            <div>12/16/2020</div>
            <div>Blue</div>
            <div>Blue</div>
            <div>Blue</div>
            <div>Blue</div>
          </TableRow>
          <TableRow>
            <div>2</div>
            <div>Hart Hagerty</div>
            <div>Desktop Support Technician</div>
            <div>Zemlak, Daniel and Leannon</div>
            <div>United States</div>
            <div>12/5/2020</div>
            <div>Purple</div>
            <div>Purple</div>
            <div>Purple</div>
            <div>Purple</div>
          </TableRow>
          <TableRow>
            <div>3</div>
            <div>Brice Swyre</div>
            <div>Tax Accountant</div>
            <div>Carroll Group</div>
            <div>China</div>
            <div>8/15/2020</div>
            <div>Red</div>
            <div>Red</div>
            <div>Red</div>
            <div>Red</div>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查固定列的表格", async () => {
      const cols = canvasElement.querySelector(".ui-table-pin-cols");
      await expect(cols).toBeInTheDocument();
    });
  },
};

export const Hover: Story = {
  args: {
    size: "md",
    zebra: false,
    pinRows: false,
    pinCols: false,
  },
  render: (args) => (
    <Table {...args}>
      <thead>
        <TableHead>
          <div></div>
          <div>Name</div>
          <div>Job</div>
          <div>Favorite Color</div>
        </TableHead>
      </thead>
      <TableBody>
        <TableRow className="ui-hover">
          <div>1</div>
          <div>Cy Ganderton</div>
          <div>Quality Control Specialist</div>
          <div>Blue</div>
        </TableRow>
        <TableRow className="ui-hover">
          <div>2</div>
          <div>Hart Hagerty</div>
          <div>Desktop Support Technician</div>
          <div>Purple</div>
        </TableRow>
        <TableRow className="ui-hover">
          <div>3</div>
          <div>Brice Swyre</div>
          <div>Tax Accountant</div>
          <div>Red</div>
        </TableRow>
      </TableBody>
      <TableFooter></TableFooter>
    </Table>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查带有悬停效果的表格", async () => {
      const canvas = within(canvasElement);
      const table = canvas.getByRole("table") as HTMLTableElement;
      const rows = canvas.getAllByRole("row") as HTMLTableRowElement[];

      // 验证表格大小
      await expect(table).toHaveClass("ui-table-md");

      // 验证行数
      await expect(rows.length).toBe(5); // 包括表头行

      // 验证悬停效果
      const firstRow = rows[1];
      await userEvent.hover(firstRow);
      await expect(firstRow).toHaveClass("ui-hover");

      const secondRow = rows[2];
      await userEvent.hover(secondRow);
      await expect(secondRow).toHaveClass("ui-hover");

      const thirdRow = rows[3];
      await userEvent.hover(thirdRow);
      await expect(thirdRow).toHaveClass("ui-hover");
    });
  },
};

export const TableWithVisualElements: Story = {
  args: {
    size: "md",
    zebra: false,
    pinRows: false,
    pinCols: false,
  },
  render: (args) => (
    <Table {...args}>
      <thead>
        <TableHead>
          <div>
            <Checkbox />
          </div>
          <div>Name</div>
          <div>Job</div>
          <div></div>
        </TableHead>
      </thead>
      <TableBody>
        <TableRow>
          <div>
            <Checkbox />
          </div>
          <div className="ui-flex ui-items-center ui-space-x-2">
            <Avatar
              src="https://nexus.daisyui.com/assets/2-BQQx4q6E.png"
              innerClassName="ui-bg-base-content/10 ui-mask ui-mask-squircle"
              size="sm"
            />
            <div>
              <p className="ui-font-bold">Hart Hagerty</p>
              <p className="ui-text-sm ui-text-gray-500">United States</p>
            </div>
          </div>
          <div>Quality Control Specialist</div>
          <div>
            <Button size="sm">detail</Button>
          </div>
        </TableRow>
        <TableRow>
          <div>
            <Checkbox />
          </div>
          <div className="ui-flex ui-items-center ui-space-x-2">
            <Avatar
              src="https://img.daisyui.com/images/profile/demo/2@94.webp"
              innerClassName="ui-bg-base-content/10 ui-mask ui-mask-squircle"
              size="sm"
            />
            <div>
              <p className="ui-font-bold">Brice Swyre</p>
              <p className="ui-text-sm ui-text-gray-500">China</p>
            </div>
          </div>
          <div>Desktop Support Technician</div>
          <div>
            <Button size="sm">detail</Button>
          </div>
        </TableRow>
        <TableRow>
          <div>
            <Checkbox />
          </div>
          <div className="ui-flex ui-items-center ui-space-x-2">
            <Avatar
              src="https://img.daisyui.com/images/profile/demo/3@94.webp"
              innerClassName="ui-bg-base-content/10 ui-mask ui-mask-squircle"
              size="sm"
            />
            <div>
              <p className="ui-font-bold">Marjy Ferencz</p>
              <p className="ui-text-sm ui-text-gray-500">Russia</p>
            </div>
          </div>
          <div>Tax Accountant</div>
          <div>
            <Button size="sm">detail</Button>
          </div>
        </TableRow>
      </TableBody>
      <TableFooter></TableFooter>
    </Table>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查checkbox的表格", async () => {
      const pin = canvasElement.querySelector(".ui-checkbox");
      await expect(pin).toBeInTheDocument();
    });
  },
};

export const TableXS: Story = {
  args: {
    size: "xs",
    zebra: false,
    pinRows: false,
    pinCols: false,
  },
  render: (args) => (
    <Table {...args}>
      <thead>
        <TableHead>
          <div></div>
          <div>Name</div>
          <div>Job</div>
          <div>company</div>
          <div>location</div>
          <div>Last Login</div>
          <div>Favorite Color</div>
        </TableHead>
      </thead>
      <TableBody>
        <TableRow>
          <div>1</div>
          <div>Cy Ganderton</div>
          <div>Quality Control Specialist</div>
          <div>Littel, Schaden and Vandervort</div>
          <div>Canada</div>
          <div>12/16/2020</div>
          <div>Blue</div>
        </TableRow>
        <TableRow>
          <div>2</div>
          <div>Hart Hagerty</div>
          <div>Desktop Support Technician</div>
          <div>Zemlak, Daniel and Leannon</div>
          <div>United States</div>
          <div>12/5/2020</div>
          <div>Purple</div>
        </TableRow>
        <TableRow>
          <div>3</div>
          <div>Brice Swyre</div>
          <div>Tax Accountant</div>
          <div>Carroll Group</div>
          <div>China</div>
          <div>8/15/2020</div>
          <div>Red</div>
        </TableRow>
      </TableBody>
      <TableFooter></TableFooter>
    </Table>
  ),

  play: async ({ canvasElement, step }) => {
    await step("检查小尺寸表格", async () => {
      const pin = canvasElement.querySelector(".ui-table-xs");
      await expect(pin).toBeInTheDocument();
    });
  },
};

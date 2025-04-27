import { Meta, StoryObj } from "@storybook/react";
import { Tree, TreeProps } from "./tree";
import { TreeData } from "./types";
import { userEvent, within, expect, waitFor } from "@storybook/test";

const sampleData: TreeData[] = [
  {
    id: "1",
    name: "Node 1",
    children: [
      { id: "1-1", name: "Child Node 1-1" },
      { id: "1-2", name: "Child Node 1-2" },
    ],
  },
  {
    id: "2",
    name: "Node 2",
    children: [{ id: "2-1", name: "Child Node 2-1" }],
  },
];

const meta: Meta<TreeProps> = {
  title: "Components/Tree",
  component: Tree,
  parameters: {
    docs: {
      description: {
        component:
          "Tree 组件用于展示树形结构的数据，支持节点选择、查看、删除和创建子节点。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名",
    },
    data: {
      description: "树形结构的数据",
      control: false,
    },
    disableDrag: {
      control: "boolean",
      description: "是否禁用拖拽",
    },
    disableMultiSelection: {
      control: "boolean",
      description: "是否禁用多选",
    },
    onSelectNode: {
      description: "节点选择事件",
      control: false,
    },
    onViewNode: {
      description: "查看节点事件",
      control: false,
    },
    onDeleteNode: {
      description: "删除节点事件",
      control: false,
    },
    onCreateChildNode: {
      description: "创建子节点事件",
      control: false,
    },
    selectedNode: {
      control: "text",
      description: "选中的节点",
    },
    toolbarComponent: {
      description: "工具栏组件",
      control: false,
    },
  },
};

export default meta;

type Story = StoryObj<TreeProps>;

export const Default: Story = {
  args: {
    data: sampleData,
  },
  render: (args) => (
    <div className="ui-p-4 ui-bg-gray-100 ui-rounded-lg">
      <Tree {...args} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("应正确渲染树结构", async () => {
      // 等待渲染完成
      await waitFor(
        async () => {
          // 验证根节点渲染
          const rootNodes = canvas.getAllByText(/^Node \d$/);
          await expect(rootNodes.length).toBe(2);
          await expect(rootNodes[0]).toHaveTextContent("Node 1");
          await expect(rootNodes[1]).toHaveTextContent("Node 2");

          // 验证折叠图标的数量
          const collapseIcons =
            canvasElement.querySelectorAll(".lucide-chevron-up");
          await expect(collapseIcons.length).toBe(2);

          // 验证子节点初始可见
          const childNodes = canvas.getAllByText(/Child Node/);
          await expect(childNodes.length).toBe(3); // 总共3个子节点应该可见
        },
        { timeout: 5000 },
      );
    });

    await step("点击节点进行折叠", async () => {
      await waitFor(
        async () => {
          // 获取第一个节点的展开图标并点击
          const firstNodeCollapseIcon =
            canvasElement.querySelector(".lucide-chevron-up");
          if (!firstNodeCollapseIcon) {
            throw new Error("折叠图标未找到");
          }
          await userEvent.click(firstNodeCollapseIcon);

          // 通过图标变化验证折叠状态
          await waitFor(async () => {
            // 验证子节点是否隐藏
            const childNodes = canvas.queryAllByText(/Child Node 1-/);
            await expect(childNodes.length).toBe(0);
          });
        },
        { timeout: 5000 },
      );
    });
  },
};

export const WithSelection: Story = {
  args: {
    data: sampleData,
    selectedNode: "1",
  },
  render: (args) => (
    <div className="ui-p-4 ui-bg-gray-100 ui-rounded-lg">
      <Tree {...args} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证初始节点被选中", async () => {
      // 等待渲染完成
      await waitFor(
        async () => {
          // 查找背景色改变的选中节点
          const selectedNode = canvasElement.querySelector(".ui-bg-base-200");
          await expect(selectedNode).not.toBeNull();

          // 验证选中的是 Node 1
          await expect(selectedNode?.textContent).toContain("Node 1");
        },
        { timeout: 5000 },
      );
    });

    await step("验证点击其他节点可以改变选中状态", async () => {
      await waitFor(
        async () => {
          const node2 = canvas.getByText("Node 2");
          await userEvent.click(node2);

          await waitFor(async () => {
            // 查找背景色改变的选中节点
            const selectedNode = canvasElement.querySelector(".ui-bg-base-200");
            await expect(selectedNode).not.toBeNull();

            // 验证选中的是 Node 1
            await expect(selectedNode?.textContent).toContain("Node 2");
          });
        },
        { timeout: 5000 },
      );
    });
  },
};

export const WithMultiSelection: Story = {
  args: {
    data: sampleData,
    disableMultiSelection: false,
  },
  render: (args) => (
    <div className="ui-p-4 ui-bg-gray-100 ui-rounded-lg">
      <Tree {...args} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("测试多选功能", async () => {
      await waitFor(
        async () => {
          const user = userEvent.setup();
          // 选中第一个节点
          const firstNode = canvas.getByText("Child Node 1-1");
          await expect(firstNode).toBeInTheDocument();
          await user.click(firstNode);

          // 等待选中效果
          await waitFor(async () => {
            const selectedNode = canvasElement.querySelector(".ui-bg-base-200");
            await expect(selectedNode).not.toBeNull();
            await expect(selectedNode?.textContent).toContain("Child Node 1-1");

            // 选中第二个节点
            const secondNode = canvas.getByText("Child Node 1-2");
            // 按住Shift键
            await user.keyboard("[ShiftLeft>]");
            // 点击第二个节点
            await user.click(secondNode);
            // 释放Shift键
            await user.keyboard("[/ShiftLeft]");

            // 验证两个节点都被选中
            await waitFor(async () => {
              const selectedNodes =
                canvasElement.querySelectorAll(".ui-bg-base-200");
              await expect(selectedNodes.length).toBe(2);
            });
          });
        },
        { timeout: 5000 },
      );
    });
  },
};

export const WithDragAndDrop: Story = {
  args: {
    data: sampleData,
    disableDrag: false,
    selectedNode: "1-1",
  },
  render: (args) => (
    <div className="ui-p-4 ui-bg-gray-100 ui-rounded-lg">
      <Tree {...args} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("验证拖拽功能已启用", async () => {
      // 检查所有节点都有 draggable 属性
      const draggableNodes =
        canvasElement.querySelectorAll('[draggable="true"]');
      await expect(draggableNodes.length).toBeGreaterThan(0);
    });
  },
};

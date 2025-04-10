import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import Diff, { DiffProps } from "./diff";

const meta: Meta<DiffProps> = {
  title: "Components/Diff",
  component: Diff,
  parameters: {
    docs: {
      description: {
        component:
          "Diff 组件用于展示两个内容的对比效果，支持拖动分割线查看差异。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名",
    },
    dataTheme: {
      control: "text",
      description: "主题",
    },
    secondItem: {
      description: "第二个对比项",
      control: false,
    },
    children: {
      description: "第一个对比项",
      control: false,
    },
  },
};

export default meta;

type Story = StoryObj<DiffProps>;

// 文本对比
export const Text: Story = {
  args: {
    className: "ui-w-full",
    secondItem: (
      <div className="ui-bg-base-200 ui-grid ui-place-content-center ui-text-9xl ui-font-black">
        DAISY
      </div>
    ),
    children: (
      <div className="ui-bg-primary ui-text-primary-content ui-grid ui-place-content-center ui-text-9xl ui-font-black">
        DAISY
      </div>
    ),
  },
  render: (args) => <Diff {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("应正确渲染 Diff 组件", async () => {
      // 获取组件元素
      const diffContainer = canvasElement.querySelector(".ui-diff");
      
      // 验证主容器存在
      await expect(diffContainer).toBeTruthy();
      
      // 验证两个内容项存在
      const firstItem = canvasElement.querySelector(".ui-diff-item-1");
      const secondItem = canvasElement.querySelector(".ui-diff-item-2");
      await expect(firstItem).toBeTruthy();
      await expect(secondItem).toBeTruthy();
      
      // 验证分割线存在
      const resizer = canvasElement.querySelector(".ui-diff-resizer");
      await expect(resizer).toBeTruthy();
      
      // 验证文本内容
      await expect(firstItem?.textContent?.trim()).toBe("DAISY");
      await expect(secondItem?.textContent?.trim()).toBe("DAISY");
    });
    
    await step("验证分割线位置", async () => {
      const resizer = canvasElement.querySelector(".ui-diff-resizer");
      
      if (!resizer) {
        throw new Error("分割线元素不存在");
      }

      // 获取组件元素
      const diffContainer = canvasElement.querySelector(".ui-diff");
      if (!diffContainer) {
        throw new Error("组件元素不存在");
      }

      // 验证分割线位置
      const resizerRect = resizer.getBoundingClientRect();
      const containerRect = diffContainer.getBoundingClientRect();
      
      await expect(resizerRect.right).toBeGreaterThan(containerRect.left);
      await expect(resizerRect.right).toBeLessThan(containerRect.right);
    });
  },
};

// 图片对比
export const Image: Story = {
  args: {
    className: "ui-w-full",
  },
  render: (args) => (
    <Diff
      {...args}
      secondItem={
        <img
          alt="daisy"
          src="https://img.daisyui.com/images/stock/photo-1560717789-0ac7c58ac90a-blur.webp"
        />
      }
    >
      <img
        alt="daisy"
        src="https://img.daisyui.com/images/stock/photo-1560717789-0ac7c58ac90a.webp"
      />
    </Diff>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应正确渲染图片对比组件", async () => {
      // 验证主容器存在
      const diffContainer = canvasElement.querySelector(".ui-diff");
      await expect(diffContainer).toBeTruthy();
      
      // 验证两个图片项存在
      const firstItem = canvasElement.querySelector(".ui-diff-item-1");
      const secondItem = canvasElement.querySelector(".ui-diff-item-2");
      await expect(firstItem).toBeTruthy();
      await expect(secondItem).toBeTruthy();
      
      // 验证图片元素存在
      const images = canvasElement.querySelectorAll("img");
      await expect(images.length).toBe(2);
      await expect(images[0].getAttribute("alt")).toBe("daisy");
      await expect(images[1].getAttribute("alt")).toBe("daisy");
      
      // 验证图片源
      await expect(images[0].getAttribute("src")).toContain("photo-1560717789-0ac7c58ac90a.webp");
      await expect(images[1].getAttribute("src")).toContain("photo-1560717789-0ac7c58ac90a-blur.webp");
    });
    
    await step("验证分割线位置", async () => {
      const resizer = canvasElement.querySelector(".ui-diff-resizer");
      
      if (!resizer) {
        throw new Error("分割线元素不存在");
      }

      // 获取组件元素
      const diffContainer = canvasElement.querySelector(".ui-diff");
      if (!diffContainer) {
        throw new Error("组件元素不存在");
      }

      // 验证分割线位置
      const resizerRect = resizer.getBoundingClientRect();
      const containerRect = diffContainer.getBoundingClientRect();
      
      await expect(resizerRect.right).toBeGreaterThan(containerRect.left);
      await expect(resizerRect.right).toBeLessThan(containerRect.right);
    });
  },
};

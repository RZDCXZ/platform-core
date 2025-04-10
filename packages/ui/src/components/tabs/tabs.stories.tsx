import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import Tabs from "./tabs";
import Tab from "./tab";
import RadioTab from "./radio-tab";
import { useState } from "react";

const meta: Meta<typeof Tabs> = {
  title: "Components/Tabs",
  component: Tabs,
  subcomponents: {
    RadioTab: RadioTab as any,
    Tab: Tab as any,
  },
  parameters: {
    docs: {
      description: {
        component: "Tabs 组件用于创建多个选项卡。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["bordered", "lifted", "boxed"],
      description: "选项卡样式",
      table: {
        type: { summary: "bordered | lifted | boxed" },
      },
    },
    size: {
      control: "select",
      options: ["lg", "md", "sm", "xs"],
      description: "选项卡大小",
      table: {
        type: { summary: "lg | md | sm | xs" },
      },
    },
    className: {
      control: "text",
      description: "自定义类名",
      table: {
        type: { summary: "string" },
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

type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  args: {
    variant: "bordered",
    size: "md",
  },
  render: (args) => (
    <Tabs {...args}>
      <Tab active>Tab 1</Tab>
      <Tab>Tab 2</Tab>
      <Tab>Tab 3</Tab>
    </Tabs>
  ),
  play: async ({ canvasElement, step }) => {
    await step("默认情况下，第一个标签应该处于激活状态", async () => {
      const canvas = within(canvasElement);
      const tabs = canvas.getAllByRole("tab");
      
      await expect(tabs[0]).toHaveClass("ui-tab-active");
      await expect(tabs[1]).not.toHaveClass("ui-tab-active");
      await expect(tabs[2]).not.toHaveClass("ui-tab-active");
    });
  },
};

export const Lifted: Story = {
  args: {
    variant: "lifted",
    size: "md",
  },
  render: (args) => (
    <Tabs {...args}>
      <Tab active>Tab 1</Tab>
      <Tab disabled>Tab 2</Tab>
      <Tab>Tab 3</Tab>
    </Tabs>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证标签状态", async () => {
      const canvas = within(canvasElement);
      const tabs = canvas.getAllByRole("tab");
      
      await expect(tabs[0]).toHaveClass("ui-tab-active");
      await expect(tabs[1]).toHaveClass("ui-tab-disabled");
      await expect(tabs[2]).not.toHaveClass("ui-tab-active");
      await expect(tabs[2]).not.toHaveClass("ui-tab-disabled");
    });
    
    await step("验证 Lifted 样式", async () => {
      const tabsContainer = canvasElement.querySelector(".ui-tabs");
      await expect(tabsContainer).toHaveClass("ui-tabs-lifted");
    });
  },
};

export const Boxed: Story = {
  args: {
    variant: "boxed",
    size: "md",
  },
  render: (args) => (
    <Tabs {...args}>
      <Tab active>Tab 1</Tab>
      <Tab>Tab 2</Tab>
      <Tab>Tab 3</Tab>
    </Tabs>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证 Boxed 样式", async () => {
      const tabsContainer = canvasElement.querySelector(".ui-tabs");
      await expect(tabsContainer).toHaveClass("ui-tabs-boxed");
    });
  },
};

export const Sizes: Story = {
  args: {
    variant: "lifted",
    size: "lg",
  },
  render: (args) => (
    <>
      <Tabs {...args} size="lg">
        <Tab active>Tab 1</Tab>
        <Tab>Tab 2</Tab>
        <Tab>Tab 3</Tab>
      </Tabs>
      <Tabs {...args} size="md">
        <Tab active>Tab 1</Tab>
        <Tab>Tab 2</Tab>
        <Tab>Tab 3</Tab>
      </Tabs>
      <Tabs {...args} size="sm">
        <Tab active>Tab 1</Tab>
        <Tab>Tab 2</Tab>
        <Tab>Tab 3</Tab>
      </Tabs>
      <Tabs {...args} size="xs">
        <Tab active>Tab 1</Tab>
        <Tab>Tab 2</Tab>
        <Tab>Tab 3</Tab>
      </Tabs>
    </>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同尺寸的标签", async () => {
      const tabsContainers = canvasElement.querySelectorAll(".ui-tabs");
      
      await expect(tabsContainers[0]).toHaveClass("ui-tabs-lg");
      await expect(tabsContainers[1]).toHaveClass("ui-tabs-md");
      await expect(tabsContainers[2]).toHaveClass("ui-tabs-sm");
      await expect(tabsContainers[3]).toHaveClass("ui-tabs-xs");
      
      for (let i = 0; i < tabsContainers.length; i++) {
        const tabGroup = within(tabsContainers[i] as HTMLElement);
        const tabs = tabGroup.getAllByRole("tab");
        await expect(tabs[0]).toHaveClass("ui-tab-active");
      }
    });
  },
};

export const RadioTabBordered: Story = {
  args: {
    variant: "bordered",
    size: "md",
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState("Tab 2");

    return (
      <Tabs {...args}>
        <RadioTab
          label="Tab 1"
          name="tabs"
          contentClassName="p-2"
          active={activeTab === "Tab 1"}
          onClick={() => setActiveTab("Tab 1")}
        >
          Content 1
        </RadioTab>
        <RadioTab
          label="Tab 2"
          name="tabs"
          contentClassName="p-2"
          active={activeTab === "Tab 2"}
          onClick={() => setActiveTab("Tab 2")}
        >
          Content 2
        </RadioTab>
        <RadioTab
          label="Tab 3"
          name="tabs"
          contentClassName="p-2"
          active={activeTab === "Tab 3"}
          onClick={() => setActiveTab("Tab 3")}
        >
          Content 3
        </RadioTab>
      </Tabs>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("测试 RadioTab 交互", async () => {
      const canvas = within(canvasElement);
      const radioTabs = canvas.getAllByRole("tab");
      
      await userEvent.click(radioTabs[0]);
      await waitFor(() => expect(radioTabs[0]).toBeChecked());
      
      const contents = canvasElement.querySelectorAll(".ui-tab-content");
      await expect(contents[0].textContent).toContain("Content 1");
    });
  },
};

export const RadioTabLifted: Story = {
  args: {
    variant: "lifted",
    size: "md",
  },
  render: (args) => {
    const [activeTab, setActiveTab] = useState("Tab 2");

    return (
      <Tabs {...args}>
        <RadioTab
          label="Tab 1"
          name="tabs"
          contentClassName="p-2"
          active={activeTab === "Tab 1"}
          onClick={() => setActiveTab("Tab 1")}
        >
          Content 1
        </RadioTab>
        <RadioTab
          label="Tab 2"
          name="tabs"
          contentClassName="p-2"
          active={activeTab === "Tab 2"}
          onClick={() => setActiveTab("Tab 2")}
        >
          Content 2
        </RadioTab>
        <RadioTab
          label="Tab 3"
          name="tabs"
          contentClassName="p-2"
          active={activeTab === "Tab 3"}
          onClick={() => setActiveTab("Tab 3")}
        >
          Content 3
        </RadioTab>
      </Tabs>
    );
  },
  play: async ({ canvasElement, step }) => {
    await step("验证 Lifted 样式和交互", async () => {
      const canvas = within(canvasElement);
      const radioTabs = canvas.getAllByRole("tab");
      const tabsContainer = canvasElement.querySelector(".ui-tabs");
      
      await expect(tabsContainer).toHaveClass("ui-tabs-lifted");
      
      await userEvent.click(radioTabs[2]);
      await waitFor(() => expect(radioTabs[2]).toBeChecked());
    });
  },
};

export const CustomColor: Story = {
  args: {
    variant: "bordered",
    size: "md",
  },
  render: (args) => (
    <Tabs {...args}>
      <Tab active className="ui-bg-blue-500 ui-text-white">
        Tab 1
      </Tab>
      <Tab>Tab 2</Tab>
      <Tab>Tab 3</Tab>
    </Tabs>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证自定义颜色样式", async () => {
      const canvas = within(canvasElement);
      const tabs = canvas.getAllByRole("tab");
      
      await expect(tabs[0]).toHaveClass("ui-bg-blue-500");
      await expect(tabs[0]).toHaveClass("ui-text-white");
      await expect(tabs[1]).not.toHaveClass("ui-bg-blue-500");
    });
  },
};

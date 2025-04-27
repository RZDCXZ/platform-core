import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor, fn } from "@storybook/test";
import Accordion, { AccordionProps } from "./accordion";
import { AccordionContent, AccordionTitle } from ".";
import { Join } from "../join";

const meta: Meta<AccordionProps> = {
  title: "Components/Accordion",
  component: Accordion,
  parameters: {
    docs: {
      description: {
        component:
          "手风琴组件是一种特殊的折叠面板，用于显示和隐藏内容，但一次只能打开一个项。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
  },
};

export default meta;

type Story = StoryObj<AccordionProps & { className: string }>;

export const Default: Story = {
  args: {
    className: "ui-bg-gray-400",
  },
  render: (args: AccordionProps & { className: string }) => (
    <div className="ui-mt-1 ui-space-y-1">
      <Accordion defaultChecked {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #1
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #2
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #3
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("默认展开第一个面板", async () => {
      const firstAccordion = canvasElement.querySelectorAll(
        ".ui-collapse",
      )[0] as HTMLElement;

      const firstCheckbox = within(firstAccordion).getByRole("radio");
      await expect(firstCheckbox).toBeChecked();
    });

    // 验证点击展开另一个面板，其他面板应收起
    await step("点击展开另一个面板，其他面板应收起", async () => {
      const allAccordions = canvasElement.querySelectorAll(".ui-collapse");
      const firstContent = allAccordions[0].querySelector(
        ".ui-collapse-content",
      ) as HTMLElement;
      const secondAccordion = allAccordions[1] as HTMLElement;
      const secondCheckbox = within(secondAccordion).getByRole("radio");

      // 点击第二个面板
      await userEvent.click(secondCheckbox);

      // 通过 visibility 验证内容区域
      await waitFor(() => {
        expect(firstContent).toHaveStyle("visibility: hidden"); // 第一个内容应隐藏
        const secondContent = secondAccordion.querySelector(
          ".ui-collapse-content",
        ) as HTMLElement;
        expect(secondContent).toHaveStyle("visibility: visible"); // 第二个内容应显示
      });
    });
  },
};

export const Arrow: Story = {
  args: {
    className: "ui-bg-gray-400",
    icon: "arrow",
  },
  render: (args: AccordionProps & { className: string }) => (
    <div className="ui-mt-1 ui-space-y-1">
      <Accordion defaultChecked {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #1
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #2
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #3
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示箭头图标", async () => {
      const icons = canvasElement.querySelectorAll(".ui-collapse-arrow");
      await expect(icons.length).toBeGreaterThan(0);
    });
  },
};

export const Plus: Story = {
  args: {
    className: "ui-bg-gray-400",
    icon: "plus",
  },
  render: (args: AccordionProps & { className: string }) => (
    <div className="ui-mt-1 ui-space-y-1">
      <Accordion defaultChecked {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #1
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #2
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #3
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示加号图标", async () => {
      const icons = canvasElement.querySelectorAll(".ui-collapse-plus");
      await expect(icons.length).toBeGreaterThan(0);
    });
  },
};

export const Joined: Story = {
  args: {
    className: "ui-join-item ui-border ui-border-base-300",
    icon: "plus",
  },
  render: (args: AccordionProps & { className: string }) => (
    <Join className="ui-w-full" vertical>
      <Accordion defaultChecked {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #1
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #2
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
      <Accordion {...args}>
        <AccordionTitle className="ui-text-xl ui-font-medium">
          Accordion #3
        </AccordionTitle>
        <AccordionContent>
          <p>Here are some hidden content, which is now public</p>
        </AccordionContent>
      </Accordion>
    </Join>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应正确应用 Join 样式", async () => {
      const accordionItems = canvasElement.querySelectorAll(
        ".ui-join-item",
      ) as NodeListOf<HTMLElement>;
      await expect(accordionItems.length).toBe(3);

      const firstItem = accordionItems[0];
      await expect(window.getComputedStyle(firstItem).borderTopLeftRadius).toBe(
        "4px",
      );
      await expect(
        window.getComputedStyle(firstItem).borderTopRightRadius,
      ).toBe("4px");
    });
  },
};

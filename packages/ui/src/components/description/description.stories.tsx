import { Meta, StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import { DescriptionProps } from "./description";
import { Description, DescriptionContent, DescriptionItem } from "./index";
import DescriptionTitle from "./description-title";

const meta: Meta<DescriptionProps> = {
  title: "Components/Description",
  component: Description,
  parameters: {
    docs: {
      description: {
        component: "Description 组件用于展示描述性的信息，支持水平和垂直布局。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名",
    },
  },
  subcomponents: {
    // DescriptionContent,
    // DescriptionTitle,
    // DescriptionItem,
  },
};

export default meta;

type Story = StoryObj<DescriptionProps>;

export const Default: Story = {
  args: {
    children: (
      <Description>
        <DescriptionTitle title="用户信息" />
        <DescriptionContent>
          <DescriptionItem key="1" label="姓名:">
            张三
          </DescriptionItem>
          <DescriptionItem key="2" label="年龄:">
            28
          </DescriptionItem>
          <DescriptionItem key="3" label="地址:">
            北京市朝阳区
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    ),
  },
  parameters: {
    docs: {
      source: {
        code: `
<Description>
  <DescriptionTitle title="用户信息" />
  <DescriptionContent >
    <DescriptionItem key="1" label="姓名:">张三</DescriptionItem>
    <DescriptionItem key="2" label="年龄:">28</DescriptionItem>
    <DescriptionItem key="3" label="地址:">北京市朝阳区</DescriptionItem>
  </DescriptionContent>
</Description>
        `,
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("标题应正确显示", async () => {
      const canvas = within(canvasElement);
      const titleElement = canvas.getByText("用户信息");
      await expect(titleElement).toBeInTheDocument();

      // 检查标题样式
      const titleStyles = window.getComputedStyle(titleElement);
      const fontWeight = titleStyles.fontWeight;
      await expect(["bold", "700"].includes(fontWeight)).toBe(true);
    });

    await step("描述项应正确显示标签和内容", async () => {
      const canvas = within(canvasElement);

      // 检查所有标签文本是否存在
      const nameLabel = canvas.getByText("姓名:");
      const ageLabel = canvas.getByText("年龄:");
      const addressLabel = canvas.getByText("地址:");

      await expect(nameLabel).toBeInTheDocument();
      await expect(ageLabel).toBeInTheDocument();
      await expect(addressLabel).toBeInTheDocument();

      // 检查所有内容是否存在
      const nameContent = canvas.getByText("张三");
      const ageContent = canvas.getByText("28");
      const addressContent = canvas.getByText("北京市朝阳区");

      await expect(nameContent).toBeInTheDocument();
      await expect(ageContent).toBeInTheDocument();
      await expect(addressContent).toBeInTheDocument();
    });

    await step("描述项应垂直布局", async () => {
      const canvas = within(canvasElement);
      const descriptionItems =
        canvasElement.querySelectorAll(".ui-min-h-\\[24\\]");

      // 确保父元素不包含水平布局类
      for (let i = 0; i < descriptionItems.length; i++) {
        const parentItem = descriptionItems[i].parentElement;
        await expect(parentItem?.classList.contains("ui-flex")).toBe(false);
      }
    });
  },
};

export const HorizontalLayout: Story = {
  args: {
    children: (
      <Description>
        <DescriptionContent className="ui-grid-cols-3">
          <DescriptionItem key="1" label="姓名:" layout="horizontal">
            张三
          </DescriptionItem>
          <DescriptionItem key="2" label="年龄:" layout="horizontal">
            28
          </DescriptionItem>
          <DescriptionItem key="3" label="地址:" layout="horizontal">
            北京市朝阳区
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    ),
  },
  parameters: {
    docs: {
      source: {
        code: `
<Description>
  <DescriptionContent className="grid-cols-3" >
    <DescriptionItem key="1" label="姓名:" layout="horizontal">张三</DescriptionItem>
    <DescriptionItem key="2" label="年龄:" layout="horizontal">28</DescriptionItem>
    <DescriptionItem key="3" label="地址:" layout="horizontal">北京市朝阳区</DescriptionItem>
  </DescriptionContent>
</Description>
        `,
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("描述项应水平布局", async () => {
      const descriptionItems = canvasElement.querySelectorAll(
        "[layout='horizontal']",
      );

      // 检查是否有水平布局类
      for (let i = 0; i < descriptionItems.length; i++) {
        const parentElement = descriptionItems[i].parentElement;
        await expect(parentElement?.classList.contains("ui-flex")).toBe(true);
      }
    });

    await step("Grid 布局应该是 3 列", async () => {
      const descriptionContent = canvasElement.querySelector(".ui-grid-cols-3");
      await expect(descriptionContent).toBeInTheDocument();

      // 计算子项数量
      const items = descriptionContent?.querySelectorAll(".ui-flex");
      await expect(items?.length).toBe(3);
    });

    await step("标签和内容应在同一行", async () => {
      const descriptionItems = canvasElement.querySelectorAll(".ui-flex");

      for (let i = 0; i < descriptionItems.length; i++) {
        const labelElement = descriptionItems[i].querySelector(".ui-mr-1");
        await expect(labelElement).toBeInTheDocument();
      }
    });
  },
};

export const CustomColumns: Story = {
  args: {
    children: (
      <Description>
        <DescriptionTitle title="用户信息" />
        <DescriptionContent className="ui-grid-cols-6">
          <DescriptionItem key="1" label="姓名:">
            张三
          </DescriptionItem>
          <DescriptionItem key="2" label="年龄:">
            28
          </DescriptionItem>
          <DescriptionItem key="3" label="地址:">
            北京市朝阳区
          </DescriptionItem>
          <DescriptionItem key="4" label="职业:">
            软件工程师
          </DescriptionItem>
          <DescriptionItem key="5" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="6" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="7" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="8" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="9" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="10" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="11" label="公司:">
            某科技公司
          </DescriptionItem>
          <DescriptionItem key="12" label="公司:">
            某科技公司
          </DescriptionItem>
        </DescriptionContent>
      </Description>
    ),
  },
  parameters: {
    docs: {
      source: {
        code: `
<Description>
  <DescriptionTitle title="用户信息" />
  <DescriptionContent className="grid-cols-6" >
    <DescriptionItem key="1" label="姓名:">张三</DescriptionItem>
    <DescriptionItem key="2" label="年龄:">28</DescriptionItem>
    <DescriptionItem key="3" label="地址:">北京市朝阳区</DescriptionItem>
    <DescriptionItem key="4" label="职业:">软件工程师</DescriptionItem>
    <DescriptionItem key="5" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="6" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="7" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="8" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="9" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="10" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="11" label="公司:">某科技公司</DescriptionItem>
    <DescriptionItem key="12" label="公司:">某科技公司</DescriptionItem>
  </DescriptionContent>
</Description>
        `,
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    await step("应使用正确的 grid-cols-6 类", async () => {
      const descriptionContent = canvasElement.querySelector(".ui-grid-cols-6");
      await expect(descriptionContent).toBeInTheDocument();
    });

    await step("应显示所有描述项", async () => {
      const canvas = within(canvasElement);

      // 检查所有条目是否展示
      await expect(canvas.getByText("张三")).toBeInTheDocument();
      await expect(canvas.getByText("28")).toBeInTheDocument();
      await expect(canvas.getByText("北京市朝阳区")).toBeInTheDocument();
      await expect(canvas.getByText("软件工程师")).toBeInTheDocument();

      // 检查多个相同标签的项目
      const companyLabels = canvas.getAllByText("公司:");
      await expect(companyLabels.length).toBe(8);

      // 检查内容项的总数
      const descriptionItems = canvasElement.querySelectorAll(".ui-h-6");
      await expect(descriptionItems.length).toBe(12);
    });

    await step("标题应正确显示", async () => {
      const canvas = within(canvasElement);
      const titleElement = canvas.getByText("用户信息");
      await expect(titleElement).toBeInTheDocument();

      // 检查标题样式
      const titleStyles = window.getComputedStyle(titleElement);
      await expect(titleStyles.backgroundColor).not.toBe("transparent");
    });
  },
};

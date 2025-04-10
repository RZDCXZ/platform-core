import type { StoryObj } from "@storybook/react";
import Carousel from "./carousel";
import CarouselItem from "./carousel-item";
import { expect, userEvent, waitFor, within } from "@storybook/test";

const meta = {
  title: "Components/Carousel",
  component: Carousel,
  subcomponents: { CarouselItem },
  parameters: {
    docs: {
      description: {
        component: "轮播图用于在可滚动区域中展示图片或内容。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    dots: {
      description: "是否显示指示点",
      table: {
        type: { summary: "boolean" },
      },
      control: "boolean",
    },
    infinite: {
      description: "是否无限循环",
      table: {
        type: { summary: "boolean" },
      },
      control: "boolean",
    },
    speed: {
      description: "切换速度（毫秒）",
      table: {
        type: { summary: "number" },
      },
      control: "number",
    },
    slidesToShow: {
      description: "一次显示的幻灯片数量",
      table: {
        type: { summary: "number" },
      },
      control: "number",
    },
    slidesToScroll: {
      description: "每次滚动的幻灯片数量",
      table: {
        type: { summary: "number" },
      },
      control: "number",
    },
    autoplay: {
      description: "是否自动播放",
      table: {
        type: { summary: "boolean" },
      },
      control: "boolean",
    },
    autoplaySpeed: {
      description: "自动播放速度（毫秒）",
      table: {
        type: { summary: "number" },
      },
      control: "number",
    },
    pauseOnHover: {
      description: "鼠标悬停时暂停",
      table: {
        type: { summary: "boolean" },
      },
      control: "boolean",
    },
    vertical: {
      description: "是否垂直滚动",
      table: {
        type: { summary: "boolean" },
      },
      control: "boolean",
    },
    dotsClass: {
      description: "自定义指示点的类名",
      table: {
        type: { summary: "string" },
      },
      control: "text",
    },
    children: {
      description: "子组件",
      table: {
        type: { summary: "ReactElement<CarouselItemProps>[]" },
      },
      control: false,
    },
  },
};

export default meta;
type Story = StoryObj<typeof Carousel>;

const images = [
  "https://img.daisyui.com/images/stock/photo-1625726411847-8cbb60cc71e6.webp",
  "https://img.daisyui.com/images/stock/photo-1609621838510-5ad474b7d25d.webp",
  "https://img.daisyui.com/images/stock/photo-1414694762283-acccc27bca85.webp",
  "https://img.daisyui.com/images/stock/photo-1665553365602-b2fb8e5d1707.webp",
];

export const Default: Story = {
  args: {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    pauseOnHover: true,
    vertical: false,
  },
  render: (args) => (
    <Carousel {...args}>
      {images.map((src, index) => (
        <CarouselItem key={index} src={src} />
      ))}
    </Carousel>
  ),
  play: async ({ canvasElement, step }) => {
    await step("默认自动轮播", async () => {
      const carousel = canvasElement.querySelector(".slick-slide");
      await expect(carousel).toBeInTheDocument();
    });
    await step("点击圆点切换下一张", async () => {
      const carousel = canvasElement.querySelector(".slick-dots") as HTMLElement;
        const dotButtons = within(carousel).queryAllByRole("button");
          await userEvent.click(dotButtons[0]);
          await waitFor(() => {
            const currentSlide = canvasElement.querySelectorAll(".slick-slide");
            expect(currentSlide[0]).toHaveClass("slick-slide slick-cloned");
          });
    });
  },
};

export const WithCustomSettings: Story = {
  args: {
    dots: true,
    infinite: false,
    speed: 700,
    slidesToShow: 2,
    slidesToScroll: 2,
    autoplay: false,
    autoplaySpeed: 3000,
    pauseOnHover: true,
    vertical: false,
  },
  render: (args) => (
    <Carousel {...args}>
      {images.map((src, index) => (
        <CarouselItem key={index} src={src} />
      ))}
    </Carousel>
  ),
  play: async ({ canvasElement, step }) => {
    await step("默认显示前两张图片", async () => {
      const carouselItems = canvasElement.querySelector(".slick-track");
      await expect(carouselItems).toBeInTheDocument();
    });
  },
};

export const Vertical: Story = {
  args: {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    pauseOnHover: true,
    vertical: true,
  },
  render: (args) => (
    <Carousel {...args}>
      {images.map((src, index) => (
        <CarouselItem key={index} src={src} />
      ))}
    </Carousel>
  ),
  play: async ({ canvasElement, step }) => {
    await step("垂直方向自动轮播", async () => {
      const carousel = canvasElement.querySelector(".slick-vertical");
      await expect(carousel).toBeInTheDocument();
    });
  },
};

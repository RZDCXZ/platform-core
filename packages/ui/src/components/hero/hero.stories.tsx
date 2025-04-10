import { Meta, StoryObj } from "@storybook/react";
import Hero, { HeroProps } from "./hero";
import HeroContent from "./hero-content";
import HeroOverlay from "./hero-overlay";
import { Button } from "../button";
import { Link } from "../link";
import { Input } from "../input";
import { expect, within } from "@storybook/test";

const meta: Meta<HeroProps> = {
  title: "Components/Hero",
  component: Hero,
  parameters: {
    docs: {
      description: {
        component: "Hero 组件用于显示一个带有标题和描述的大盒子或图像。",
      },
    },
  },
  tags: ["autodocs"],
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
      type: "string",
    },
  },
};

export default meta;

type Story = StoryObj<HeroProps>;

export const Default: Story = {
  args: {},
  render: (args) => (
    <Hero {...args}>
      <HeroContent>
        <div className="ui-text-center">
          <h1 className="ui-mb-5 ui-text-5xl ui-font-bold">Hello there</h1>
          <p className="ui-py-6">
            Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
            excepturi exercitationem quasi. In deleniti eaque aut repudiandae et
            a id nisi.
          </p>
          <Button color="primary">Get Started</Button>
        </div>
      </HeroContent>
    </Hero>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证基础布局", async () => {
      const canvas = within(canvasElement);
      const hero = canvas.getByRole("banner");
      await expect(hero).toBeInTheDocument();

      // 验证标题和按钮存在
      const heading = canvas.getByRole("heading", { name: "Hello there" });
      const button = canvas.getByRole("button", { name: "Get Started" });
      expect(heading).toBeInTheDocument();
      expect(button).toBeInTheDocument();
    });
  },
};

export const HeroWithFigure: Story = {
  args: {},
  render: (args) => (
    <Hero {...args}>
      <HeroContent>
        <figure className="ui-mb-10">
          <img
            src="https://img.daisyui.com/images/stock/photo-1635805737707-575885ab0820.webp"
            alt="Placeholder"
            className="ui-rounded-lg"
          />
        </figure>
        <div>
          <h1 className="ui-mb-5 ui-text-5xl ui-font-bold">Hello there</h1>
          <p className="ui-py-6">
            Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
            excepturi exercitationem quasi. In deleniti eaque aut repudiandae et
            a id nisi.
          </p>
          <Button color="primary">Get Started</Button>
        </div>
      </HeroContent>
    </Hero>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证图片布局", async () => {
      const canvas = within(canvasElement);
      const hero = canvas.getByRole("banner");
      await expect(hero).toBeInTheDocument();

      // 验证图片存在
      const image = canvas.getByRole("img", { name: "Placeholder" });
      expect(image).toBeInTheDocument();
    });
  },
};

export const HeroWithFigureReverseOrder: Story = {
  args: {},
  render: (args) => (
    <Hero {...args}>
      <HeroContent>
        <div>
          <h1 className="ui-mb-5 ui-text-5xl ui-font-bold">Hello there</h1>
          <p className="ui-py-6">
            Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
            excepturi exercitationem quasi. In deleniti eaque aut repudiandae et
            a id nisi.
          </p>
          <Button color="primary">Get Started</Button>
        </div>
        <figure className="ui-mb-10">
          <img
            src="https://img.daisyui.com/images/stock/photo-1635805737707-575885ab0820.webp"
            alt="Placeholder"
            className="ui-rounded-lg"
          />
        </figure>
      </HeroContent>
    </Hero>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证反向布局", async () => {
      const canvas = within(canvasElement);
      const hero = canvas.getByRole("banner");
      await expect(hero).toBeInTheDocument();

      // 验证内容顺序
      const contentContainer = canvas.getByText("Hello there").parentElement;
      const figure = canvas.getByRole("figure");

      // 检查内容是否在图片之前（DOM 顺序）
      expect(contentContainer?.nextElementSibling).toBe(figure);

      // 验证关键元素存在
      const image = canvas.getByRole("img", { name: "Placeholder" });
      const button = canvas.getByRole("button", { name: "Get Started" });
      expect(image).toBeInTheDocument();
      expect(button).toBeInTheDocument();
    });
  },
};

export const HeroWithForm: Story = {
  args: {},
  render: (args) => (
    <Hero {...args}>
      <HeroContent>
        <div className="ui-max-w-md ui-bg-slate-50 ui-rounded-lg ui-p-12">
          <form>
            <p className="ui-mb-4">Email</p>
            <Input placeholder="email" className="ui-w-full" />
            <p className="ui-mb-4 ui-mt-4">Password</p>
            <Input
              placeholder="password"
              type="password"
              className="ui-w-full ui-mb-2"
            />
            <Link href="#">Forgot password?</Link>
            <Button type="submit" color="primary" className="ui-w-full ui-mt-7">
              Login
            </Button>
          </form>
        </div>
        <div>
          <h1 className="ui-mb-5 ui-text-5xl ui-font-bold">Login now!</h1>
          <p className="ui-py-6">
            {" "}
            Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
            excepturi exercitationem quasi. In deleniti eaque aut repudiandae et
            a id nisi.
          </p>
        </div>
      </HeroContent>
    </Hero>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证表单功能", async () => {
      const canvas = within(canvasElement);
      const hero = canvas.getByRole("banner");
      await expect(hero).toBeInTheDocument();

      // 验证表单元素
      const emailInput = canvas.getByPlaceholderText("email");
      const passwordInput = canvas.getByPlaceholderText("password");
      const loginButton = canvas.getByRole("button", { name: "Login" });
      expect(emailInput).toBeInTheDocument();
      expect(passwordInput).toBeInTheDocument();
      expect(loginButton).toBeInTheDocument();
    });
  },
};

export const HeroWithOverlayImage: Story = {
  args: {
    dataTheme: "dark",
  },
  render: (args) => (
    <Hero
      {...args}
      style={{
        backgroundImage:
          "url(https://img.daisyui.com/images/stock/photo-1507358522600-9f71e620c44e.webp)",
      }}
    >
      <HeroOverlay></HeroOverlay>
      <HeroContent>
        <div className="ui-text-center ui-text-neutral-content">
          <h1 className="ui-mb-5 ui-text-5xl ui-font-bold">Hello there</h1>
          <p className="ui-mb-5">
            Provident cupiditate voluptatem et in. Quaerat fugiat ut assumenda
            excepturi exercitationem quasi. In deleniti eaque aut repudiandae et
            a id nisi.
          </p>
          <button className="ui-btn ui-btn-primary">Get Started</button>
        </div>
      </HeroContent>
    </Hero>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证遮罩层布局", async () => {
      const canvas = within(canvasElement);
      const overlay = canvas.getByTestId("hero-overlay");
      expect(overlay).toBeInTheDocument();
    });
  },
};

export const ResponsiveLayout: Story = {
  args: {},
  render: (args) => (
    <Hero {...args}>
      <HeroContent className="ui-flex-col md:ui-flex-row">
        <div className="ui-text-center md:ui-text-left">
          <h1 className="ui-mb-5 ui-text-5xl ui-font-bold">Responsive Hero</h1>
          <p className="ui-py-6">Adaptive layout for different screen sizes</p>
          <Button color="primary">Learn More</Button>
        </div>
        <figure className="ui-mt-10 md:ui-mt-0">
          <img
            src="https://img.daisyui.com/images/stock/photo-1635805737707-575885ab0820.webp"
            alt="Responsive"
            className="ui-rounded-lg"
          />
        </figure>
      </HeroContent>
    </Hero>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证响应式布局", async () => {
      const canvas = within(canvasElement);
      const hero = canvas.getByRole("banner");
      await expect(hero).toBeInTheDocument();

      // 验证响应式类名存在
      const contentContainer = hero.firstElementChild;
      expect(contentContainer).toHaveClass("md:ui-flex-row");
    });
  },
};

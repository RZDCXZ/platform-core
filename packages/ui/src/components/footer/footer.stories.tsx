import { StoryObj } from "@storybook/react";
import Footer, { FooterProps } from "./footer";
import FooterTitle from "./footer-title";
import { Link } from "../link";
import { Button } from "../button";
import { Input } from "../input";
import { Form } from "../form";
import Label from "../form/form-label";
import { Twitter, Youtube, Facebook } from "../icons";
import { expect, within } from "@storybook/test";

const meta = {
  title: "Components/Footer",
  component: Footer,
  subcomponents: {
    FooterTitle,
  },
  parameters: {
    docs: {
      description: {
        component: "页脚组件，用于展示网站底部信息。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    center: {
      control: "boolean",
      description: "是否居中显示",
    },
    className: {
      control: "text",
      description: "自定义类名",
    },
    dataTheme: {
      control: "text",
      description: "主题",
    },
  },
};

export default meta;
type Story = StoryObj<FooterProps>;

// Logo SVG 组件
const LogoSvg = () => (
  <Twitter
    className="ui-size-12 ui-fill-current"
    role="img"
    aria-label="Company logo"
  />
);

// 社交图标组件
const SocialIcons = () => (
  <div
    className="ui-grid ui-grid-flow-col ui-gap-4"
    role="group"
    aria-label="Social media links"
  >
    <Link aria-label="Twitter">
      <Twitter className="ui-size-6 ui-fill-current" />
    </Link>
    <Link aria-label="YouTube">
      <Youtube className="ui-size-6 ui-fill-current" />
    </Link>
    <Link aria-label="Facebook">
      <Facebook className="ui-size-6 ui-fill-current" />
    </Link>
  </div>
);

// 基础页脚测试
export const Default: Story = {
  args: {
    className: "ui-bg-neutral ui-text-neutral-content ui-p-10",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <nav>
        <FooterTitle>Services</FooterTitle>
        <Link className="ui-link ui-link-hover">Branding</Link>
        <Link className="ui-link ui-link-hover">Design</Link>
        <Link className="ui-link ui-link-hover">Marketing</Link>
        <Link className="ui-link ui-link-hover">Advertisement</Link>
      </nav>
      <nav>
        <FooterTitle>Company</FooterTitle>
        <Link className="ui-link ui-link-hover">About us</Link>
        <Link className="ui-link ui-link-hover">Contact</Link>
        <Link className="ui-link ui-link-hover">Jobs</Link>
        <Link className="ui-link ui-link-hover">Press kit</Link>
      </nav>
      <nav>
        <FooterTitle>Legal</FooterTitle>
        <Link className="ui-link ui-link-hover">Terms of use</Link>
        <Link className="ui-link ui-link-hover">Privacy policy</Link>
        <Link className="ui-link ui-link-hover">Cookie policy</Link>
      </nav>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证基础布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证导航项数量
      const navs = canvas.getAllByRole("navigation");
      expect(navs.length).toBe(3);

      // 验证标题存在
      const titles = canvas.getAllByText(/Services|Company|Legal/);
      expect(titles.length).toBe(3);

      // 验证链接数量
      const links = canvas.getAllByRole("link");
      expect(links.length).toBeGreaterThanOrEqual(3);
    });
  },
};

// 带Logo的页脚测试
export const WithLogo: Story = {
  args: {
    className: "ui-bg-base-200 ui-text-base-content ui-p-10",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <aside>
        <LogoSvg />
        <p>
          ACME Industries Ltd.
          <br />
          Providing reliable tech since 1992
        </p>
      </aside>
      <nav>
        <FooterTitle>Services</FooterTitle>
        <Link className="ui-link ui-link-hover">Branding</Link>
        <Link className="ui-link ui-link-hover">Design</Link>
        <Link className="ui-link ui-link-hover">Marketing</Link>
        <Link className="ui-link ui-link-hover">Advertisement</Link>
      </nav>
      <nav>
        <FooterTitle>Company</FooterTitle>
        <Link className="ui-link ui-link-hover">About us</Link>
        <Link className="ui-link ui-link-hover">Contact</Link>
        <Link className="ui-link ui-link-hover">Jobs</Link>
        <Link className="ui-link ui-link-hover">Press kit</Link>
      </nav>
      <nav>
        <FooterTitle>Legal</FooterTitle>
        <Link className="ui-link ui-link-hover">Terms of use</Link>
        <Link className="ui-link ui-link-hover">Privacy policy</Link>
        <Link className="ui-link ui-link-hover">Cookie policy</Link>
      </nav>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证Logo布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证Logo存在
      const logo = canvas.getByRole("img", { name: "Company logo" });
      expect(logo).toBeInTheDocument();

      // 验证公司信息
      const companyInfo = canvas.getByText(/ACME Industries Ltd/);
      expect(companyInfo).toBeInTheDocument();
    });
  },
};

// 带表单的页脚测试
export const WithForm: Story = {
  args: {
    className: "ui-bg-base-200 ui-text-base-content ui-p-10",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <nav>
        <FooterTitle>Services</FooterTitle>
        <Link className="ui-link ui-link-hover">Branding</Link>
        <Link className="ui-link ui-link-hover">Design</Link>
        <Link className="ui-link ui-link-hover">Marketing</Link>
        <Link className="ui-link ui-link-hover">Advertisement</Link>
      </nav>
      <Form>
        <FooterTitle>Newsletter</FooterTitle>
        <fieldset className="ui-form-control ui-w-80">
          <Label>
            <span className="ui-label-text">Enter your email address</span>
          </Label>
          <div className="ui-join">
            <Input
              type="text"
              placeholder="username@site.com"
              className="ui-join-item"
            />
            <Button color="primary" className="ui-join-item">
              Subscribe
            </Button>
          </div>
        </fieldset>
      </Form>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证表单布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证表单元素存在
      const input = canvas.getByPlaceholderText("username@site.com");
      expect(input).toBeInTheDocument();

      const button = canvas.getByRole("button", { name: "Subscribe" });
      expect(button).toBeInTheDocument();
    });
  },
};

// Logo和社交图标页脚
export const WithLogoAndSocial: Story = {
  args: {
    className: "ui-bg-neutral ui-text-neutral-content ui-p-10",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <aside>
        <LogoSvg />
        <p>
          ACME Industries Ltd.
          <br />
          Providing reliable tech since 1992
        </p>
      </aside>
      <nav>
        <FooterTitle>Social</FooterTitle>
        <SocialIcons />
      </nav>
    </Footer>
  ),
};

// 版权信息页脚测试
export const Copyright: Story = {
  args: {
    className:
      "ui-footer ui-footer-center ui-bg-base-300 ui-text-base-content ui-p-4",
    center: true,
  },
  render: (args) => (
    <Footer {...args}>
      <aside>
        <p>
          Copyright © {new Date().getFullYear()} - All right reserved by ACME
          Industries Ltd
        </p>
      </aside>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证版权布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证居中布局
      const computedStyle = window.getComputedStyle(footer);
      expect(computedStyle.textAlign).toBe("center");

      // 验证版权信息
      const copyrightText = canvas.getByText(/Copyright ©/);
      expect(copyrightText).toBeInTheDocument();
    });
  },
};

// 版权信息和社交图标页脚
export const CopyrightWithSocial: Story = {
  args: {
    className: "ui-bg-neutral ui-text-neutral-content ui-items-center ui-p-4",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <aside className="ui-grid-flow-col ui-items-center">
        <LogoSvg />
        <p>Copyright © {new Date().getFullYear()} - All right reserved</p>
      </aside>
      <nav className="ui-grid-flow-col ui-gap-4 md:ui-place-self-center md:ui-justify-self-end">
        <SocialIcons />
      </nav>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证版权和社交布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证Logo存在
      const logo = canvas.getByRole("img", { name: "Company logo" });
      expect(logo).toBeInTheDocument();

      // 验证版权年份
      const year = new Date().getFullYear();
      const copyrightText = canvas.getByText(
        `Copyright © ${year} - All right reserved`,
      );
      expect(copyrightText).toBeInTheDocument();

      // 验证社交图标
      const socialGroup = canvas.getByRole("group", {
        name: "Social media links",
      });
      const socialLinks = within(socialGroup).getAllByRole("link");
      expect(socialLinks).toHaveLength(3);

      // 验证响应式布局类
      const nav = canvas.getByRole("navigation");
      expect(nav).toHaveClass("md:ui-place-self-center");
      expect(nav).toHaveClass("md:ui-justify-self-end");
    });
  },
};

// 链接和社交图标页脚
export const LinksAndSocial: Story = {
  args: {
    className: "ui-bg-base-300 ui-text-base-content ui-p-10",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <nav>
        <FooterTitle>Services</FooterTitle>
        <Link className="ui-link ui-link-hover">Branding</Link>
        <Link className="ui-link ui-link-hover">Design</Link>
        <Link className="ui-link ui-link-hover">Marketing</Link>
        <Link className="ui-link ui-link-hover">Advertisement</Link>
      </nav>
      <nav>
        <FooterTitle>Company</FooterTitle>
        <Link className="ui-link ui-link-hover">About us</Link>
        <Link className="ui-link ui-link-hover">Contact</Link>
        <Link className="ui-link ui-link-hover">Jobs</Link>
        <Link className="ui-link ui-link-hover">Press kit</Link>
      </nav>
      <nav>
        <FooterTitle>Social</FooterTitle>
        <SocialIcons />
      </nav>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证链接和社交布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证导航部分数量
      const navs = canvas.getAllByRole("navigation");
      expect(navs.length).toBe(3);

      // 新方式获取社交图标
      const socialGroup = canvas.getByRole("group", {
        name: "Social media links",
      });
      const socialLinks = within(socialGroup).getAllByRole("link");
      expect(socialLinks.length).toBe(3);
    });
  },
};

// 两行布局页脚
export const TwoRows: Story = {
  args: {
    className: "ui-bg-neutral ui-text-neutral-content ui-grid-rows-2 ui-p-10",
    center: false,
  },
  render: (args) => (
    <Footer {...args}>
      <nav>
        <FooterTitle>Services</FooterTitle>
        <Link className="ui-link ui-link-hover">Branding</Link>
        <Link className="ui-link ui-link-hover">Design</Link>
        <Link className="ui-link ui-link-hover">Marketing</Link>
        <Link className="ui-link ui-link-hover">Advertisement</Link>
      </nav>
      <nav>
        <FooterTitle>Company</FooterTitle>
        <Link className="ui-link ui-link-hover">About us</Link>
        <Link className="ui-link ui-link-hover">Contact</Link>
        <Link className="ui-link ui-link-hover">Jobs</Link>
        <Link className="ui-link ui-link-hover">Press kit</Link>
      </nav>
      <nav>
        <FooterTitle>Legal</FooterTitle>
        <Link className="ui-link ui-link-hover">Terms of use</Link>
        <Link className="ui-link ui-link-hover">Privacy policy</Link>
        <Link className="ui-link ui-link-hover">Cookie policy</Link>
      </nav>
      <nav>
        <FooterTitle>Social</FooterTitle>
        <Link className="ui-link ui-link-hover">Twitter</Link>
        <Link className="ui-link ui-link-hover">Instagram</Link>
        <Link className="ui-link ui-link-hover">Facebook</Link>
        <Link className="ui-link ui-link-hover">GitHub</Link>
      </nav>
      <nav>
        <FooterTitle>Explore</FooterTitle>
        <Link className="ui-link ui-link-hover">Features</Link>
        <Link className="ui-link ui-link-hover">Enterprise</Link>
        <Link className="ui-link ui-link-hover">Security</Link>
        <Link className="ui-link ui-link-hover">Pricing</Link>
      </nav>
      <nav>
        <FooterTitle>Apps</FooterTitle>
        <Link className="ui-link ui-link-hover">Mac</Link>
        <Link className="ui-link ui-link-hover">Windows</Link>
        <Link className="ui-link ui-link-hover">iPhone</Link>
        <Link className="ui-link ui-link-hover">Android</Link>
      </nav>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证两行布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证网格布局
      expect(footer).toHaveClass("ui-grid-rows-2");

      // 验证导航项数量
      const navs = canvas.getAllByRole("navigation");
      expect(navs.length).toBe(6);
    });
  },
};

// 居中布局带Logo和社交图标页脚
export const CenteredWithLogoAndSocial: Story = {
  args: {
    className:
      "ui-footer ui-footer-center ui-bg-primary ui-text-primary-content ui-p-10",
    center: true,
  },
  render: (args) => (
    <Footer {...args}>
      <aside>
        <LogoSvg />
        <p className="ui-font-bold">
          ACME Industries Ltd.
          <br />
          Providing reliable tech since 1992
        </p>
        <p>Copyright © {new Date().getFullYear()} - All right reserved</p>
      </aside>
      <nav>
        <SocialIcons />
      </nav>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证居中Logo布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证居中布局
      const computedStyle = window.getComputedStyle(footer);
      expect(computedStyle.textAlign).toBe("center");

      // 验证Logo和社交图标
      const logo = canvas.getByRole("img", { name: "Company logo" });
      const socialGroup = canvas.getByRole("group", {
        name: "Social media links",
      });
      expect(logo).toBeInTheDocument();
      expect(socialGroup).toBeInTheDocument();
    });
  },
};

// 居中布局带社交图标页脚
export const CenteredWithSocial: Story = {
  args: {
    className:
      "ui-footer ui-footer-center ui-bg-base-200 ui-text-base-content ui-rounded ui-p-10",
    center: true,
  },
  render: (args) => (
    <Footer {...args}>
      <nav
        className="ui-grid ui-grid-flow-col ui-gap-4"
        aria-label="Quick links"
      >
        <Link className="ui-link ui-link-hover">About us</Link>
        <Link className="ui-link ui-link-hover">Contact</Link>
        <Link className="ui-link ui-link-hover">Jobs</Link>
        <Link className="ui-link ui-link-hover">Press kit</Link>
      </nav>
      <nav>
        <SocialIcons />
      </nav>
      <aside>
        <p>
          Copyright © {new Date().getFullYear()} - All right reserved by ACME
          Industries Ltd
        </p>
      </aside>
    </Footer>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证居中社交布局", async () => {
      const canvas = within(canvasElement);
      const footer = canvas.getByRole("contentinfo");
      await expect(footer).toBeInTheDocument();

      // 验证导航链接布局
      const navLinks = canvas.getByRole("navigation", { name: "Quick links" });
      const computedStyle = window.getComputedStyle(navLinks);
      expect(computedStyle.display).toBe("grid");

      // 验证版权信息
      const copyright = canvas.getByText(/Copyright ©/);
      expect(copyright).toBeInTheDocument();

      // 新方式获取社交图标
      const socialGroup = canvas.getByRole("group", {
        name: "Social media links",
      });
      const socialLinks = within(socialGroup).getAllByRole("link");
      expect(socialLinks).toHaveLength(3);
    });
  },
};

// 双页脚布局测试
export const DoubleFooter: Story = {
  args: {
    className: "ui-bg-base-200 ui-text-base-content ui-p-10",
  },
  render: (args) => (
    <div>
      <Footer {...args}>
        <nav>
          <FooterTitle>Services</FooterTitle>
          <Link className="ui-link ui-link-hover">Branding</Link>
          <Link className="ui-link ui-link-hover">Design</Link>
          <Link className="ui-link ui-link-hover">Marketing</Link>
          <Link className="ui-link ui-link-hover">Advertisement</Link>
        </nav>
        <nav>
          <FooterTitle>Company</FooterTitle>
          <Link className="ui-link ui-link-hover">About us</Link>
          <Link className="ui-link ui-link-hover">Contact</Link>
          <Link className="ui-link ui-link-hover">Jobs</Link>
          <Link className="ui-link ui-link-hover">Press kit</Link>
        </nav>
        <nav>
          <FooterTitle>Legal</FooterTitle>
          <Link className="ui-link ui-link-hover">Terms of use</Link>
          <Link className="ui-link ui-link-hover">Privacy policy</Link>
          <Link className="ui-link ui-link-hover">Cookie policy</Link>
        </nav>
      </Footer>
      <Footer className="ui-bg-base-200 ui-text-base-content ui-border-base-300 ui-border-t ui-px-10 ui-py-4">
        <aside className="ui-grid-flow-col ui-items-center">
          <LogoSvg />
          <p>
            ACME Industries Ltd.
            <br />
            Providing reliable tech since 1992
          </p>
        </aside>
        <nav className="md:ui-place-self-center md:ui-justify-self-end">
          <SocialIcons />
        </nav>
      </Footer>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证双页脚布局", async () => {
      const canvas = within(canvasElement);
      const footers = canvas.getAllByRole("contentinfo");
      expect(footers.length).toBe(2);

      // 验证第二个页脚的边框
      const secondFooter = footers[1];
      const computedStyle = window.getComputedStyle(secondFooter);
      expect(computedStyle.borderTopWidth).toBe("1px");
    });
  },
};

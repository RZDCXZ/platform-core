import { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Theme from "./theme";
import type { ThemeProps } from "./theme";
import { Alert, Button } from "..";
import { userEvent, within, expect, waitFor } from "@storybook/test";

const meta: Meta<ThemeProps> = {
  title: "Components/Theme",
  component: Theme,
  parameters: {
    docs: {
      description: {
        component:
          "主题组件用于切换和管理应用的主题样式。支持多种主题切换方式，包括开关、复选框和图标切换等。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    dataTheme: {
      control: "select",
      options: [
        "light",
        "dark",
        "cupcake",
        "bumblebee",
        "emerald",
        "corporate",
        "synthwave",
        "retro",
        "cyberpunk",
        "valentine",
        "halloween",
        "garden",
        "forest",
        "aqua",
        "lofi",
        "pastel",
        "fantasy",
        "wireframe",
        "black",
        "luxury",
        "dracula",
        "cmyk",
        "autumn",
        "business",
        "acid",
        "lemonade",
        "night",
        "coffee",
        "winter",
      ],
      description: "主题名称，可选择多种预设主题",
      defaultValue: "light",
    },
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    onChange: {
      description: "主题变更时的回调函数",
    },
  },
};

export default meta;

type Story = StoryObj<ThemeProps>;

export const Default: Story = {
  args: {},
  render: (args) => {
    const [currentTheme, setCurrentTheme] = useState("light");

    const handleThemeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setCurrentTheme(event.target.checked ? "dark" : "light");
    };

    return (
      <Theme {...args} dataTheme={currentTheme}>
        <div className="ui-card ui-bg-base-100 ui-shadow-xl ui-p-4">
          <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
            <input
              type="checkbox"
              value="dark"
              className="ui-toggle ui-theme-controller"
              onChange={handleThemeChange}
              checked={currentTheme === "dark"}
            />
            <div className="ui-card ui-bg-base-100 ui-shadow-xl">
              <div className="ui-card-body">
                <h2 className="ui-card-title">当前主题: {currentTheme}</h2>
                <p className="ui-text-base-content">使用Toggle切换主题</p>
              </div>
            </div>
          </div>
        </div>
      </Theme>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始主题应为 light", async () => {
      const themeContainer = canvas.getByText("当前主题: light");
      await expect(themeContainer).toBeInTheDocument();
    });
    
    await step("点击 Toggle 切换到 dark 主题", async () => {
      const toggleSwitch = canvas.getByRole("checkbox");
      await userEvent.click(toggleSwitch);
      
      await waitFor(() => {
        const themeText = canvas.getByText("当前主题: dark");
        expect(themeText).toBeInTheDocument();
      });
      await expect(toggleSwitch).toBeChecked();
    });
    
    await step("再次点击 Toggle 切换回 light 主题", async () => {
      const toggleSwitch = canvas.getByRole("checkbox");
      await userEvent.click(toggleSwitch);
      
      await waitFor(() => {
        const themeText = canvas.getByText("当前主题: light");
        expect(themeText).toBeInTheDocument();
      });
      await expect(toggleSwitch).not.toBeChecked();
    });
  },
};

export const Checkbox: Story = {
  args: {},
  render: (args) => {
    const [currentTheme, setCurrentTheme] = useState("light");

    const handleThemeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setCurrentTheme(event.target.checked ? "dark" : "light");
    };

    return (
      <Theme {...args} dataTheme={currentTheme}>
        <div className="ui-card ui-bg-base-100 ui-shadow-xl ui-p-4">
          <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
            <input
              type="checkbox"
              value="dark"
              className="ui-checkbox ui-theme-controller"
              onChange={handleThemeChange}
              checked={currentTheme === "dark"}
            />
            <div className="ui-card ui-bg-base-100 ui-shadow-xl">
              <div className="ui-card-body">
                <h2 className="ui-card-title">当前主题: {currentTheme}</h2>
                <p className="ui-text-base-content">使用Checkbox切换主题</p>
              </div>
            </div>
          </div>
        </div>
      </Theme>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始主题应为 light", async () => {
      const themeContainer = canvas.getByText("当前主题: light");
      await expect(themeContainer).toBeInTheDocument();
    });
    
    await step("点击 Checkbox 切换到 dark 主题", async () => {
      const checkbox = canvas.getByRole("checkbox");
      await userEvent.click(checkbox);
      
      await waitFor(() => {
        const themeText = canvas.getByText("当前主题: dark");
        expect(themeText).toBeInTheDocument();
      });
      await expect(checkbox).toBeChecked();
    });
    
    await step("再次点击 Checkbox 切换回 light 主题", async () => {
      const checkbox = canvas.getByRole("checkbox");
      await userEvent.click(checkbox);
      
      await waitFor(() => {
        const themeText = canvas.getByText("当前主题: light");
        expect(themeText).toBeInTheDocument();
      });
      await expect(checkbox).not.toBeChecked();
    });
  },
};

export const SwapRotate: Story = {
  args: {},
  render: (args) => {
    const [currentTheme, setCurrentTheme] = useState("light");

    const handleThemeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setCurrentTheme(event.target.checked ? "dark" : "light");
    };

    return (
      <Theme {...args} dataTheme={currentTheme}>
        <div className="ui-card ui-bg-base-100 ui-shadow-xl ui-p-4">
          <div className="ui-flex ui-flex-col ui-items-center ui-gap-4">
            <label className="ui-swap ui-swap-rotate">
              <input
                type="checkbox"
                className="ui-theme-controller"
                value="dark"
                onChange={handleThemeChange}
                checked={currentTheme === "dark"}
              />
              <svg
                className="ui-swap-off ui-h-10 ui-w-10 ui-fill-current js-sun-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
              >
                <path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z" />
              </svg>
              <svg
                className="ui-swap-on ui-h-10 ui-w-10 ui-fill-current js-moon-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
              >
                <path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
              </svg>
            </label>
            <div className="ui-card ui-bg-base-100 ui-shadow-xl">
              <div className="ui-card-body">
                <h2 className="ui-card-title">当前主题: {currentTheme}</h2>
                <p className="ui-text-base-content">使用图标切换主题</p>
              </div>
            </div>
          </div>
        </div>
      </Theme>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("初始主题应为 light", async () => {
      const themeContainer = canvas.getByText("当前主题: light");
      await expect(themeContainer).toBeInTheDocument();
      
      const sunIcon = canvas.getByRole("checkbox").parentElement!.querySelector(".js-sun-icon");
      await expect(sunIcon).toBeVisible();
    });
    
    await step("点击图标切换到 dark 主题", async () => {
      const themeSwitch = canvas.getByRole("checkbox");
      await userEvent.click(themeSwitch);
      
      await waitFor(() => {
        const themeText = canvas.getByText("当前主题: dark");
        expect(themeText).toBeInTheDocument();
      
        const moonIcon = themeSwitch.parentElement!.querySelector(".js-moon-icon");
        expect(moonIcon).toBeVisible();
        expect(themeSwitch).toBeChecked();
      });
    });
    
    await step("再次点击图标切换回 light 主题", async () => {
      const themeSwitch = canvas.getByRole("checkbox");
      await userEvent.click(themeSwitch);
      
      await waitFor(() => {
        const themeText = canvas.getByText("当前主题: light");
        expect(themeText).toBeInTheDocument();
      
        const sunIcon = themeSwitch.parentElement!.querySelector(".js-sun-icon");
        expect(sunIcon).toBeVisible();
        expect(themeSwitch).not.toBeChecked();
      });
    });
  },
};

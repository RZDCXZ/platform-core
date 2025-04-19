import { StoryObj } from "@storybook/react";
import Avatar, { AvatarProps } from "./avatar";
import AvatarGroup from "./avatar-group";
import { expect, within } from "@storybook/test";

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  subcomponents: { AvatarGroup },
  parameters: {
    docs: {
      description: {
        component: "Avatar 组件用于显示用户头像或占位符。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg"],
      description: "头像尺寸",
      defaultValue: "md",
      table: {
        type: { summary: "xs | sm | md | lg" },
      },
    },
    src: {
      control: "text",
      description: "头像图片地址",
      type: "string",
    },
    letters: {
      control: "text",
      description: "当没有图片时显示的文字",
      type: "string",
    },
    shape: {
      control: "select",
      options: ["circle", "square"],
      description: "头像形状",
      table: {
        type: { summary: "circle | square" },
      },
    },
    color: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "neutral",
      ],
      description: "占位符背景颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | neutral",
        },
      },
    },
    border: {
      control: "boolean",
      description: "是否显示边框",
      type: "boolean",
    },
    borderColor: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "accent",
        "info",
        "success",
        "warning",
        "error",
        "neutral",
      ],
      description: "边框颜色",
      table: {
        type: {
          summary:
            "primary | secondary | accent | info | success | warning | error | neutral",
        },
      },
    },
    online: {
      control: "boolean",
      description: "是否显示在线状态",
      type: "boolean",
    },
    offline: {
      control: "boolean",
      description: "是否显示离线状态",
      type: "boolean",
    },
    className: {
      control: "text",
      description: "自定义外层容器类名",
      type: "string",
    },
    innerClassName: {
      control: "text",
      description: "自定义内层容器类名",
      type: "string",
    },
    alt: {
      control: "text",
      description: "图片的 alt 属性",
      type: "string",
    },
    children: {
      description: "子组件",
      table: {
        type: { summary: "ReactNode" },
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

type Story = StoryObj<AvatarProps>;

const images = [
  "https://nexus.daisyui.com/assets/1-CX64HGaA.png",
  "https://nexus.daisyui.com/assets/2-BQQx4q6E.png",
  "https://nexus.daisyui.com/assets/3-BkOce4pB.png",
  "https://nexus.daisyui.com/assets/4-Bn5XBzts.png",
  "https://nexus.daisyui.com/assets/5-BQEl6UK6.png",
  "https://nexus.daisyui.com/assets/6-BoOu_IjT.png",
  "https://nexus.daisyui.com/assets/7-BQIu5-6c.png",
];

export const Default: Story = {
  args: {
    innerClassName: "ui-bg-base-content/10",
    size: "md",
    src: images[0],
    shape: "square",
  },
  render: (args) => <Avatar {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证默认头像显示", async () => {
      const avatar = within(canvasElement).getByRole("img");
      await expect(avatar).toBeInTheDocument();
      await expect(avatar).toHaveAttribute("src", images[0]);
    });
  },
};

export const Rounded: Story = {
  args: {
    innerClassName: "ui-bg-base-content/10",
    size: "md",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-3">
      <Avatar {...args} src={images[0]} shape="square" />
      <Avatar {...args} src={images[1]} shape="circle" />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证圆形和方形头像显示", async () => {
      const roundeds = ["btn", "full"];
      for (const rounded of roundeds) {
        const item = canvasElement.querySelector(`.ui-rounded-${rounded}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const Sizes: Story = {
  args: {
    innerClassName: "ui-bg-base-content/10",
    shape: "square",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-3">
      <Avatar {...args} size="lg" src={images[3]} />
      <Avatar {...args} size="md" src={images[2]} />
      <Avatar {...args} size="sm" src={images[1]} />
      <Avatar {...args} size="xs" src={images[0]} />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同尺寸的头像显示", async () => {
      const sizes = ["32", "24", "14", "10"];
      for (const size of sizes) {
        const item = canvasElement.querySelector(`.ui-w-${size},.ui-h-${size}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const Mask: Story = {
  args: {
    size: "md",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-3">
      <Avatar
        {...args}
        src={images[0]}
        innerClassName="ui-bg-base-content/10 ui-mask ui-mask-squircle"
      />
      <Avatar
        {...args}
        src={images[1]}
        innerClassName="ui-bg-base-content/10 ui-mask ui-mask-hexagon-2"
      />
      <Avatar
        {...args}
        src={images[2]}
        innerClassName="ui-bg-base-content/10 ui-mask ui-mask-pentagon"
      />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证不同遮罩形状的头像显示", async () => {
      const masks = ["squircle", "hexagon-2", "pentagon"];
      for (const mask of masks) {
        const item = canvasElement.querySelector(`.ui-mask-${mask}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const Group: Story = {
  args: {},
  render: (args) => (
    <AvatarGroup>
      {images.slice(0, 4).map((src, index) => (
        <Avatar
          {...args}
          key={index}
          size="sm"
          src={src}
          shape="circle"
          innerClassName="ui-bg-base-content/10"
        />
      ))}
    </AvatarGroup>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证头像组显示", async () => {
      const avatars = within(canvasElement).getAllByRole("img");
      await expect(avatars.length).toBe(4);
      avatars.forEach(async (avatar, index) => {
        await expect(avatar).toHaveAttribute("src", images[index]);
      });
    });
  },
};

export const Counter: Story = {
  args: {},
  render: (args) => {
    const avatars = images
      .slice(0, 3)
      .map((src, index) => (
        <Avatar
          {...args}
          key={index}
          size="sm"
          src={src}
          shape="circle"
          className="ui-bg-base-content/10"
        />
      ));

    const counter = (
      <Avatar {...args} key="counter" size="sm" shape="circle" letters="+99" />
    );

    return <AvatarGroup>{[...avatars, counter]}</AvatarGroup>;
  },
  play: async ({ canvasElement, step }) => {
    await step("验证头像组和计数器显示", async () => {
      const avatars = within(canvasElement).getAllByRole("img");
      await expect(avatars.length).toBe(3);
      avatars.forEach(async (avatar, index) => {
        await expect(avatar).toHaveAttribute("src", images[index]);
      });
      const counter = within(canvasElement).getByText("+99");
      await expect(counter).toBeInTheDocument();
    });
  },
};

export const Ring: Story = {
  args: {
    size: "sm",
    shape: "circle",
    border: true,
    innerClassName: "ui-bg-base-content/10",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-5">
      {[
        "primary",
        "secondary",
        "success",
        "warning",
        "info",
        "error",
        "neutral",
      ].map((color, index) => (
        <Avatar
          key={color}
          {...args}
          src={images[index]}
          borderColor={color as AvatarProps["borderColor"]}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证带边框的头像显示", async () => {
      const avatars = within(canvasElement).getAllByRole("img");
      await expect(avatars.length).toBe(7);
      const rings = [
        "error",
        "info",
        "neutral",
        "primary",
        "secondary",
        "success",
        "warning",
      ];
      for (const ring of rings) {
        const item = canvasElement.querySelector(`.ui-ring-${ring}`);
        await expect(item).toBeInTheDocument();
      }
    });
  },
};

export const Presence: Story = {
  args: {
    size: "sm",
    shape: "circle",
    innerClassName: "ui-bg-base-content/10",
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-5">
      <Avatar {...args} src={images[0]} online />
      <Avatar {...args} src={images[1]} offline />
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证在线和离线状态的头像显示", async () => {
      const online = canvasElement.querySelector(".ui-online");
      const offline = canvasElement.querySelector(".ui-offline");
      await expect(online).toBeInTheDocument();
      await expect(offline).toBeInTheDocument();
    });
  },
};

export const Placeholder: Story = {
  args: {
    size: "sm",
    shape: "circle",
    border: true,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-wrap ui-items-center ui-gap-5">
      {["D", "A", "i", "S", "Y", "U", "I"].map((letter, index) => {
        const colors = [
          "primary",
          "secondary",
          "success",
          "info",
          "warning",
          "error",
          "neutral",
        ];
        return (
          <Avatar
            key={letter}
            {...args}
            color={colors[index] as AvatarProps["color"]}
            letters={letter}
            borderColor={colors[index] as AvatarProps["borderColor"]}
          />
        );
      })}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("验证占位符头像显示", async () => {
      const letters = ["D", "A", "i", "S", "Y", "U", "I"];
      letters.forEach(async (letter) => {
        const avatar = within(canvasElement).getByText(letter);
        await expect(avatar).toBeInTheDocument();
      });
    });
  },
};

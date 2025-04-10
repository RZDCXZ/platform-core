import type { Meta, StoryObj } from "@storybook/react";
import AvatarGroup from "./avatar-group";
import Avatar from "./avatar";
import { expect, within } from "@storybook/test";

const meta = {
  title: "Components/AvatarGroup",
  component: AvatarGroup,
  parameters: {
    docs: {
      description: {
        component: "头像组组件，用于展示多个头像的集合。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名",
      type: "string",
    },
    children: {
      description: "Avatar 子组件集合",
      table: {
        type: { summary: "ReactElement<AvatarProps>[]" },
      },
      control: false,
    },
  },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof AvatarGroup>;

const images = [
  "https://nexus.daisyui.com/assets/1-CX64HGaA.png",
  "https://nexus.daisyui.com/assets/2-BQQx4q6E.png",
  "https://nexus.daisyui.com/assets/3-BkOce4pB.png",
  "https://nexus.daisyui.com/assets/4-Bn5XBzts.png",
];

export const Default: Story = {
  args: {},
  render: (args) => (
    <AvatarGroup {...args}>
      {images.map((src, index) => (
        <Avatar
          key={index}
          size="sm"
          src={src}
          shape="circle"
          innerClassName="ui-bg-base-content/10"
        />
      ))}
    </AvatarGroup>
  ),
  play: async ({ canvasElement,step }) => {

    await step("验证验证头像数量", async () => {
      const canvas = within(canvasElement);
      const avatars = canvas.getAllByRole("img");
      await expect(avatars.length).toBe(images.length);
    });



  },
};

import type { StoryObj } from "@storybook/react";
import { userEvent, within, expect, waitFor } from "@storybook/test";
import {
  ChatBubble,
  ChatBubbleAvatar,
  ChatBubbleFooter,
  ChatBubbleHeader,
  ChatBubbleMessage,
  ChatBubbleTime,
} from "./index";

const meta = {
  title: "Components/ChatBubble",
  component: ChatBubble,
  subcomponents: {
    ChatBubbleAvatar,
    ChatBubbleHeader,
    ChatBubbleFooter,
    ChatBubbleMessage,
    ChatBubbleTime,
  },
  parameters: {
    docs: {
      description: {
        component:
          "聊天气泡用于显示一行对话及其所有数据，包括作者图像、作者名称、时间等。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    end: {
      control: "boolean",
      description: "对齐到右侧",
      type: "boolean",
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
type Story = StoryObj<typeof ChatBubble>;

const avatarImage =
  "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp";

export const Default: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-full">
      <ChatBubble {...args}>
        <ChatBubbleMessage>
          It's over Anakin,
          <br />I have the high ground.
        </ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args} end>
        <ChatBubbleMessage>You underestimate my power!</ChatBubbleMessage>
      </ChatBubble>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查消息气泡存在且位置正确", async () => {
      const canvas = within(canvasElement);
      const chatBubbles = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat"));

      // 检查是否有两个聊天气泡组件
      expect(chatBubbles.length).toBe(2);

      // 检查第一个气泡应该是左对齐
      const firstBubble = chatBubbles[0];
      expect(firstBubble.classList.contains("ui-chat-start")).toBe(true);

      // 检查第二个气泡应该是右对齐
      const secondBubble = chatBubbles[1];
      expect(secondBubble.classList.contains("ui-chat-end")).toBe(true);

      // 检查消息内容存在
      const messages = canvas.getAllByText(
        /It's over Anakin|You underestimate my power/,
        {
          exact: false,
        },
      );
      expect(messages.length).toBe(2);
    });
  },
};

export const WithAvatar: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-full">
      {[
        "It was said that you would, destroy the Sith, not join them.",
        "It was you who would bring balance to the Force",
        "Not leave it in Darkness",
      ].map((message, index) => (
        <ChatBubble {...args} key={index}>
          <ChatBubbleAvatar
            key={`avatar-${index}`}
            src={avatarImage}
            alt="Chat avatar"
          />
          <ChatBubbleMessage key={`message-${index}`}>
            {message}
          </ChatBubbleMessage>
        </ChatBubble>
      ))}
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查带头像的气泡布局", async () => {
      const canvas = within(canvasElement);

      // 检查头像容器元素存在
      const avatarContainers = canvas.getAllByLabelText("Avatar photo");
      expect(avatarContainers.length).toBe(3);

      // 检查头像容器的样式类
      for (const avatarContainer of avatarContainers) {
        expect(avatarContainer.classList.contains("ui-chat-image")).toBe(true);
      }

      // 检查实际的图片元素
      const avatarImages = canvas.getAllByAltText("Chat avatar");
      expect(avatarImages.length).toBe(3);

      // 检查消息数量
      const messages = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat-bubble"));
      expect(messages.length).toBe(3);

      // 检查所有消息内容都存在
      expect(
        canvas.getByText(
          "It was said that you would, destroy the Sith, not join them.",
        ),
      ).toBeInTheDocument();
      expect(
        canvas.getByText("It was you who would bring balance to the Force"),
      ).toBeInTheDocument();
      expect(canvas.getByText("Not leave it in Darkness")).toBeInTheDocument();
    });
  },
};

export const WithHeaderAndFooter: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-full">
      <ChatBubble {...args}>
        <ChatBubbleAvatar src={avatarImage} alt="Chat avatar" />
        <ChatBubbleHeader>
          Obi-Wan Kenobi
          <ChatBubbleTime> 12:45</ChatBubbleTime>
        </ChatBubbleHeader>
        <ChatBubbleMessage>You were the Chosen One!</ChatBubbleMessage>
        <ChatBubbleFooter>Delivered</ChatBubbleFooter>
      </ChatBubble>
      <ChatBubble {...args} end>
        <ChatBubbleAvatar src={avatarImage} alt="Chat avatar" />
        <ChatBubbleHeader>
          Anakin
          <ChatBubbleTime> 12:46</ChatBubbleTime>
        </ChatBubbleHeader>
        <ChatBubbleMessage>I hate you!</ChatBubbleMessage>
        <ChatBubbleFooter>Seen at 12:46</ChatBubbleFooter>
      </ChatBubble>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查头部和底部组件的渲染", async () => {
      const canvas = within(canvasElement);

      // 检查头部组件
      const headers = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat-header"));
      expect(headers.length).toBe(2);

      // 检查底部组件
      const footers = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat-footer"));
      expect(footers.length).toBe(2);

      // 检查header中的时间组件
      const headerTimes = headers.map((header) =>
        within(header).getByText(/12:4[56]/, { exact: false }),
      );
      expect(headerTimes.length).toBe(2);

      // 检查发送者名称
      expect(
        canvas.getByText("Obi-Wan Kenobi", { exact: false }),
      ).toBeInTheDocument();
      expect(canvas.getByText("Anakin", { exact: false })).toBeInTheDocument();

      // 检查底部状态文本
      expect(canvas.getByText("Delivered")).toBeInTheDocument();
      expect(canvas.getByText("Seen at 12:46")).toBeInTheDocument();
    });
  },
};

export const OnlyHeaderAndFooter: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-full">
      <ChatBubble {...args}>
        <ChatBubbleHeader>
          Obi-Wan Kenobi
          <ChatBubbleTime> 2 hours ago</ChatBubbleTime>
        </ChatBubbleHeader>
        <ChatBubbleMessage>You were my brother, Anakin.</ChatBubbleMessage>
        <ChatBubbleFooter>Seen</ChatBubbleFooter>
      </ChatBubble>
      <ChatBubble {...args}>
        <ChatBubbleHeader>
          Obi-Wan Kenobi
          <ChatBubbleTime> 2 hour ago</ChatBubbleTime>
        </ChatBubbleHeader>
        <ChatBubbleMessage>I loved you.</ChatBubbleMessage>
        <ChatBubbleFooter>Delivered</ChatBubbleFooter>
      </ChatBubble>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查无头像的气泡结构", async () => {
      const canvas = within(canvasElement);

      // 检查没有头像元素
      const avatars = canvas.queryAllByRole("img");
      expect(avatars.length).toBe(0);

      // 检查时间显示正确
      expect(
        canvas.getByText("2 hours ago", { exact: false }),
      ).toBeInTheDocument();
      expect(
        canvas.getByText("2 hour ago", { exact: false }),
      ).toBeInTheDocument();

      // 检查消息内容
      expect(
        canvas.getByText("You were my brother, Anakin."),
      ).toBeInTheDocument();
      expect(canvas.getByText("I loved you.")).toBeInTheDocument();

      // 检查状态文本
      expect(canvas.getByText("Seen")).toBeInTheDocument();
      expect(canvas.getByText("Delivered")).toBeInTheDocument();
    });
  },
};

export const Colors: Story = {
  args: {},
  render: (args) => (
    <div className="ui-w-full">
      <ChatBubble {...args}>
        <ChatBubbleMessage color="primary">
          What kind of nonsense is this
        </ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args}>
        <ChatBubbleMessage color="secondary">
          Put me on the Council and not make me a Master!??
        </ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args}>
        <ChatBubbleMessage color="accent">
          That's never been done in the history of the Jedi. It's insulting!
        </ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args} end>
        <ChatBubbleMessage color="info">Calm down, Anakin.</ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args} end>
        <ChatBubbleMessage color="success">
          You have been given a great honor.
        </ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args} end>
        <ChatBubbleMessage color="warning">
          To be on the Council at your age.
        </ChatBubbleMessage>
      </ChatBubble>
      <ChatBubble {...args} end>
        <ChatBubbleMessage color="error">
          It's never happened before.
        </ChatBubbleMessage>
      </ChatBubble>
    </div>
  ),
  play: async ({ canvasElement, step }) => {
    await step("检查不同颜色的消息样式", async () => {
      const canvas = within(canvasElement);

      // 获取所有消息气泡
      const messageBubbles = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat-bubble"));

      // 检查颜色类是否正确应用
      const colorClassMap = {
        primary: "ui-chat-bubble-primary",
        secondary: "ui-chat-bubble-secondary",
        accent: "ui-chat-bubble-accent",
        info: "ui-chat-bubble-info",
        success: "ui-chat-bubble-success",
        warning: "ui-chat-bubble-warning",
        error: "ui-chat-bubble-error",
      };

      // 验证每种颜色类别的数量
      for (const colorClass of Object.values(colorClassMap)) {
        const colorBubbles = messageBubbles.filter((bubble) =>
          bubble.classList.contains(colorClass),
        );
        expect(colorBubbles.length).toBe(1);
      }

      // 检查左对齐和右对齐消息的分布
      const startBubbles = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat-start"));
      expect(startBubbles.length).toBe(3);

      const endBubbles = canvas
        .getAllByRole("generic", { name: "" })
        .filter((element) => element.classList.contains("ui-chat-end"));
      expect(endBubbles.length).toBe(4);
    });
  },
};

import type { StoryObj } from "@storybook/react";
import { expect } from "@storybook/test";
import { Card, CardBody, CardTitle, CardActions, CardImage } from "./index";
import { Button } from "../button";
import { Badge } from "../badge";

const meta = {
  title: "Components/Card",
  component: Card,
  subcomponents: {
    CardBody,
    CardTitle,
    CardActions,
    CardImage,
  },
  parameters: {
    docs: {
      description: {
        component: "卡片组件，用于以易读的方式分组和显示内容。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    bordered: {
      control: "boolean",
      description: "是否显示边框",
      defaultValue: true,
      type: "boolean",
    },
    imageFull: {
      control: "boolean",
      description: "图片是否作为背景填充",
      type: "boolean",
    },
    normal: {
      control: "select",
      options: [true, "xs", "sm", "md", "lg"],
      description: "默认内边距",
      table: {
        type: { summary: "true | xs | sm | md | lg" },
      },
    },
    compact: {
      control: "select",
      options: [true, "xs", "sm", "md", "lg"],
      description: "紧凑内边距",
      table: {
        type: { summary: "true | xs | sm | md | lg" },
      },
    },
    side: {
      control: "select",
      options: [true, "xs", "sm", "md", "lg"],
      description: "图片显示在侧面",
      table: {
        type: { summary: "true | xs | sm | md | lg" },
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
type Story = StoryObj<typeof Card>;

const defaultImage =
  "https://img.daisyui.com/images/stock/photo-1606107557195-0e29a4b5b4aa.webp";
const movieImage =
  "https://img.daisyui.com/images/stock/photo-1635805737707-575885ab0820.webp";
const albumImage =
  "https://img.daisyui.com/images/stock/photo-1494232410401-ad00d5433cfa.webp";

export const Default: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
  },
  render: (args) => (
    <Card {...args}>
      <CardImage src={defaultImage} alt="Shoes" />
      <CardBody>
        <CardTitle>Shoes!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Buy Now</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示卡片", async () => {
      const card = canvasElement.querySelector(".ui-card");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const Compact: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
    compact: true,
  },
  render: (args) => (
    <Card {...args}>
      <CardImage src={defaultImage} alt="Shoes" />
      <CardBody>
        <CardTitle>Shoes!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Buy Now</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示紧凑卡片", async () => {
      const card = canvasElement.querySelector(".ui-card-compact");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const WithBadge: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
  },
  render: (args) => (
    <Card {...args}>
      <CardImage src={defaultImage} alt="Shoes" />
      <CardBody>
        <CardTitle>
          Shoes!
          <Badge color="secondary">NEW</Badge>
        </CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions className="ui-justify-end">
          <Badge variant="outline">Fashion</Badge>
          <Badge variant="outline">Products</Badge>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示带徽章的卡片", async () => {
      const card = canvasElement.querySelector(".ui-badge");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const BottomImage: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
  },
  render: (args) => (
    <Card {...args}>
      <CardBody>
        <CardTitle>Shoes!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
      </CardBody>
      <CardImage src={defaultImage} alt="Shoes" />
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示底部图片的卡片", async () => {
      const card = canvasElement.querySelector("figure");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const CenteredContent: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
  },
  render: (args) => (
    <Card {...args}>
      <div className="ui-px-10 ui-pt-10">
        <CardImage className="ui-rounded-xl" src={defaultImage} alt="Shoes" />
      </div>
      <CardBody className="ui-items-center ui-text-center">
        <CardTitle>Shoes!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions>
          <Button color="primary">Buy Now</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示居中内容的卡片", async () => {
      const card = canvasElement.querySelector(
        ".ui-items-center, .ui-text-center",
      );
      await expect(card).toBeInTheDocument();
    });
  },
};

export const ImageOverlay: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
    imageFull: true,
  },
  render: (args) => (
    <Card {...args}>
      <CardImage src={defaultImage} alt="Shoes" />
      <CardBody>
        <CardTitle>Shoes!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Buy Now</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示图片覆盖的卡片", async () => {
      const card = canvasElement.querySelector(".ui-image-full");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const NoImage: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
  },
  render: (args) => (
    <Card {...args}>
      <CardBody>
        <CardTitle>Card title!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Buy Now</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示无图片的卡片", async () => {
      const card = canvasElement.querySelector(".ui-card");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const CustomColor: Story = {
  args: {
    className: "ui-w-96 ui-bg-primary ui-text-primary-content",
  },
  render: (args) => (
    <Card {...args}>
      <CardBody>
        <CardTitle>Card title!</CardTitle>
        <p>If a dog chews shoes whose shoes does he choose?</p>
        <CardActions className="ui-justify-end">
          <Button>Buy Now</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示自定义颜色的卡片", async () => {
      const card = canvasElement.querySelector(
        ".ui-bg-primary, .ui-text-primary-content",
      );
      await expect(card).toBeInTheDocument();
    });
  },
};

export const CenteredNeutral: Story = {
  args: {
    className: "ui-w-96 ui-bg-neutral ui-text-neutral-content",
  },
  render: (args) => (
    <Card {...args}>
      <CardBody className="ui-items-center ui-text-center">
        <CardTitle>Cookies!</CardTitle>
        <p>We are using cookies for no reason.</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Accept</Button>
          <Button color="ghost">Deny</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示居中中性色内容的卡片", async () => {
      const card = canvasElement.querySelector(
        ".ui-items-center, .ui-text-center, .ui-bg-neutral, .ui-text-neutral-content",
      );
      await expect(card).toBeInTheDocument();
    });
  },
};

export const ActionOnTop: Story = {
  args: {
    className: "ui-w-96 ui-bg-base-100 ui-shadow-xl",
  },
  render: (args) => (
    <Card {...args}>
      <CardBody>
        <CardActions className="ui-justify-end">
          <Button shape="square" size="sm">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="ui-h-6 ui-w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </Button>
        </CardActions>
        <p>We are using cookies for no reason.</p>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示顶部操作的卡片内容", async () => {
      const card = canvasElement.querySelector(".ui-card-actions");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const Glass: Story = {
  args: {
    className: "ui-w-96 ui-glass",
  },
  parameters: {
    backgrounds: {
      default: "custom",
      values: [
        {
          name: "custom",
          value:
            "url(https://img.daisyui.com/images/stock/photo-1481026469463-66327c86e544.webp) center/cover no-repeat",
        },
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="ui-min-h-[400px] ui-flex ui-items-center ui-justify-center">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Card {...args}>
      <CardImage src={defaultImage} alt="car!" />
      <CardBody>
        <CardTitle>Life hack</CardTitle>
        <p>How to park your car at your garage?</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Learn now!</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示玻璃效果的卡片", async () => {
      const card = canvasElement.querySelector(".ui-glass");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const ImageOnSide: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl",
    side: true,
  },
  decorators: [
    (Story) => (
      <div className="ui-flex ui-min-h-[6rem] ui-min-w-[18rem] ui-max-w-4xl ui-items-center ui-justify-center ui-p-4">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Card {...args}>
      <CardImage src={movieImage} alt="Movie" />
      <CardBody>
        <CardTitle>New movie is released!</CardTitle>
        <p>Click the button to watch on Jetflix app.</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Watch</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
  play: async ({ canvasElement, step }) => {
    await step("应显示侧面图片的卡片", async () => {
      const card = canvasElement.querySelector(".ui-card-side");
      await expect(card).toBeInTheDocument();
    });
  },
};

export const Responsive: Story = {
  args: {
    className: "ui-bg-base-100 ui-shadow-xl",
  },
  parameters: {
    docs: {
      description: {
        story: "在小屏幕上垂直显示，在大屏幕上水平显示。",
      },
    },
  },
  decorators: [
    (Story) => (
      <div className="ui-flex ui-min-h-[6rem] ui-min-w-[18rem] ui-max-w-4xl ui-flex-wrap ui-items-center ui-justify-center ui-gap-2 ui-overflow-x-hidden ui-bg-cover ui-bg-top ui-p-4">
        <Story />
      </div>
    ),
  ],
  render: (args) => (
    <Card {...args} side="lg">
      <CardImage src={albumImage} alt="Album" />
      <CardBody>
        <CardTitle>New album is released!</CardTitle>
        <p>Click the button to listen on Spotiwhy app.</p>
        <CardActions className="ui-justify-end">
          <Button color="primary">Listen</Button>
        </CardActions>
      </CardBody>
    </Card>
  ),
};

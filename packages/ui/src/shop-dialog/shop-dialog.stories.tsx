import type { Meta, StoryObj } from "@storybook/react";
import { useArgs } from "@storybook/preview-api";
import { DesktopShopDialog, MobileShopDialog } from "./shop-dialog";

const MOCK_DATA = {
  qrImgList: [
    "/assets/qr-image/tmall-qr.svg",
    "/assets/qr-image/tiktok-qr.svg",
    "/assets/qr-image/haivivi-qr.svg",
  ],
  labelImgList: [
    "/assets/shop-labels/tmall.png",
    "/assets/shop-labels/tiktok.png",
    "/assets/shop-labels/haivivi.png",
  ],
  linkList: [
    "https://store.tmall.com",
    "copy-token-123456",
    "https://store.haivivi.com",
  ],
};

type ShopDialogTypes = typeof DesktopShopDialog | typeof MobileShopDialog;

const meta: Meta<ShopDialogTypes> = {
  title: "WWW/ShopDialog",
  parameters: {
    layout: "fullscreen",
    padding: 0,
    backgrounds: {
      default: "light",
      values: [
        { name: "light", value: "#ffffff" },
        { name: "dark", value: "#333333" },
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="ui-min-h-screen ui-bg-gray-100 ui-p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<ShopDialogTypes>;

export default meta;

type DesktopStory = StoryObj<typeof DesktopShopDialog>;
type MobileStory = StoryObj<typeof MobileShopDialog>;

export const Desktop: DesktopStory = {
  args: {
    qrImgList: MOCK_DATA.qrImgList,
    isShow: true,
    // eslint-disable-next-line no-console -- mock function
    onClose: () => {
      console.log("Dialog closed");
    },
  },
  parameters: {
    viewport: {
      defaultViewport: "desktop",
    },
  },
  argTypes: {
    isShow: {
      control: "boolean",
      description: "Controls dialog visibility",
    },
    onClose: {
      action: "closed",
      description: "Callback when dialog is closed",
    },
    qrImgList: {
      description: "List of QR code images for desktop view",
    },
  },
  render: function Render(args) {
    const [{ isShow }, updateArgs] = useArgs();

    const handleClose = (): void => {
      updateArgs({ isShow: false });
    };

    return (
      <DesktopShopDialog
        {...args}
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- from useArgs hook
        isShow={isShow}
        onClose={handleClose}
      />
    );
  },
};

export const Mobile: MobileStory = {
  args: {
    labelImgList: MOCK_DATA.labelImgList,
    linkList: MOCK_DATA.linkList,
    isShow: true,
    // eslint-disable-next-line no-console -- mock function
    onClose: () => {
      console.log("Dialog closed");
    },
  },
  parameters: {
    viewport: {
      defaultViewport: "mobile1", // This will set it to small mobile viewport
    },
  },
  argTypes: {
    isShow: {
      control: "boolean",
      description: "Controls dialog visibility",
    },
    onClose: {
      action: "closed",
      description: "Callback when dialog is closed",
    },
    labelImgList: {
      description: "List of shop label images for mobile view",
    },
    linkList: {
      description: "List of links corresponding to each shop option",
    },
  },
  render: function Render(args) {
    const [{ isShow }, updateArgs] = useArgs();

    const handleClose = (): void => {
      updateArgs({ isShow: false });
    };

    return (
      <MobileShopDialog
        {...args}
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- from useArgs hook
        isShow={isShow}
        onClose={handleClose}
      />
    );
  },
};

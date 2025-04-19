import { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within, waitFor } from "@storybook/test";
import FilePreview, { FilePreviewProps } from "./file-preview";
import { FileTypes } from "./types";

const meta: Meta<FilePreviewProps> = {
  title: "Components/FilePreview",
  component: FilePreview,
  parameters: {
    docs: {
      description: {
        component:
          "FilePreview 组件用于预览不同类型的文件，支持图片、视频、PDF和音频等文件格式。",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    file: {
      control: "text",
      description: "文件路径或Blob对象",
      table: {
        type: { summary: "string | Blob" },
      },
    },
    fileType: {
      control: "select",
      options: Object.values(FileTypes),
      description: "文件类型",
      table: {
        type: { summary: "FileTypes" },
      },
    },
    thumbnailClassName: {
      control: "text",
      description: "缩略图自定义样式类",
      table: {
        type: { summary: "string" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<FilePreviewProps>;

export const Default: Story = {
  args: {
    file: "https://picsum.photos/200/300",
    fileType: FileTypes.IMAGE,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证基础渲染", async () => {
      const canvas = within(canvasElement);
      const thumbnail = canvas.getByRole("img");
      await expect(thumbnail).toBeInTheDocument();
    });

    await step("验证点击打开预览模态框", async () => {
      const canvas = within(canvasElement);
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      expect(thumbnailContainer).toBeInTheDocument();

      // 点击缩略图打开模态框
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证模态框已打开
      await waitFor(() => {
        const modal = document.querySelector("dialog[open]");
        expect(modal).toBeInTheDocument();
      });

      // 验证预览内容已加载
      await waitFor(() => {
        const previewImage = document.querySelector("img[alt='file preview']");
        expect(previewImage).toBeInTheDocument();
      });

      // 关闭模态框
      const closeButton = document.querySelector(
        "button[aria-label='Close modal']",
      );
      if (closeButton) {
        await userEvent.click(closeButton);
      }

      // 验证模态框已关闭
      await waitFor(() => {
        const modal = document.querySelector("dialog[open]");
        expect(modal).not.toBeInTheDocument();
      });
    });
  },
};

export const ImagePreview: Story = {
  args: {
    file: "https://picsum.photos/800/600",
    fileType: FileTypes.IMAGE,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证图片渲染", async () => {
      const canvas = within(canvasElement);
      const thumbnail = canvas.getByRole("img");
      await expect(thumbnail).toBeInTheDocument();

      // 点击缩略图打开模态框
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证图片预览已加载
      await waitFor(() => {
        const previewImage = document.querySelector("img[alt='file preview']");
        expect(previewImage).toBeInTheDocument();
        expect(previewImage).toHaveAttribute(
          "src",
          "https://picsum.photos/800/600",
        );
      });
    });
  },
};

export const VideoPreview: Story = {
  args: {
    file: "https://www.w3schools.com/html/mov_bbb.mp4",
    fileType: FileTypes.VIDEO,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证视频渲染", async () => {
      // 点击缩略图打开模态框
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证视频预览已加载
      await waitFor(() => {
        const videoElement = document.querySelector("video");
        expect(videoElement).toBeInTheDocument();

        const sourceElement = document.querySelector("video source");
        expect(sourceElement).toBeInTheDocument();
        expect(sourceElement).toHaveAttribute(
          "src",
          "https://www.w3schools.com/html/mov_bbb.mp4",
        );
      });
    });
  },
};

export const PDFPreview: Story = {
  args: {
    file: "https://api.printnode.com/static/test/pdf/multipage.pdf",
    fileType: FileTypes.PDF,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证PDF渲染", async () => {
      // 点击缩略图打开模态框
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证PDF预览按钮已加载
      await waitFor(() => {
        const pdfButton = document.querySelector("button");
        expect(pdfButton).toBeInTheDocument();
        expect(pdfButton?.textContent).toContain("点击预览 PDF");
      });

      // 注：这里不实际测试PDF打开功能，因为它会打开新窗口
    });
  },
};

export const AudioPreview: Story = {
  args: {
    file: "https://www.learningcontainer.com/wp-content/uploads/2020/02/Kalimba.mp3",
    fileType: FileTypes.AUDIO,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证音频渲染", async () => {
      // 点击缩略图打开模态框
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证音频播放器已加载
      await waitFor(() => {
        const audioPlayer = document.querySelector(".rhap_container");
        expect(audioPlayer).toBeInTheDocument();

        const audioElement = document.querySelector("audio");
        expect(audioElement).toBeInTheDocument();
        expect(audioElement).toHaveAttribute(
          "src",
          "https://www.learningcontainer.com/wp-content/uploads/2020/02/Kalimba.mp3",
        );
      });
    });
  },
};

export const CustomThumbnailStyle: Story = {
  args: {
    file: "https://picsum.photos/300/300",
    fileType: FileTypes.IMAGE,
    thumbnailClassName:
      "ui-w-16 ui-h-16 ui-rounded-full ui-overflow-hidden ui-border ui-border-gray-300",
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证自定义缩略图样式", async () => {
      // 查找FileThumbnail组件
      const thumbnail = canvasElement.querySelector(
        ".ui-w-16.ui-h-16.ui-rounded-full",
      );
      expect(thumbnail).toBeInTheDocument();
    });
  },
};

export const UnsupportedFileType: Story = {
  args: {
    file: "sample.xyz",
    fileType: "unknown" as FileTypes,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证不支持的文件类型处理", async () => {
      // 点击缩略图打开模态框
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证不支持文件类型的提示
      await waitFor(() => {
        const unsupportedMessage = document.querySelector("div");
        const foundMessage = Array.from(document.querySelectorAll("div")).find(
          (el) => el.textContent === "不支持的文件类型",
        );
        expect(foundMessage).toBeInTheDocument();
      });
    });
  },
};

export const WithDifferentSizes: Story = {
  args: {
    file: "https://picsum.photos/200/200",
    fileType: FileTypes.IMAGE,
  },
  render: (args) => (
    <div className="ui-flex ui-flex-col ui-gap-4">
      <div>
        <h3 className="ui-text-sm ui-mb-1">小尺寸</h3>
        <FilePreview {...args} thumbnailClassName="ui-w-6 ui-h-6" />
      </div>
      <div>
        <h3 className="ui-text-sm ui-mb-1">中尺寸</h3>
        <FilePreview {...args} thumbnailClassName="ui-w-12 ui-h-12" />
      </div>
      <div>
        <h3 className="ui-text-sm ui-mb-1">大尺寸</h3>
        <FilePreview {...args} thumbnailClassName="ui-w-24 ui-h-24" />
      </div>
    </div>
  ),
};

export const RivePreview: Story = {
  args: {
    file: "https://cdn.rive.app/animations/vehicles.riv",
    fileType: FileTypes.RIVE,
  },
  render: (args) => <FilePreview {...args} />,
  play: async ({ canvasElement, step }) => {
    await step("验证Rive动画渲染", async () => {
      // 点击缩略图打开模态框
      const thumbnailContainer = canvasElement.querySelector(".cursor-pointer");
      if (thumbnailContainer) {
        await userEvent.click(thumbnailContainer);
      }

      // 验证Rive预览已加载
      await waitFor(() => {
        const riveCanvas = document.querySelector("canvas");
        expect(riveCanvas).toBeInTheDocument();
      });
    });
  },
};

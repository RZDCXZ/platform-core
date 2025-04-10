import { Meta, StoryObj } from "@storybook/react";
import FileUpload, { FileUploadProps } from "./file-upload";

const meta: Meta<FileUploadProps> = {
  title: "Components/FileUpload",
  component: FileUpload,
  parameters: {
    docs: {
      description: {
        component:
          "FileUpload component for uploading files with various configurations.",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    action: {
      control: "text",
      description: "Upload URL",
      table: {
        type: { summary: "string" },
      },
    },
    mode: {
      control: "select",
      options: ["button", "media", "drag"],
      description: "Upload mode",
      table: {
        type: { summary: "string" },
      },
    },
    autoUpload: {
      control: "boolean",
      description: "Automatically upload files",
      table: {
        type: { summary: "boolean" },
      },
    },
    multiple: {
      control: "boolean",
      description: "Allow multiple file uploads",
      table: {
        type: { summary: "boolean" },
      },
    },
    listType: {
      control: "select",
      options: ["file", "media"],
      description: "Type of file list",
      table: {
        type: { summary: "string" },
      },
    },
    maxFiles: {
      control: "number",
      description: "Maximum number of files",
      table: {
        type: { summary: "number" },
      },
    },
    accept: {
      control: "text",
      description: "Accepted file types",
      table: {
        type: { summary: "string" },
      },
    },
    uploadMediaCustomActions: {
      control: "object",
      description: "Custom actions for media uploads",
      table: {
        type: { summary: "UploadMediaCustomAction[]" },
      },
    },
    defaultFiles: {
      control: "object",
      description: "Default files to be uploaded",
      table: {
        type: { summary: "(UploadFile | string)[]" },
      },
    },
    directory: {
      control: "boolean",
      description: "Enable folder upload",
      table: {
        type: { summary: "boolean" },
        defaultValue: { summary: "false" },
      },
    },
  },
};

export default meta;

type Story = StoryObj<FileUploadProps>;

export const Default: Story = {
  args: {
    action: "/api/upload",
    mode: "button",
    autoUpload: true,
    multiple: false,
    listType: "file",
    maxFiles: 1,
    accept: "image/*",
  },
};

export const MultipleFiles: Story = {
  args: {
    action: "/api/upload",
    mode: "button",
    autoUpload: true,
    multiple: true,
    listType: "file",
    maxFiles: 10,
    accept: "image/*",
  },
};

export const WithDefaultFiles: Story = {
  args: {
    action: "/api/upload",
    mode: "button",
    autoUpload: true,
    multiple: true,
    listType: "file",
    maxFiles: 10,
    accept: "image/*",
    defaultFiles: [
      "https://via.placeholder.com/150",
      {
        url: "https://via.placeholder.com/150",
        name: "Placeholder Image",
        mimeType: "image/png",
        extension: "png",
        size: 1024,
        nameWithoutExtension: "Placeholder Image",
      },
    ],
  },
};

export const FolderUpload: Story = {
  args: {
    action: "/api/upload",
    mode: "button",
    autoUpload: true,
    directory: true,
    multiple: true,
    listType: "file",
    maxFiles: 20,
  },
};

export const MediaMode: Story = {
  args: {
    action: "/api/upload",
    mode: "media",
    autoUpload: true,
    multiple: true,
    listType: "media",
    maxFiles: 10,
    accept: "image/*",
  },
};

export const DragMode: Story = {
  args: {
    action: "/api/upload",
    mode: "drag",
    autoUpload: true,
    multiple: false,
    listType: "file",
    maxFiles: 1,
    accept: "image/*",
  },
};

export const DragModeMultiple: Story = {
  args: {
    action: "/api/upload",
    mode: "drag",
    autoUpload: true,
    multiple: true,
    listType: "file",
    maxFiles: 10,
    accept: "image/*",
  },
};

export const DragModeFolderUpload: Story = {
  args: {
    action: "/api/upload",
    mode: "drag",
    autoUpload: true,
    directory: true,
    multiple: true,
    listType: "file",
    maxFiles: 20,
  },
};

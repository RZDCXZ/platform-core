import type { StoryObj } from "@storybook/react";
import { useRef } from "react";
import { Modal, ModalHeader, ModalBody, ModalActions } from "./index";
import { Button } from "../button";
import { X } from "../icons";
import { userEvent, within, expect, waitFor } from "@storybook/test";

const meta = {
  title: "Components/Modal",
  component: Modal,
  parameters: {
    docs: {
      description: {
        component: "模态框组件，用于显示需要用户注意的重要内容。",
      },
    },
  },
  argTypes: {
    open: {
      control: "boolean",
      description: "控制模态框的显示状态",
    },
    responsive: {
      control: "boolean",
      description: "是否启用响应式布局",
    },
    backdrop: {
      control: "boolean",
      description: "是否点击背景关闭",
    },
    dataTheme: {
      control: "text",
      table: {
        type: { summary: "string" },
      },
      description: "主题",
    },
  },
  tags: ["autodocs"],
  subcomponents: { ModalHeader, ModalBody, ModalActions },
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  render: (args) => {
    const modalRef = useRef<HTMLDialogElement>(null);

    return (
      <div>
        <Button onClick={() => modalRef.current?.showModal()}>
          Open Modal
        </Button>
        <Modal ref={modalRef} {...args}>
          <ModalHeader className="ui-font-bold">Hello!</ModalHeader>
          <ModalBody>
            Press ESC key or click the button below to close
          </ModalBody>
          <ModalActions>
            <form method="dialog">
              <Button>Close</Button>
            </form>
          </ModalActions>
        </Modal>
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("默认情况下模态框应该是关闭的", async () => {
      const initialModal = canvas.getByRole("dialog");
      expect(initialModal).not.toHaveAttribute("open");
    });

    await step("点击按钮打开模态框", async () => {
      // 点击打开按钮
      const openButton = canvas.getByText("Open Modal");
      await userEvent.click(openButton);
      
      // 等待模态框打开
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).toHaveAttribute("open");
        const modalHeader = within(modal).getByText("Hello!");
        expect(modalHeader).toBeVisible();
      });
    });
    
    await step("点击关闭按钮关闭模态框", async () => {
      // 找到并点击关闭按钮
      const closeButton = canvas.getByText("Close");
      await userEvent.click(closeButton);
      
      // 验证模态框是否已关闭
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).not.toHaveAttribute("open");
      });
    });
  },
};

export const CloseButton: Story = {
  render: (args) => {
    const modalRef = useRef<HTMLDialogElement>(null);

    return (
      <div>
        <Button onClick={() => modalRef.current?.showModal()}>
          Open Modal
        </Button>
        <Modal ref={modalRef} {...args}>
          <form method="dialog">
            <Button
              size="sm"
              color="ghost"
              shape="circle"
              className="ui-absolute ui-right-2 ui-top-2"
              aria-label="Close modal"
            >
              <X className="ui-h-4" />
            </Button>
          </form>
          <ModalHeader className="ui-font-bold">Hello!</ModalHeader>
          <ModalBody>Press ESC key or click on X button to close</ModalBody>
        </Modal>
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("点击按钮打开模态框", async () => {
      const openButton = canvas.getByText("Open Modal");
      await userEvent.click(openButton);
      
      // 等待模态框打开
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).toHaveAttribute("open");
      });
    });
    
    await step("点击X按钮关闭模态框", async () => {
      // 找到并点击X按钮
      const closeButton = canvas.getByLabelText("Close modal");
      await userEvent.click(closeButton);
      
      // 验证模态框是否已关闭
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).not.toHaveAttribute("open");
      });
    });
  },
};

export const ClickOutside: Story = {
  render: (args) => {
    const modalRef = useRef<HTMLDialogElement>(null);

    return (
      <div>
        <Button onClick={() => modalRef.current?.showModal()}>
          Open Modal
        </Button>
        <Modal ref={modalRef} {...args} backdrop>
          <form method="dialog">
            <Button
              size="sm"
              color="ghost"
              shape="circle"
              className="ui-absolute ui-right-2 ui-top-2"
              aria-label="Close modal"
            >
              <X className="ui-h-4" />
            </Button>
          </form>
          <ModalHeader className="ui-font-bold">Hello!</ModalHeader>
          <ModalBody>Press ESC key or click on X button to close</ModalBody>
        </Modal>
      </div>
    );
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("点击按钮打开模态框", async () => {
      const openButton = canvas.getByText("Open Modal");
      await userEvent.click(openButton);
      
      // 等待模态框打开
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).toHaveAttribute("open");
      });
    });
    
    await step("验证backdrop存在", async () => {
      // 检查backdrop是否存在
      const backdrop = document.querySelector(".ui-modal-backdrop");
      expect(backdrop).toBeInTheDocument();
    });
    
    await step("点击backdrop关闭模态框", async () => {
      // 点击backdrop
      const backdrop = document.querySelector(".ui-modal-backdrop button") as HTMLElement;
      await userEvent.click(backdrop);
      
      // 验证模态框是否已关闭
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).not.toHaveAttribute("open");
      });
    });
  },
};

export const CustomWidth: Story = {
  render: (args) => {
    const modalRef = useRef<HTMLDialogElement>(null);

    return (
      <div>
        <Button onClick={() => modalRef.current?.showModal()}>
          Open Modal
        </Button>
        <Modal ref={modalRef} {...args} className="ui-w-11/12 ui-max-w-5xl">
          <form method="dialog">
            <Button
              size="sm"
              color="ghost"
              shape="circle"
              className="ui-absolute ui-right-2 ui-top-2"
              aria-label="Close modal"
            >
              <X className="ui-h-4" />
            </Button>
          </form>
          <ModalHeader className="ui-font-bold">Hello!</ModalHeader>
          <ModalBody>Press ESC key or click on X button to close</ModalBody>
        </Modal>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story: "通过自定义类名来控制模态框的宽度。",
      },
    },
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    
    await step("点击按钮打开模态框", async () => {
      const openButton = canvas.getByText("Open Modal");
      await userEvent.click(openButton);
      
      // 等待模态框打开
      await waitFor(() => {
        const modal = canvas.getByRole("dialog");
        expect(modal).toHaveAttribute("open");
      });
    });
    
    await step("验证自定义宽度类名已应用", async () => {
      // 检查modal-box是否应用了自定义宽度类
      const modalBox = document.querySelector(".ui-modal-box");
      expect(modalBox).toHaveClass("ui-w-11/12");
      expect(modalBox).toHaveClass("ui-max-w-5xl");
    });
  },
};

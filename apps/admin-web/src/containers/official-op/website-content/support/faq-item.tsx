import { CloseCircleFilled, HolderOutlined } from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button, Card, ConfigProvider, Input, Popconfirm } from "antd";
import { useState } from "react";

import { FaqItemData } from "./faq-title";

const SupportQaCard = ({
  id,
  qa,
  onValueChange,
  onQaDelete,
}: {
  id: number;
  qa: FaqItemData;
  onValueChange: (qa: FaqItemData, index: number) => void;
  onQaDelete: (index: number) => void;
}) => {
  const [showIcon, setShowIcon] = useState(false);
  const [isPopOpen, setPopOpen] = useState(false);

  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    marginBottom: 16,
  };

  return (
    <div style={style} ref={setNodeRef} {...attributes}>
      <Card
        styles={{
          body: { position: "relative", padding: 12, display: "flex", justifyContent: "start", alignItems: "center" },
        }}
        onMouseEnter={() => {
          setShowIcon(true);
        }}
        onMouseLeave={() => {
          if (!isPopOpen) {
            setShowIcon(false);
          }
        }}
      >
        {showIcon && (
          <Popconfirm
            title="是否确认删除?"
            okText="确 定"
            cancelText="取 消"
            onOpenChange={(open) => {
              setPopOpen(open);
            }}
            onConfirm={() => {
              onQaDelete(id - 1);
            }}
          >
            <CloseCircleFilled
              style={{ fontSize: 24, position: "absolute", zIndex: 10, top: -12, right: -12, cursor: "pointer" }}
            />
          </Popconfirm>
        )}
        <Button
          type="text"
          size="small"
          icon={<HolderOutlined />}
          style={{ cursor: "move" }}
          ref={setActivatorNodeRef}
          {...listeners}
        />
        <div style={{ flexGrow: 1 }}>
          <ConfigProvider
            theme={{
              components: {
                Input: {
                  activeBorderColor: "rgba(217, 217, 217, 1)",
                  activeShadow: "0 0 0 1px rgba(217, 217, 217, 1)",
                },
              },
            }}
          >
            <Input.TextArea
              value={qa.question}
              styles={{
                textarea: {
                  border: "none",
                  borderRadius: 4,
                  fontWeight: "bold",
                  fontSize: 14,
                  color: "rgba(0, 186, 251, 1)",
                },
              }}
              autoSize
              onChange={(e) => {
                const updatedQa = { ...qa, question: e.target.value };
                onValueChange(updatedQa, id - 1);
              }}
              style={{ pointerEvents: "auto" }}
            />
            <div style={{ height: 10 }}></div>
            <Input.TextArea
              value={qa.answer}
              styles={{ textarea: { border: "none", fontSize: 14 } }}
              autoSize
              onChange={(e) => {
                const updatedQa = { ...qa, answer: e.target.value };
                onValueChange(updatedQa, id - 1);
              }}
            />
          </ConfigProvider>
        </div>
      </Card>
    </div>
  );
};

export default SupportQaCard;

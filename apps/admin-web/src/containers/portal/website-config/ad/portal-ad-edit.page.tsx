import { DeleteOutlined, MenuOutlined, PlusOutlined } from "@ant-design/icons";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, message, Typography } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { PermissionControl } from "src/components/permission-control";
import { MultiSourceUploader } from "src/components/uploader";
import { getPortalAd, upsertPortalAd } from "src/features/portal-website-config";

// 可拖拽的图片项组件
const SortableItem = ({
  image,
  error,
  index,
  onRemove,
  onImageChange,
}: {
  image: string;
  index: number;
  error: string;
  onRemove: () => void;
  onImageChange: (index: number, image: string) => void;
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `ad-${index}`,
    data: {
      index,
      image,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    position: "relative" as const,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: 8,
    background: "#fff",
    borderRadius: 4,
    border: "1px solid #f0f0f0",
    width: "800px",
    margin: "0 auto",
  };
  return (
    <div ref={setNodeRef} style={style} {...attributes} className="portal-ad-edit-item">
      <Button type="text" icon={<MenuOutlined />} {...listeners} />
      <div style={{ width: "100%", maxWidth: 640 }}>
        <MultiSourceUploader
          dir={uploadPaths.portalWebsiteConfig.ad.image}
          maxFiles={1}
          value={image || undefined}
          onChange={(url) => {
            console.log("onChange", url);
            if (url) {
              onImageChange(index, url as string);
            }
          }}
          style={{ width: "100%" }}
        />
        <Typography.Text type="danger">{error}</Typography.Text>
      </div>
      <PermissionControl requiredRoles={["sys:root", "hvv.pwc:admin"]}>
        <Button type="link" danger icon={<DeleteOutlined />} onClick={onRemove} />
      </PermissionControl>
    </div>
  );
};

const PortalAdEditPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  // 配置拖拽传感器
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalAd();
      setImages(data.images || []);
    } catch (error) {
      console.error("获取Portal广告图片失败:", error);
      message.error("获取Portal广告图片失败");
    }
  };

  const handleSubmit = async () => {
    // 检查 images 是否有空值，如果有，则设置对应的 errors
    const newErrors = images.map((image) => (!image ? "图片不能为空" : ""));
    setErrors(newErrors);
    if (newErrors.some((error) => error)) {
      return;
    }
    setLoading(true);
    try {
      await upsertPortalAd({ images: images });
      message.success("保存成功");
      navigate("/portal/website-config/ad");
    } catch (error) {
      console.error("更新Portal广告图片失败:", error);
      message.error("保存失败");
    } finally {
      setLoading(false);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = parseInt(active.id.toString().split("-")[1]);
      const newIndex = parseInt(over.id.toString().split("-")[1]);
      const newImages = arrayMove(images, oldIndex, newIndex);
      setImages(newImages);
      setErrors([]);
    }
  };

  const handleAdd = () => {
    const newImages = ["", ...images];
    setImages(newImages);
    setErrors([]);
  };

  const handleRemove = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
    setErrors([]);
  };

  const handleImageChange = async (index: number, newImage: string) => {
    // 判断是否是 useId 生成的 uniqueValue
    const isUniqueValue = /^:[a-z0-9]+:$/.test(newImage);
    if (isUniqueValue) {
      return;
    }

    try {
      // 更新状态
      const newImages = [...images];
      newImages[index] = newImage;
      setImages(newImages);
      setErrors([]);
    } catch (error) {
      console.error("图片裁切失败:", error);
      message.error("图片裁切失败");
    }
  };

  return (
    <div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={images.map((image, index) => ({ id: `ad-${index}`, image }))}
          strategy={verticalListSortingStrategy}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 20,
              maxWidth: "800px",
              margin: "0 auto",
            }}
          >
            <PermissionControl requiredRoles={["sys:root", "hvv.pwc:admin"]}>
              <div>
                <Button
                  type="link"
                  icon={<PlusOutlined />}
                  onClick={handleAdd}
                  style={{ padding: 0, marginBottom: 16 }}
                >
                  新增图片
                </Button>
                <span style={{ fontSize: 12, color: "#999", marginLeft: 8, fontWeight: "normal" }}>
                  (推荐尺寸: 1280×400)
                </span>
              </div>
            </PermissionControl>

            {images.map((image, index) => {
              return (
                <SortableItem
                  key={image || `empty-${index}`}
                  image={image}
                  index={index}
                  onRemove={() => handleRemove(index)}
                  onImageChange={handleImageChange}
                  error={errors[index]}
                />
              );
            })}
          </div>
        </SortableContext>
      </DndContext>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 16,
          maxWidth: "800px",
          margin: "20px auto",
        }}
      >
        <Button type="primary" loading={loading} onClick={handleSubmit}>
          保存
        </Button>
        <Button onClick={() => navigate("/portal/website-config/ad")}>取消</Button>
      </div>
    </div>
  );
};

export default PortalAdEditPage;

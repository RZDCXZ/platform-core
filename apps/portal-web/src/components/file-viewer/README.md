# FileViewer 文件查看器组件

类似于 antd Image 组件的交互体验，结合了 `FileThumbnail` 和 `FilePreviewModal` 的功能，提供简洁的文件查看和预览解决方案。

## 特性

- 🖼️ **统一的文件查看体验** - 缩略图显示 + 点击预览
- 👁️ **悬停预览蒙板** - 悬停时显示半透明蒙板和预览图标
- � **统一的文件信息接口** - 所有组件使用标准化的 `FileInfo` 和 `ExtendedFileInfo` 接口
- �🎨 **预设样式系统** - 8种预定义的样式组合，开箱即用
- 📱 **响应式设计** - 适配不同设备和屏幕尺寸
- 🚀 **开箱即用** - 直接使用现有的 FilePreviewModal
- ⚡ **类型安全** - 完整的 TypeScript 支持

## 组件

### FileViewer

基础文件查看器组件，支持完全自定义配置。

```tsx
import { FileViewer } from "@/components/file-viewer";

<FileViewer
  name="image.jpg"
  type="image/jpeg"
  fileUrl="https://example.com/image.jpg"
  title="示例图片"
  size="lg"
  borderStyle="solid"
  borderRadius="md"
  background="muted"
  onPreviewOpen={() => console.log("预览打开")}
  onPreviewClose={() => console.log("预览关闭")}
/>;
```

### 预设样式组件

提供多种预设样式，开箱即用：

```tsx
import {
  FileViewerSmall,        // 小尺寸 (64x64)
  FileViewerDefault,      // 默认尺寸 (96x96)
  FileViewerLarge,        // 大尺寸 (128x128)
  FileViewerExtraLarge,   // 超大尺寸 (160x160)
  FileViewerAvatar,       // 头像样式 (圆形)
  FileViewerCard,         // 卡片样式 (边框+背景)
  FileViewerDashed,       // 虚线边框
  FileViewerRounded       // 圆角样式
} from '@/components/file-viewer';

// 使用预设样式
<FileViewerLarge
  name="photo.jpg"
  type="image/jpeg"
  fileUrl="https://example.com/photo.jpg"
/>

<FileViewerAvatar
  name="avatar.jpg"
  type="image/jpeg"
  fileUrl="https://example.com/avatar.jpg"
/>
```

## 通用文件信息接口

### FileInfo 接口

所有文件查看器组件都基于统一的 `FileInfo` 接口：

```typescript
interface FileInfo {
  /** 文件名 */
  name: string;
  /** 文件MIME类型 */
  type: string;
  /** 预览URL（可选） */
  previewUrl?: string;
  /** 文件下载URL */
  fileUrl: string;
}
```

### ExtendedFileInfo 接口

扩展的文件信息接口，增加了标题字段：

```typescript
interface ExtendedFileInfo extends FileInfo {
  /** 文件标题（可选） */
  title?: string;
}
```

## API

### FileViewer Props

### 基础属性（继承自 ExtendedFileInfo）

| 属性       | 类型     | 默认值 | 说明                       |
| ---------- | -------- | ------ | -------------------------- |
| name       | `string` | -      | 文件名称（必需）           |
| type       | `string` | -      | 文件类型（MIME类型）       |
| previewUrl | `string` | -      | 预览URL                    |
| fileUrl    | `string` | -      | 文件URL                    |
| title      | `string` | -      | 文件标题（用于预览时显示） |

### 组件特有属性

| 属性           | 类型         | 默认值 | 说明             |
| -------------- | ------------ | ------ | ---------------- |
| preview        | `boolean`    | `true` | 是否启用预览功能 |
| onPreviewOpen  | `() => void` | -      | 预览打开回调     |
| onPreviewClose | `() => void` | -      | 预览关闭回调     |

### 样式配置属性

| 属性         | 类型                                            | 默认值          | 说明                     |
| ------------ | ----------------------------------------------- | --------------- | ------------------------ |
| size         | `'xs' \| 'sm' \| 'default' \| 'lg' \| 'xl'`     | `'default'`     | 预设尺寸                 |
| width        | `string`                                        | -               | 自定义宽度 (优先于 size) |
| height       | `string`                                        | -               | 自定义高度 (优先于 size) |
| borderStyle  | `'none' \| 'solid' \| 'dashed'`                 | `'none'`        | 边框样式                 |
| borderRadius | `'none' \| 'sm' \| 'md' \| 'lg' \| 'full'`      | `'md'`          | 边框圆角                 |
| background   | `'transparent' \| 'muted' \| 'white' \| 'gray'` | `'transparent'` | 背景样式                 |
| className    | `string`                                        | -               | 自定义 CSS 类名          |

### 预设尺寸对照

| 尺寸    | 像素值  | 用途     |
| ------- | ------- | -------- |
| xs      | 48x48   | 极小图标 |
| sm      | 64x64   | 小图标   |
| default | 96x96   | 标准大小 |
| lg      | 128x128 | 大图标   |
| xl      | 160x160 | 超大展示 |

继承 `FileThumbnailProps` 的所有属性（除了 `name`、`type`、`previewUrl`、`fileUrl`、`className`）。

## 使用场景

### 1. 基础文件预览

```tsx
<FileViewer
  name="document.pdf"
  type="application/pdf"
  fileUrl="/files/document.pdf"
  size="lg"
/>
```

### 2. 使用预设样式

```tsx
// 不同尺寸
<FileViewerSmall name="small.jpg" type="image/jpeg" fileUrl="/small.jpg" />
<FileViewerLarge name="large.jpg" type="image/jpeg" fileUrl="/large.jpg" />

// 不同样式
<FileViewerAvatar name="avatar.jpg" type="image/jpeg" fileUrl="/avatar.jpg" />
<FileViewerCard name="card.pdf" type="application/pdf" fileUrl="/card.pdf" />
<FileViewerDashed name="upload.jpg" type="image/jpeg" fileUrl="/upload.jpg" />
```

### 3. 自定义尺寸和样式

```tsx
<FileViewer
  name="custom.jpg"
  type="image/jpeg"
  fileUrl="/custom.jpg"
  width="200px"
  height="150px"
  borderStyle="solid"
  borderRadius="lg"
  background="muted"
  className="shadow-md"
/>
```

### 4. 文件网格展示

```tsx
<div className="grid grid-cols-4 gap-4">
  {files.map((file) => (
    <FileViewerCard
      key={file.id}
      name={file.name}
      type={file.type}
      fileUrl={file.url}
      showFileName={true}
    />
  ))}
</div>
```

### 5. 禁用预览功能

```tsx
<FileViewer
  name="readonly.pdf"
  type="application/pdf"
  fileUrl="/readonly.pdf"
  size="lg"
  preview={false}
/>
```

## 交互体验

- **悬停效果**：鼠标悬停时显示半透明黑色蒙板
- **预览图标**：蒙板中央显示眼睛图标，提示可预览
- **点击预览**：点击蒙板或缩略图打开预览模态框
- **平滑过渡**：所有交互都有 200ms 的平滑过渡动画

## 与现有组件的关系

- `FileViewer` = `FileThumbnail` + 悬停蒙板 + `FilePreviewModal`
- 完全兼容现有的 `FileThumbnailProps`
- 可以作为现有缩略图组件的直接替代品
- 直接使用现有的 `FilePreviewModal` 组件

## 样式定制

组件支持通过 CSS 类名进行样式定制：

```tsx
<FileViewer
  name="file.jpg"
  type="image/jpeg"
  fileUrl="/file.jpg"
  className="rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500"
  background="white"
  iconSize="xl"
/>
```

## 注意事项

1. 确保文件 URL 可访问，避免 CORS 问题
2. 大文件预览时注意性能优化
3. 预览功能直接使用现有的 FilePreviewModal 组件

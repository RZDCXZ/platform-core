# 文件上传组件设计方案

> 基于 `@rpldy/uploady` 的二次封装，提供更好用的文件上传组件

## 设计理念

本组件是对 `@rpldy/uploady` 库的二次封装，目标是：
1. **简化使用**：为 `@rpldy/uploady` 提供更简单易用的 API 和配置
2. **增强功能**：添加文件校验、状态管理、UI 适配器等功能
3. **保持灵活**：完全保留 `@rpldy/uploady` 的强大功能和可扩展性

## 目录结构
```
uploader/
├── components/                 # UI 层组件及其适配器 (待实现)
│   ├── file-upload/             # 主组件，整合上传逻辑和 UI 展示
│   ├── upload-button/           # 文件选择适配器
│   ├── upload-preview/          # 文件预览/列表适配器
│   ├── upload-progress/         # 上传进度适配器
├── hooks/                      # 自定义 Hook (基于 @rpldy/uploady)
│   ├── use-upload-context.ts    # 扩展的上传上下文 Hook
├── utils/                      # 工具函数
│   ├── file-utils.ts            # 文件处理工具函数
│   ├── upload-utils.ts          # 上传配置相关工具函数
├── types/                      # 类型定义
│   ├── index.ts                 # 类型定义入口
├── index.ts                    # 组件导出入口
```

## 核心设计

### 1. 基于 @rpldy/uploady 的封装
- **设计原则**：
  - 不重新实现上传逻辑，完全基于 `@rpldy/uploady`
  - 保留 `@rpldy/uploady` 的所有原生功能和扩展性
  - 添加更好的 TypeScript 支持和开发体验

- **实现方式**：
  1. **配置工具**：
     - `createUploadyOptions()` 将扩展配置转换为标准的 `UploadOptions`
     - `validateUploadFiles()` 提供文件校验功能
     - 简化的配置创建和管理

  2. **状态增强**：
     - `useUploadContext` Hook 基于 `@rpldy/uploady` 的事件系统
     - 提供额外的文件状态管理和 UI 状态追踪
     - 监听所有 `@rpldy/uploady` 事件并转换为易用的状态

  3. **工具增强**：
     - 文件校验、格式化、预览等工具函数
     - 类型安全的 API 设计

### 2. UI 适配器设计 (待实现)
- **设计思路**：
  - 基于 `@rpldy/uploady` 现有的组件进行二次封装
  - 使用 `@rpldy/upload-button`、`@rpldy/upload-preview` 等原生组件
  - 添加样式定制和行为增强

- **三大适配器**：
  1. **文件选择适配器** (`upload-button/`):
     - 封装 `@rpldy/upload-button` 和 `@rpldy/upload-drop-zone`
     - 支持按钮点击、拖拽上传等多种交互方式
     - 集成文件校验逻辑

  2. **上传进度适配器** (`upload-progress/`):
     - 基于 `@rpldy/uploady` 的进度事件
     - 提供多种进度展示样式（进度条、百分比、圆环等）
     - 支持单文件和批量文件进度展示

  3. **文件列表适配器** (`upload-preview/`):
     - 封装 `@rpldy/upload-preview`
     - 展示文件状态（等待、上传中、成功、失败）
     - 支持文件移除、重试等操作

### 3. 与 @rpldy/uploady 的关系
- **完全兼容**：可以与 `@rpldy/uploady` 的任何组件和 Hook 混合使用
- **渐进增强**：可以逐步采用我们的封装，也可以直接使用原生 API
- **保持开放**：始终可以访问底层的 `@rpldy/uploady` 功能

## UI 组件

现已完成完整的上传组件实现，包括入口容器和所有子组件：

### 0. Uploader - 入口容器组件 ✅
```tsx
import { Uploader, UploadButton, FileList } from "./uploader";

// 基础用法
<Uploader
  destination={{
    url: "/api/upload",
    method: "POST",
  }}
  contextOptions={{
    buttonConfig: {
      text: "选择文件",
      variant: "outline"
    },
    actionButtonsConfig: {
      showRemoveButton: true,
      showRetryButton: true
    },
    callbacks: {
      onSuccess: (result) => console.log("成功:", result),
      onError: (result) => console.error("失败:", result)
    }
  }}
>
  <UploadButton />
  <FileList />
</Uploader>
```

### 1. UploadButton - 上传按钮组件 ✅
```tsx
// 通过 buttonConfig 配置，继承 shadcn Button 组件属性
<Uploader
  contextOptions={{
    buttonConfig: {
      text: "选择文件",
      variant: "outline",
      size: "lg",
      showIcon: true
    }
  }}
>
  <UploadButton />
</Uploader>
```

### 2. FileList - 文件列表组件 ✅
```tsx
// 纯 UploadProgress 组装，操作按钮集成在内部
<Uploader
  contextOptions={{
    actionButtonsConfig: {
      showRemoveButton: true,
      showRetryButton: true
    }
  }}
>
  <FileList className="space-y-2" />
</Uploader>
```

### 3. UploadProgress - 上传进度组件 ✅
```tsx
// 继承 shadcn Progress 组件属性，集成操作按钮
<Uploader destination={{ url: "/api/upload" }}>
  {/* 整体进度 */}
  <UploadProgress 
    showIcon={true}
    showPercentage={true}
    className="mb-4"
  />
  
  {/* 单文件进度 */}
  <UploadProgress 
    fileId="specific-file-id"
    showFileName={true}
    showSize={true}
    showRemoveButton={true}
    showRetryButton={true}
  />
</Uploader>
```

## 完整使用示例

### 1. 基础用法
```tsx
import { Uploader, UploadButton, FileList } from "@/components/uploader";

function BasicUpload() {
  return (
    <Uploader
      destination={{
        url: "/api/upload",
        method: "POST",
      }}
      multiple
      accept="image" // 智能化别名，等同于 "image/*"
    >
      <UploadButton />
      <FileList />
    </Uploader>
  );
}
```

### 1.1. 智能化 Accept 配置
组件支持多种智能化的文件类型配置方式：

```tsx
import { Uploader, FileTypeAlias } from "@/components/uploader";

// 方式1: 使用预定义别名
<Uploader accept="image" />          // 等同于 "image/*"
<Uploader accept="video" />          // 等同于 "video/*"
<Uploader accept="document" />       // 等同于常见文档格式
<Uploader accept="office" />         // 等同于 Office 文档格式

// 方式2: 使用枚举常量
<Uploader accept={FileTypeAlias.IMAGE} />
<Uploader accept={FileTypeAlias.PDF} />

// 方式3: 组合多种类型
<Uploader accept={["image", "video"]} />
<Uploader accept={["pdf", ".doc", ".docx"]} />

// 方式4: 混合使用
<Uploader accept={[FileTypeAlias.IMAGE, "application/pdf", ".txt"]} />

// 方式5: 传统 MIME 类型（仍然支持）
<Uploader accept="image/*,video/*" />
<Uploader accept=".jpg,.png,.gif" />
```

#### 支持的文件类型别名：
- `"image"` → `"image/*"` - 所有图片类型
- `"video"` → `"video/*"` - 所有视频类型  
- `"audio"` → `"audio/*"` - 所有音频类型
- `"document"` → 常见文档格式 (PDF, Word, Excel, PowerPoint, 文本)
- `"pdf"` → `"application/pdf,.pdf"` - PDF 文件
- `"office"` → Office 文档格式 (Word, Excel, PowerPoint)
- `"excel"` → Excel 表格文件 (.xls, .xlsx)
- `"text"` → `"text/*,.txt,.md,.rtf"` - 文本文件
- `"code"` → 代码文件格式 (JS, TS, HTML, CSS, JSON 等)
- `"archive"` → 压缩文件格式 (ZIP, RAR, 7Z 等)

### 2. 配置化用法
```tsx
import { Uploader, UploadButton, FileList, UploadProgress } from "@/components/uploader";

function ConfiguredUpload() {
  return (
    <Uploader
      destination={{ url: "/api/upload" }}
      contextOptions={{
        // 按钮配置
        buttonConfig: {
          text: "选择图片",
          variant: "outline",
          size: "lg",
        },
        
        // 操作按钮配置
        actionButtonsConfig: {
          showRemoveButton: true,
          showRetryButton: true,
        },
        
        // 初始文件
        initialFiles: [
          "https://example.com/existing-file.jpg"
        ],
        
        // 事件回调
        callbacks: {
          onStart: (fileInfo) => console.warn("开始上传:", fileInfo),
          onSuccess: (result) => console.warn("上传成功:", result),
          onError: (result) => console.error("上传失败:", result),
        },
      }}
    >
      <div className="space-y-4">
        <UploadButton />
        
        {/* 整体进度 */}
        <UploadProgress 
          showIcon={true}
          showPercentage={true}
        />
        
        {/* 文件列表 */}
        <FileList />
      </div>
    </Uploader>
  );
}
```

### 3. 高级自定义用法
```tsx
function AdvancedUpload() {
  return (
    <Uploader destination={{ url: "/api/upload" }}>
      <div className="grid grid-cols-2 gap-6">
        {/* 左侧：上传控制 */}
        <div>
          <UploadButton />
          <UploadProgress showPercentage={true} />
        </div>
        
        {/* 右侧：文件管理 */}
        <div>
          <FileList />
        </div>
      </div>
    </Uploader>
  );
}
```

## 渐进式开发计划

### 阶段 1：基础功能实现
**目标**：实现文件上传的核心功能，确保组件可以正常工作。
1. **数据层开发**：
   - 实现 `upload-service.ts`，封装上传逻辑，包括并发控制和文件校验。
   - 使用 `@rpldy/uploady` 提供的上下文，完成 `use-upload-context.ts` 的开发。
2. **UI 层开发**：
   - 开发 `upload-button/button.tsx`，实现文件选择适配器。
   - 开发 `upload-progress/progress.tsx`，实现上传进度适配器。
   - 开发 `upload-preview/preview.tsx`，实现文件上传列表适配器。
3. **集成测试**：
   - 测试文件上传的基本流程，包括文件选择、上传进度展示和上传完成。

---

### 阶段 2：样式和交互优化
**目标**：提升组件的用户体验，支持多种样式和交互方式。
1. **样式优化**：
   - 为 `upload-button` 添加自定义样式支持。
   - 为 `upload-progress` 和 `upload-preview` 添加多种展示方式（如卡片式、列表式）。
2. **交互优化**：
   - 支持拖拽上传功能。
   - 增加文件上传失败的提示和重试功能。
3. **文档更新**：
   - 在 `README.md` 中补充样式和交互的使用说明。

---

### 阶段 3：扩展功能开发
**目标**：增强组件的功能，支持更多场景。
1. **扩展上传逻辑**：
   - 支持自定义上传逻辑（如加密、压缩）。
   - 增加对多种存储服务（如 AWS S3、阿里云 OSS）的支持。
2. **插件机制**：
   - 提供插件接口，允许用户扩展上传逻辑。
3. **高级功能**：
   - 支持断点续传。
   - 增加上传历史记录功能。

---

### 阶段 4：性能优化和代码复用
**目标**：优化性能，提升代码的可复用性。
1. **性能优化**：
   - 优化并发上传的性能。
   - 减少不必要的渲染和状态更新。
2. **代码复用**：
   - 提取通用工具函数到 `utils/file-utils.ts`。
   - 提供适配器的公共接口，便于在其他项目中复用。
3. **测试覆盖**：
   - 增加单元测试和集成测试，确保组件的稳定性。

---

### 阶段 5：发布和维护
**目标**：发布组件并持续维护。
1. **发布**：
   - 将组件打包并发布到 npm。
   - 提供详细的使用文档和示例代码。
2. **维护**：
   - 定期修复 bug 和优化性能。
   - 根据用户反馈增加新功能。

## 自定义输入组件配置

### CustomInputConfig.location 新特性

从 v1.58.0 开始，`CustomInputConfig` 支持 `location` 属性，用于控制自定义输入组件的挂载位置。

#### 类型定义

```typescript
export interface CustomFileInputProps {
  /** 文件操作回调函数 - 根据上下文可能是添加或替换操作 */
  onFilesChange: FileInputCallback;
  /** 关闭组件回调函数 */
  onClose: () => void;
  /** 当前文件信息（可选，仅在编辑模式下提供） */
  currentFile?: UploadFileInfo & { id: string };
  /** 操作模式："add" 表示添加新文件，"replace" 表示替换当前文件 */
  mode: "add" | "replace";
}

export interface CustomInputConfig {
  key: string;
  label: string;
  icon: React.ReactNode;
  component: React.ComponentType<CustomFileInputProps>;
  /** 挂载位置：在选择器、文件项还是两个地方都挂载，默认为 "both" */
  location?: "selector" | "item" | "both";
}
```

#### 使用示例

```tsx
import { Uploader, type CustomInputConfig } from "@/components/uploader";
import { ResourcePickerInput } from "./custom-inputs";
import { Package, Link, Database } from "lucide-react";

const customInputs: CustomInputConfig[] = [
  {
    key: "url-input",
    label: "URL",
    icon: <Link className="h-4 w-4" />,
    component: UrlInput,
    location: "both" // 默认值，在选择器和文件项都显示
  },
  {
    key: "resource-picker", 
    label: "资源库",
    icon: <Package className="h-4 w-4" />,
    component: ResourcePickerInput,
    location: "selector" // 只在选择器中显示
  },
  {
    key: "file-info-editor",
    label: "编辑信息",
    icon: <Database className="h-4 w-4" />,
    component: FileInfoEditor,
    location: "item" // 只在文件项编辑菜单中显示
  }
];

<Uploader
  layout={{
    selector: "media", // MediaSelector 会显示 customInputs
    customInputs: customInputs
  }}
/>
```

#### 编辑模式支持

当自定义输入组件在文件项中使用时，会收到当前文件的信息：

```tsx
const MyCustomInput: React.FC<CustomFileInputProps> = ({
  onFilesChange,
  currentFile, // 仅在替换模式下提供
  onClose,
  mode // "add" 或 "replace"
}) => {
  // 使用当前文件信息作为初始值
  const [fileName, setFileName] = useState(currentFile?.name || "");
  const [fileUrl, setFileUrl] = useState(currentFile?.url || "");
  
  const handleSubmit = () => {
    // 根据模式添加或替换文件
    onFilesChange([{
      url: fileUrl,
      name: fileName
    }]);
    onClose();
  };
  
  return (
    // 你的 UI 实现
  );
};
```

#### 行为说明

- **`"selector"`**: 自定义输入组件仅在选择器（如 MediaSelector）的下拉菜单中出现
- **`"item"`**: 自定义输入组件仅在文件项（如 FileItemMedia）的编辑下拉菜单中出现，并会接收 `currentFile` 属性
- **`"both"`** (默认): 自定义输入组件在选择器和文件项的下拉菜单中都会出现

在文件项中使用时，`mode` 为 "replace"，`onFilesChange` 会自动替换当前文件；在选择器中使用时，`mode` 为 "add"，会添加新文件到列表。

这个功能特别适用于：
- 资源库选择器：只在初始选择时需要，设置为 `"selector"`
- 文件信息编辑器：只在编辑现有文件时需要，设置为 `"item"`  
- URL 输入：在选择和编辑时都需要，设置为 `"both"`
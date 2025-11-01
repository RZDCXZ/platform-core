# Dialog 组件样式统一

本目录下的所有弹窗组件已统一使用相同的基础样式，确保整个应用的设计一致性。

## 🎨 共享样式常量

所有弹窗组件使用 `styles.ts` 中的 `DIALOG_STYLES` 常量：

```typescript
export const DIALOG_STYLES = {
  // 对话框容器基础样式
  content: "bg-card gap-0 p-0 flex flex-col max-w-[500px]",
  
  // 标题头部样式
  header: "border-b px-5 py-4",
  
  // 标题文字样式
  title: "text-sm font-medium",
  
  // 底部按钮区域样式
  footer: "gap-3 px-5 py-3",
  
  // 主体内容区域样式
  body: "flex-1",
  
  // 表单专用主体样式
  formBody: "p-5 flex flex-col gap-6 border-b",
} as const;
```

## 📦 组件统一性

### 1. BaseDialog (基础对话框容器)
- 🎯 **用途**: 所有对话框的基础容器
- 🎨 **样式**: 使用完整的 `DIALOG_STYLES`
- 📋 **特点**: 最通用，只提供标题和内容区域

### 2. FormDialog (表单对话框)
- 🎯 **用途**: 包含表单的对话框
- 🎨 **样式**: 使用 `DIALOG_STYLES` + 专用的 `formBody`
- 📋 **特点**: 集成表单验证和提交逻辑

### 3. ConfirmDialog (确认对话框)
- 🎯 **用途**: 确认操作的对话框
- 🎨 **样式**: 使用 `DIALOG_STYLES` 适配 AlertDialog
- 📋 **特点**: 专门用于确认/取消场景

## 🔧 使用指南

### 创建新的对话框组件

当需要创建新的对话框组件时，请遵循以下原则：

1. **使用 BaseDialog 作为基础**：
```tsx
import { BaseDialog } from "@/components/dialog";

<BaseDialog
  title="我的对话框"
  open={open}
  onOpenChange={setOpen}
  classNames={{
    content: "max-w-[600px]", // 自定义尺寸
    body: "p-6" // 自定义内容区域
  }}
>
  <YourContent />
</BaseDialog>
```

2. **导入并使用共享样式**：
```tsx
import { DIALOG_STYLES } from "@/components/dialog/styles";

// 在组件中使用
className={cn(DIALOG_STYLES.content, customClass)}
```

3. **保持样式一致性**：
   - ✅ 使用统一的边框样式：`border-b`
   - ✅ 使用统一的内边距：`px-5 py-4`
   - ✅ 使用统一的字体大小：`text-sm`
   - ✅ 使用统一的背景：`bg-card`

## 📐 样式覆盖原则

如果需要自定义样式，请通过 `classNames` 属性进行扩展，而不是覆盖基础样式：

```tsx
// ✅ 推荐：通过 classNames 扩展
<BaseDialog
  classNames={{
    content: "max-w-[800px]", // 扩展内容宽度
    body: "p-8" // 自定义内边距
  }}
/>

// ❌ 避免：直接覆盖基础样式
<SomeDialog className="completely-custom-style" />
```

## 🎯 设计原则

1. **一致性优先**: 所有对话框都应该有相同的视觉风格
2. **灵活性保持**: 通过 classNames 允许必要的定制
3. **维护性考虑**: 样式集中管理，便于统一修改
4. **可扩展性**: 新增对话框类型时，继承基础样式

## 🔄 迁移指南

如果你有现有的对话框组件，请按以下步骤迁移：

1. 导入共享样式：`import { DIALOG_STYLES } from "@/components/dialog/styles"`
2. 替换硬编码的样式类：将字符串替换为 `DIALOG_STYLES.*`
3. 测试样式效果：确保视觉效果与其他对话框一致
4. 清理冗余代码：移除重复的样式定义

这样可以确保整个应用的对话框组件保持统一和专业的外观！
# 通用表单弹窗解耦方案

> **核心模式：** `useDialogForm` Hook + `DialogFormUI` 组件 = 完全解耦的表单弹窗解决方案

## 📋 目录

- [设计目标](#设计目标)
- [架构设计](#架构设计)
- [API 文档](#api-文档)
- [使用指南](#使用指南)
- [最佳实践](#最佳实践)
- [迁移指南](#迁移指南)

## 🎯 设计目标

### 核心原则

| 原则                  | 说明                                 | 收益                                |
| --------------------- | ------------------------------------ | ----------------------------------- |
| **🧠 逻辑与 UI 解耦** | 表单逻辑封装为 Hook，UI 仅作为展示层 | 代码更清晰，职责明确                |
| **🔄 逻辑可复用**     | Hook 可在不同 UI 容器中使用          | 支持 Dialog、Drawer、Sheet 等       |
| **🎨 UI 可替换**      | UI 层接收标准化 props                | 可按项目视觉自由定制                |
| **🧩 高扩展性**       | 支持复杂业务场景                     | 自定义行为、联动、多层弹窗          |
| **🧱 类型安全**       | 完整的 TypeScript 支持               | 保持 zod + react-hook-form 类型推导 |

### 解决的问题

- ❌ **当前问题：** 表单逻辑与 UI 耦合严重，难以复用
- ❌ **当前问题：** 相似表单重复编写相同逻辑
- ❌ **当前问题：** UI 样式调整影响业务逻辑
- ❌ **当前问题：** 测试困难，无法单独测试逻辑

- ✅ **解决方案：** 逻辑层与展示层完全分离
- ✅ **解决方案：** 标准化的 Hook 模式
- ✅ **解决方案：** 可替换的 UI 组件
- ✅ **解决方案：** 独立的逻辑测试

## 🏗️ 架构设计

### 整体架构

```mermaid
graph TB
    A[业务组件] --> B[useDialogForm Hook]
    A --> C[DialogFormUI 组件]
    B --> D[表单逻辑层]
    C --> E[UI 展示层]
    D --> F[react-hook-form]
    D --> G[zod 校验]
    D --> H[toast 提示]
    E --> I[Dialog 组件]
    E --> J[Form 组件]
```

### 🧠 逻辑层：useDialogForm Hook

**职责范围：**

- ✅ 表单初始化与校验
- ✅ 提交流程与 loading 状态管理
- ✅ 错误处理与 toast 提示
- ✅ 外部控制接口（关闭、重置、报错）
- ✅ 表单状态同步与依赖更新
  **Hook 实现：**

```typescript
import { useState, useCallback, useEffect } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { z, ZodTypeAny } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";

export interface UseDialogFormOptions<TSchema extends ZodTypeAny> {
  /** zod 校验 schema */
  schema: TSchema;
  /** 表单默认值 */
  defaultValues: z.infer<TSchema>;
  /**
   * 表单提交处理函数
   * @param data 表单数据
   * @param helpers 辅助方法集合
   */
  onSubmit: (
    data: z.infer<TSchema>,
    helpers: {
      toast: ReturnType<typeof useToast>;
      close: () => void;
      setError: UseFormReturn<z.infer<TSchema>>["setError"];
      reset: UseFormReturn<z.infer<TSchema>>["reset"];
    },
  ) => Promise<void>;
  /** 依赖数组，用于重置表单 */
  deps?: any[];
}

export interface UseDialogFormReturn<TSchema extends ZodTypeAny> {
  /** react-hook-form 实例 */
  form: UseFormReturn<z.infer<TSchema>>;
  /** 处理后的提交函数 */
  handleSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  /** 加载状态 */
  isLoading: boolean;
  /** toast 实例 */
  toast: ReturnType<typeof useToast>;
  /** 重置表单到初始状态 */
  resetForm: () => void;
}

export function useDialogForm<TSchema extends ZodTypeAny>(
  options: UseDialogFormOptions<TSchema>,
): UseDialogFormReturn<TSchema> {
  const { schema, defaultValues, onSubmit, deps = [] } = options;

  const form = useForm<z.infer<TSchema>>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onChange", // 实时校验提升用户体验
  });

  const toast = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // 重置表单的稳定引用
  const resetForm = useCallback(() => {
    form.reset(defaultValues);
  }, [form, defaultValues]);

  // 依赖变化时重置表单
  useEffect(() => {
    resetForm();
  }, deps);

  const handleSubmit = form.handleSubmit(async (data) => {
    if (isLoading) return; // 防止重复提交

    setIsLoading(true);
    try {
      await onSubmit(data, {
        toast,
        setError: form.setError,
        reset: form.reset,
        close: resetForm,
      });
    } catch (error) {
      console.error("Form submission error:", error);
      toast.error("提交失败，请重试");
    } finally {
      setIsLoading(false);
    }
  });

  return {
    form,
    handleSubmit,
    isLoading,
    toast,
    resetForm,
  };
}
```

### 🎨 UI 层：DialogFormUI 组件

**职责范围：**

- ✅ 渲染 Dialog 结构与样式
- ✅ 处理弹窗开关状态
- ✅ 提供标准化的表单容器
- ✅ 统一的按钮布局与交互
  **组件实现：**

```typescript
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Check, X } from "lucide-react";
import { Form } from "@/components/ui/form";
import type { UseFormReturn } from "react-hook-form";
import React from "react";
import { cn } from "@/lib/utils";

export interface DialogFormUIProps {
  /** 弹窗标题 */
  title: string;
  /** 弹窗开关状态 */
  open: boolean;
  /** 弹窗状态改变回调 */
  onOpenChange: (open: boolean) => void;
  /** react-hook-form 实例 */
  form: UseFormReturn<any>;
  /** 加载状态 */
  isLoading?: boolean;
  /** 表单提交回调 */
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  /** 表单内容 */
  children: React.ReactNode;
  /** 自定义样式类名 */
  classNames?: {
    content?: string;
    header?: string;
    body?: string;
    footer?: string;
  };
  /** 自定义按钮文本 */
  buttonText?: {
    submit?: string;
    cancel?: string;
  };
  /** 是否禁用取消按钮 */
  disableCancel?: boolean;
}

export function DialogFormUI({
  title,
  open,
  onOpenChange,
  form,
  isLoading = false,
  onSubmit,
  children,
  classNames,
  buttonText = { submit: "确定", cancel: "取消" },
  disableCancel = false,
}: DialogFormUIProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(
        "bg-card gap-0 p-0 flex flex-col max-w-[500px]",
        classNames?.content
      )}>
        <DialogHeader className={cn(
          "border-b px-5 py-4",
          classNames?.header
        )}>
          <DialogTitle className="text-sm font-medium">{title}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={onSubmit} className="contents">
            <div className={cn(
              "p-5 flex flex-col gap-6 border-b",
              classNames?.body
            )}>
              {children}
            </div>

            <DialogFooter className={cn(
              "gap-3 px-5 py-3",
              classNames?.footer
            )}>
              <Button
                color="primary"
                disabled={isLoading}
                size="sm"
                type="submit"
                className="w-[70px] gap-1.5 rounded-lg text-xs"
              >
                {isLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                {buttonText.submit}
              </Button>

              {!disableCancel && (
                <DialogClose asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isLoading}
                    className="w-[70px] gap-1.5 rounded-lg text-xs"
                  >
                    <X size={16} />
                    {buttonText.cancel}
                  </Button>
                </DialogClose>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
```

## 📚 API 文档

### useDialogForm Hook

#### 类型定义

```typescript
interface UseDialogFormOptions<TSchema extends ZodTypeAny> {
  schema: TSchema;
  defaultValues: z.infer<TSchema>;
  onSubmit: (data: z.infer<TSchema>, helpers: SubmitHelpers) => Promise<void>;
  deps?: any[];
}

interface SubmitHelpers {
  toast: ReturnType<typeof useToast>;
  close: () => void;
  setError: UseFormReturn["setError"];
  reset: UseFormReturn["reset"];
}
```

#### 参数说明

| 参数            | 类型               | 必填 | 说明                     |
| --------------- | ------------------ | ---- | ------------------------ |
| `schema`        | `ZodSchema`        | ✅   | zod 校验模式             |
| `defaultValues` | `z.infer<TSchema>` | ✅   | 表单默认值               |
| `onSubmit`      | `Function`         | ✅   | 提交处理函数             |
| `deps`          | `any[]`            | ❌   | 依赖数组，变化时重置表单 |

#### 返回值

| 属性           | 类型            | 说明                 |
| -------------- | --------------- | -------------------- |
| `form`         | `UseFormReturn` | react-hook-form 实例 |
| `handleSubmit` | `Function`      | 处理后的提交函数     |
| `isLoading`    | `boolean`       | 加载状态             |
| `toast`        | `Object`        | toast 实例           |
| `resetForm`    | `Function`      | 重置表单函数         |

### DialogFormUI 组件

#### Props 说明

| 属性            | 类型            | 必填 | 默认值                             | 说明         |
| --------------- | --------------- | ---- | ---------------------------------- | ------------ |
| `title`         | `string`        | ✅   | -                                  | 弹窗标题     |
| `open`          | `boolean`       | ✅   | -                                  | 弹窗开关状态 |
| `onOpenChange`  | `Function`      | ✅   | -                                  | 状态改变回调 |
| `form`          | `UseFormReturn` | ✅   | -                                  | 表单实例     |
| `isLoading`     | `boolean`       | ❌   | `false`                            | 加载状态     |
| `onSubmit`      | `Function`      | ✅   | -                                  | 提交回调     |
| `children`      | `ReactNode`     | ✅   | -                                  | 表单内容     |
| `classNames`    | `Object`        | ❌   | -                                  | 自定义样式   |
| `buttonText`    | `Object`        | ❌   | `{submit: "确定", cancel: "取消"}` | 按钮文本     |
| `disableCancel` | `boolean`       | ❌   | `false`                            | 禁用取消按钮 |

## 🚀 使用指南

### 基础用法

```typescript
import { z } from "zod";
import { useDialogForm } from "@/hooks/use-dialog-form";
import { DialogFormUI } from "@/components/dialog/form-dialog/dialog-form-ui";
import { FormInput, FormCombobox } from "@/components/forms";
import { createCharacterAction } from "@/actions/character";

// 1. 定义校验 schema
const createCharacterSchema = z.object({
  name: z.string().min(1, "请输入角色名"),
  type: z.string().optional(),
});

type CreateCharacterData = z.infer<typeof createCharacterSchema>;

// 2. 创建表单弹窗组件
export function CreateCharacterDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // 3. 使用 Hook 管理表单逻辑
  const { form, handleSubmit, isLoading } = useDialogForm({
    schema: createCharacterSchema,
    defaultValues: { name: "", type: undefined },
    async onSubmit(data, { toast, close, setError, reset }) {
      try {
        const res = await createCharacterAction(data);

        if (res.success) {
          toast.success("角色创建成功");
          reset(); // 重置表单
          onOpenChange(false); // 关闭弹窗
        } else if (res.errors) {
          // 设置字段错误
          Object.entries(res.errors).forEach(([key, value]) =>
            setError(key as keyof CreateCharacterData, { message: value })
          );
        } else {
          toast.error(res.message || "创建失败");
        }
      } catch (error) {
        toast.error("网络错误，请重试");
      }
    },
  });

  // 4. 渲染 UI
  return (
    <DialogFormUI
      title="新建角色"
      open={open}
      onOpenChange={onOpenChange}
      form={form}
      isLoading={isLoading}
      onSubmit={handleSubmit}
    >
      <FormInput
        name="name"
        label="角色名"
        control={form.control}
        placeholder="请输入角色名"
      />
      <FormCombobox
        name="type"
        label="角色类型"
        control={form.control}
        options={typeOptions}
        placeholder="请选择角色类型"
      />
    </DialogFormUI>
  );
}
```

### 高级用法

#### 1. 依赖重置

```typescript
const { form, handleSubmit, isLoading } = useDialogForm({
  schema: editCharacterSchema,
  defaultValues: character
    ? {
        name: character.name,
        type: character.type,
      }
    : { name: "", type: "" },
  deps: [character?.id], // 当 character 变化时重置表单
  onSubmit: async (data, helpers) => {
    // 提交逻辑
  },
});
```

#### 2. 自定义样式

```typescript
<DialogFormUI
  title="编辑角色"
  open={open}
  onOpenChange={onOpenChange}
  form={form}
  isLoading={isLoading}
  onSubmit={handleSubmit}
  classNames={{
    content: "max-w-[600px]",
    body: "p-6 gap-8",
    footer: "px-6 py-4",
  }}
  buttonText={{
    submit: "保存",
    cancel: "放弃",
  }}
>
  {/* 表单内容 */}
</DialogFormUI>
```

#### 3. 复杂表单联动

```typescript
const { form, handleSubmit, isLoading } = useDialogForm({
  schema: complexSchema,
  defaultValues,
  onSubmit: async (data, { toast, close, setError }) => {
    // 复杂提交逻辑
    const step1Result = await step1Action(data.step1);
    if (!step1Result.success) {
      setError("step1", { message: step1Result.message });
      return;
    }

    const step2Result = await step2Action({
      ...data.step2,
      step1Id: step1Result.data.id,
    });

    if (step2Result.success) {
      toast.success("操作成功");
      close();
    } else {
      toast.error(step2Result.message);
    }
  },
});

// 监听字段变化
const watchType = form.watch("type");
useEffect(() => {
  if (watchType === "special") {
    form.setValue("category", "premium");
  }
}, [watchType, form]);
```

### 在其他 UI 容器中使用

Hook 设计为容器无关，可以在任何 UI 容器中使用：

```typescript
// 在 Drawer 中使用
function EditUserDrawer() {
  const { form, handleSubmit, isLoading } = useDialogForm({
    // ... 相同的配置
  });

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <Form {...form}>
          <form onSubmit={handleSubmit}>
            {/* 表单内容 */}
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}

// 在 Card 中使用
function InlineEditForm() {
  const { form, handleSubmit, isLoading } = useDialogForm({
    // ... 相同的配置
  });

  return (
    <Card>
      <Form {...form}>
        <form onSubmit={handleSubmit}>
          {/* 表单内容 */}
        </form>
      </Form>
    </Card>
  );
}
```

## 💡 最佳实践

### 1. 表单校验

```typescript
// ✅ 推荐：使用 zod 进行严格校验
const userSchema = z.object({
  name: z.string().min(1, "姓名不能为空").max(50, "姓名不能超过50个字符"),
  email: z.string().email("请输入有效的邮箱地址"),
  age: z.number().min(18, "年龄不能小于18岁").max(120, "年龄不能超过120岁"),
});

// ❌ 避免：在组件中写校验逻辑
```

### 2. 错误处理

```typescript
// ✅ 推荐：统一的错误处理模式
async onSubmit(data, { toast, setError }) {
  try {
    const result = await submitAction(data);

    if (!result.success) {
      if (result.fieldErrors) {
        // 字段级错误
        Object.entries(result.fieldErrors).forEach(([key, message]) =>
          setError(key as any, { message })
        );
      } else {
        // 全局错误
        toast.error(result.message || "操作失败");
      }
      return;
    }

    toast.success("操作成功");
    close();
  } catch (error) {
    toast.error("网络错误，请重试");
  }
}
```

### 3. 性能优化

```typescript
// ✅ 推荐：使用 useMemo 优化选项数据
const typeOptions = useMemo(
  () => types.map((type) => ({ label: type.name, value: type.id })),
  [types],
);

// ✅ 推荐：使用 useCallback 优化回调函数
const handleSuccess = useCallback(() => {
  onSuccess?.();
  refetch();
}, [onSuccess, refetch]);
```

### 4. 类型安全

```typescript
// ✅ 推荐：完整的类型定义
type CreateUserData = z.infer<typeof createUserSchema>;

interface CreateUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (user: User) => void;
}

// ✅ 推荐：使用泛型增强类型安全
const { form } = useDialogForm<typeof createUserSchema>({
  schema: createUserSchema,
  defaultValues: { name: "", email: "" },
  onSubmit: async (data: CreateUserData, helpers) => {
    // data 类型自动推导
  },
});
```

### 5. 测试策略

```typescript
// ✅ 推荐：分离测试逻辑和 UI
describe("useDialogForm", () => {
  it("should handle form submission", async () => {
    const onSubmit = jest.fn();
    const { result } = renderHook(() => useDialogForm({
      schema: testSchema,
      defaultValues: { name: "" },
      onSubmit,
    }));

    // 测试逻辑
  });
});

describe("DialogFormUI", () => {
  it("should render correctly", () => {
    render(<DialogFormUI {...mockProps} />);
    // 测试 UI
  });
});
```

## 📦 迁移指南

### 从现有表单弹窗迁移

#### 步骤 1：识别现有模式

现有代码模式：

```typescript
// ❌ 旧模式：逻辑与 UI 耦合
function OldCreateDialog() {
  const [isLoading, setIsLoading] = useState(false);
  const form = useForm({ ... });

  const handleSubmit = async (data) => {
    setIsLoading(true);
    // 提交逻辑
    setIsLoading(false);
  };

  return (
    <Dialog>
      {/* UI 代码 */}
    </Dialog>
  );
}
```

#### 步骤 2：提取逻辑到 Hook

```typescript
// ✅ 新模式：使用 useDialogForm
function NewCreateDialog() {
  const { form, handleSubmit, isLoading } = useDialogForm({
    schema: createSchema,
    defaultValues: { ... },
    onSubmit: async (data, helpers) => {
      // 提取的提交逻辑
    },
  });

  return (
    <DialogFormUI
      form={form}
      handleSubmit={handleSubmit}
      isLoading={isLoading}
      // ... 其他 props
    >
      {/* 表单内容 */}
    </DialogFormUI>
  );
}
```

#### 步骤 3：批量迁移清单

- [ ] 识别所有表单弹窗组件
- [ ] 提取 zod schema
- [ ] 迁移表单逻辑到 useDialogForm
- [ ] 替换 UI 为 DialogFormUI
- [ ] 更新单元测试
- [ ] 验证功能完整性

### 渐进式迁移策略

1. **新功能优先**：所有新的表单弹窗使用新模式
2. **重构时迁移**：在修改现有功能时顺便迁移
3. **批量迁移**：集中时间迁移相似的表单弹窗

## 🎯 优势总结

### 架构层面

| 组件              | 职责           | 优势                                        | 应用场景                    |
| ----------------- | -------------- | ------------------------------------------- | --------------------------- |
| **useDialogForm** | 表单逻辑封装   | ✅ 逻辑复用<br/>✅ 易于测试<br/>✅ 类型安全 | Dialog、Drawer、Sheet、Card |
| **DialogFormUI**  | UI 结构渲染    | ✅ 视觉一致<br/>✅ 可定制化<br/>✅ 响应式   | 标准表单弹窗                |
| **业务组件**      | 逻辑与展示组合 | ✅ 业务聚合<br/>✅ 自由扩展<br/>✅ 清晰职责 | 具体业务场景                |

### 开发效率

- 🚀 **快速开发**：标准化模式减少重复代码
- 🔧 **易于维护**：逻辑与 UI 分离便于修改
- 🧪 **便于测试**：独立的逻辑层可单独测试
- 📚 **学习成本低**：统一的使用模式

### 代码质量

- ✅ **类型安全**：完整的 TypeScript 支持
- ✅ **性能优化**：合理的重渲染控制
- ✅ **错误处理**：统一的错误处理模式
- ✅ **用户体验**：一致的交互体验

---

## 📁 文件结构

本解决方案包含以下文件：

```
form-dialog/
├── readme.md           # 📚 本文档 - 详细设计说明
├── index.ts            # 📦 导出模块
├── use-dialog-form.tsx # 🧠 Hook 逻辑实现
├── dialog-form-ui.tsx  # 🎨 UI 组件实现
├── example.tsx         # 💡 使用示例
└── tests.md           # 🧪 测试用例
```

## 🚀 快速开始

1. **导入组件**：

   ```typescript
   import {
     useDialogForm,
     DialogFormUI,
   } from "@/components/dialog/form-dialog";
   ```

2. **定义 Schema**：

   ```typescript
   const schema = z.object({
     name: z.string().min(1, "请输入名称"),
   });
   ```

3. **使用 Hook**：

   ```typescript
   const { form, handleSubmit, isLoading } = useDialogForm({
     schema,
     defaultValues: { name: "" },
     onSubmit: async (data, helpers) => {
       // 提交逻辑
     },
   });
   ```

4. **渲染 UI**：
   ```typescript
   <DialogFormUI
     title="表单标题"
     open={open}
     onOpenChange={setOpen}
     form={form}
     isLoading={isLoading}
     onSubmit={handleSubmit}
   >
     {/* 表单字段 */}
   </DialogFormUI>
   ```

## 🔄 版本历史

- **v1.0.0** - 初始设计文档
- **v1.1.0** - 添加完整 TypeScript 类型定义
- **v1.2.0** - 增强错误处理和性能优化
- **v1.3.0** - 添加实现文件和示例代码

---

_更新时间：2025-10-31_  
_维护者：Frontend Team_

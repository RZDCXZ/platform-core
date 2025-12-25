"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { BrainCircuit, Layers, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  TableAction,
  TableActions,
  UpdateFieldDto,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { Project } from "@/features/aiot/project";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteProjectAction, updateProjectAction } from "./action";
import { editProjectSchema } from "./schema";
import { useProject } from "./use-project";

const columnHelper = createColumnHelper<Project>();

const getUserDisplayName = (user: {
  id: string;
  nickname?: string | null;
  email?: string | null;
}) => {
  if (user.nickname) return user.nickname;
  if (user.email) return user.email;
  return user.id.slice(-6);
};

export const useProjectColumns = () => {
  const { projects, allPartnerUsers } = useProject();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();
  const router = useRouter();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleDelete = async (project: Project) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除项目 <b>{project.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteProjectAction(project.id);
          if (response.success) {
            toaster.success("项目删除成功");
          } else {
            toaster.error(response.message || "项目删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const handleUpdateProject = async ({
    rowIndex,
    columnId,
    value,
  }: UpdateFieldDto) => {
    const project = projects[rowIndex];
    // 清除当前字段的错误
    setFieldErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[`${rowIndex}-${columnId}`];
      return newErrors;
    });
    try {
      const response = await updateProjectAction(project.id, {
        [columnId]: value,
      });
      if (response.success) {
        toaster.success("项目列表更新成功");
      } else {
        if (response.errors) {
          // 设置字段特定的错误
          const fieldKey = `${rowIndex}-${columnId}`;
          const fieldError = response.errors[columnId];
          if (fieldError) {
            setFieldErrors((prev) => ({
              ...prev,
              [fieldKey]: fieldError,
            }));
          } else {
            toaster.error(response.message || "项目列表更新失败");
          }
        } else {
          toaster.error(response.message || "项目列表更新失败");
        }
      }
    } catch {
      toaster.error("更新失败，请重试");
    }
  };

  return [
    columnHelper.accessor("shortId", {
      header: "短ID",
      meta: {
        fixed: "left",
      },
      maxSize: 80,
      cell: ({ row }) => (
        <div className="font-mono">{row.original.shortId}</div>
      ),
    }),

    columnHelper.accessor("name", {
      id: "name",
      header: "项目名称",
      meta: { inlineEditing: true },
      maxSize: 480,
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editProjectSchema.shape.name}
          table={table}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
          updateField={handleUpdateProject}
          value={cell.getValue()}
          fieldError={fieldErrors[`${row.index}-name`]}
        />
      ),
    }),

    columnHelper.accessor("owner", {
      header: "创建者",
      cell: ({ row }) => {
        const owner = row.original.owner;
        if (!owner) return "--";
        if (typeof owner === "string") return owner;
        return getUserDisplayName(owner);
      },
    }),

    columnHelper.accessor("collaborators", {
      id: "collaborators",
      header: "协作者",
      size: 400,
      meta: { inlineEditing: true },
      cell: ({ row, table }) => {
        const collaborators = row.original.collaborators ?? [];

        // 创建用户ID到用户信息的映射（用于显示所有协作者的昵称）
        const allUserMap = new Map(allPartnerUsers.map((u) => [u.id, u]));

        // 构建选项：使用当前partner下的用户
        const optionsWithSearch = allPartnerUsers.map((u) => {
          // label包含昵称和邮箱（用空格分隔），用于搜索功能
          const label = getUserDisplayName(u);
          return {
            value: u.id,
            label,
          };
        });

        return (
          <EditableCellCombobox
            columnId="collaborators"
            editorProps={{
              options: optionsWithSearch,
              classNames: "w-full text-sm",
              placeholder: "请选择协作者",
              multiple: true,
              searchAble: true,
              allowClear: true,
              getLabelByValue: (value: string) => {
                // 优先从所有partner用户中查找，如果找不到才返回id
                const user = allUserMap.get(value);
                if (!user) return value;
                // 只展示昵称，不展示邮箱
                return getUserDisplayName(user);
              },
              renderOption: (option) => {
                const user = allUserMap.get(String(option.value));
                if (!user) return <span>{option.label}</span>;
                const nickname = user.nickname || "";
                const email = user.email || "";
                if (nickname && email) {
                  return (
                    <span className="flex-1 truncate text-left">
                      {nickname}
                      <span className="text-foreground/40">（{email}）</span>
                    </span>
                  );
                }
                return (
                  <span className="flex-1 truncate text-left">
                    {getUserDisplayName(user)}
                  </span>
                );
              },
            }}
            rowIndex={row.index}
            schema={editProjectSchema.shape.collaborators}
            table={table}
            updateField={handleUpdateProject}
            value={collaborators}
          />
        );
      },
    }),

    columnHelper.accessor("key", {
      header: "项目KEY",
      size: 300,
      cell: ({ row }) => row.original.key || "--",
    }),

    columnHelper.accessor("id", {
      header: "项目ID",
      size: 220,
      cell: ({ row }) => <span className="font-mono">{row.original.id}</span>,
    }),

    columnHelper.accessor("data", {
      id: "data",
      header: "DATA",
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="data"
          rowIndex={row.index}
          schema={editProjectSchema.shape.data}
          title={`项目"${row.original.name}"的DATA`}
          table={table}
          updateField={handleUpdateProject}
          value={getValue()}
          editorProps={{ className: "font-mono" }}
        />
      ),
    }),

    columnHelper.accessor("createAt", {
      header: "创建时间",
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),

    columnHelper.accessor("updateAt", {
      header: "更新时间",
      cell: ({ row }) =>
        row.original?.updateAt ? ymdhms(row.original.updateAt) : "--",
    }),

    // 操作列
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<Project>[] = [
          {
            type: "button",
            label: "查看设备",
            icon: Layers,
            handler: (project: Project) => {
              router.push(`/aiot/project/${project.id}/gear`);
            },
          },
          {
            type: "button",
            label: "查看agents",
            icon: BrainCircuit,
            handler: (project: Project) => {
              router.push(`/aiot/project/${project.id}/agents`);
            },
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            permissions: [permissions.aiot.project.delete],
            handler: handleDelete,
            className: "text-error/70! hover:bg-error/5!",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};

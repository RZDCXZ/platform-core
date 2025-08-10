import { useMemo } from "react";

import { ColumnDef, displayColumnDefOptions, TableColumnConfig } from "./types";

/**
 * 根据测量的列宽和配置计算最终列宽
 * @param columns 列配置数组
 * @param measuredWidths 测量的列宽数组
 * @param containerWidth 容器宽度
 * @returns 计算后的列宽映射
 */
export function calculateColumnWidths<TData>(
  columns: ColumnDef<TData>[],
  measuredWidths: number[],
  containerWidth: number,
): Record<string, number> {
  const calculatedWidths: Record<string, number> = {};
  let totalWidth = 0;

  // 第一步：应用 size/min/max 约束
  columns.forEach((column, index) => {
    const columnId = column.id || `col-${index}`;
    const naturalWidth = measuredWidths[index] || 0;

    let width = naturalWidth;

    // 如果设置了固定 size，使用 size
    if (column.size && typeof column.size === "number") {
      width = column.size;
    }

    // 应用 min/max 约束
    if (column.minSize && width < column.minSize) {
      width = column.minSize;
    }
    if (column.maxSize && width > column.maxSize) {
      width = column.maxSize;
    }

    calculatedWidths[columnId] = width;
    totalWidth += width;
  });

  // 第二步：如果约束后的总宽度小于容器宽度，根据 grow 分配剩余空间
  if (totalWidth < containerWidth) {
    const remainingWidth = containerWidth - totalWidth;

    // 收集有 grow 属性的列
    const growColumns: Array<{
      id: string;
      grow: number | boolean;
      currentWidth: number;
    }> = [];

    columns.forEach((column, index) => {
      // grow 为 true、数字且大于0，或者 false/0（当没有其他grow列时需要处理）
      if (
        column.grow === true ||
        (typeof column.grow === "number" && column.grow > 0)
      ) {
        const columnId = column.id || `col-${index}`;
        growColumns.push({
          id: columnId,
          grow: column.grow,
          currentWidth: calculatedWidths[columnId] || 0,
        });
      }
    });

    // 分配剩余宽度
    if (growColumns.length > 0 && remainingWidth > 0) {
      // 分离 true 和数字类型的 grow 列
      const trueGrowColumns = growColumns.filter((col) => col.grow === true);
      const numberGrowColumns = growColumns.filter(
        (col) => typeof col.grow === "number",
      );

      // 计算数字类型 grow 的总和和总实际宽度
      const totalNumberGrow = numberGrowColumns.reduce(
        (sum, col) => sum + (col.grow as number),
        0,
      );
      const totalTrueWidth = trueGrowColumns.reduce(
        (sum, col) => sum + col.currentWidth,
        0,
      );

      // 将 true 类型的 grow 转换为等效的数字
      // true 的权重 = (true列总实际宽度 / 数字列总权重) 如果有数字列的话
      let trueGrowEquivalent = 0;
      if (totalNumberGrow > 0 && totalTrueWidth > 0) {
        trueGrowEquivalent = totalTrueWidth / totalNumberGrow;
      } else if (trueGrowColumns.length > 0) {
        // 如果只有 true 列，按实际宽度比例分配
        trueGrowEquivalent = 1;
      }

      // 计算总权重
      const totalGrow =
        totalNumberGrow + trueGrowColumns.length * trueGrowEquivalent;

      if (totalGrow > 0) {
        let distributedWidth = 0;

        // 分配给数字类型的 grow 列
        numberGrowColumns.forEach((col) => {
          const additionalWidth = Math.floor(
            (remainingWidth * (col.grow as number)) / totalGrow,
          );
          calculatedWidths[col.id] = col.currentWidth + additionalWidth;
          distributedWidth += additionalWidth;
        });

        // 分配给 true 类型的 grow 列
        if (trueGrowColumns.length > 0) {
          if (totalNumberGrow > 0) {
            // 有数字列时，true 列按其实际宽度比例分配
            trueGrowColumns.forEach((col) => {
              const growWeight =
                (col.currentWidth / totalTrueWidth) * trueGrowEquivalent;
              const additionalWidth = Math.floor(
                (remainingWidth * growWeight) / totalGrow,
              );
              calculatedWidths[col.id] = col.currentWidth + additionalWidth;
              distributedWidth += additionalWidth;
            });
          } else {
            // 只有 true 列时，按实际宽度比例分配
            trueGrowColumns.forEach((col) => {
              const growWeight = col.currentWidth / totalTrueWidth;
              const additionalWidth = Math.floor(remainingWidth * growWeight);
              calculatedWidths[col.id] = col.currentWidth + additionalWidth;
              distributedWidth += additionalWidth;
            });
          }
        }

        // 将因为 floor 产生的剩余宽度分配给最后一个 grow 列
        const lastGrowColumn = growColumns[growColumns.length - 1];
        if (lastGrowColumn) {
          const leftover = remainingWidth - distributedWidth;
          calculatedWidths[lastGrowColumn.id] += leftover;
        }
      }
    } else if (remainingWidth > 0) {
      // 如果没有 grow 列，将剩余宽度分配给最后一列
      const lastColumnIndex = columns.length - 1;
      if (lastColumnIndex >= 0) {
        const lastColumnId =
          columns[lastColumnIndex].id || `col-${lastColumnIndex}`;
        calculatedWidths[lastColumnId] += remainingWidth;
      }
    }
  }

  return calculatedWidths;
}

/**
 * Hook：合并列配置（默认配置、预设配置、用户配置）
 * @param columns 用户提供的列配置
 * @param defaultColumn 默认列配置
 * @returns 合并后的列配置
 */
export function useTableColumnWidths<TData>(
  columns: ColumnDef<TData>[],
  defaultColumn?: TableColumnConfig,
) {
  return useMemo(() => {
    return columns.map((column) => {
      // 获取预设配置
      const columnId = column.id || "";
      const preset = displayColumnDefOptions[columnId];

      // 合并顺序：defaultColumn -> preset -> column
      return {
        ...defaultColumn,
        ...preset,
        ...column,
      } as ColumnDef<TData>;
    });
  }, [columns, defaultColumn]);
}

export function calculatePagination({
  pageSize,
  currentPage,
  total,
  maxVisiblePages = 7,
}: {
  pageSize: number;
  currentPage: number;
  total: number;
  maxVisiblePages?: number;
}): { totalPages: number; visiblePages: (number | string)[] } {
  // 计算总页数
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= maxVisiblePages) {
    // 如果总页数小于等于最大可见页数，直接返回全部页码
    return {
      totalPages,
      visiblePages: Array.from({ length: totalPages }, (_, i) => i + 1),
    };
  }

  const visiblePages = [];
  const sidePages = 2; // 当前页前后显示的页码数量
  const actualCurrentPage = currentPage + 1; // 和table联动，table index从0开始，而实际页码从1开始

  // 首页和末页
  visiblePages.push(1);

  // 添加左侧省略号
  if (actualCurrentPage > sidePages + 2) {
    visiblePages.push("...");
  }

  // 当前页附近的页码
  const start = Math.max(2, actualCurrentPage - sidePages);
  const end = Math.min(totalPages - 1, actualCurrentPage + sidePages);
  // 如果是最后几页，往前多显示对页页数
  const actualStart =
    end - start < sidePages * 2 && end === totalPages - 1
      ? end - sidePages * 2
      : start;
  // 如果是最开始几页，往后多显示对页页数
  const actualEnd =
    end - start < sidePages * 2 && start === 2 ? start + sidePages * 2 : end;

  for (let i = actualStart; i <= actualEnd; i++) {
    visiblePages.push(i);
  }

  // 添加右侧省略号
  if (actualCurrentPage < totalPages - sidePages - 1) {
    visiblePages.push("...");
  }

  // 添加末页
  visiblePages.push(totalPages);

  return {
    totalPages,
    visiblePages,
  };
}

export function toLimitOffset(
  pageIndex: number,
  pageSize: number,
): { limit: number; offset: number } {
  if (pageIndex < 1 || pageSize < 1) {
    throw new Error("pageIndex 和 pageSize 必须是大于 0 的正整数");
  }

  const limit = pageSize;
  const offset = (pageIndex - 1) * pageSize;
  return {
    limit,
    offset,
  };
}

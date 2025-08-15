type Filter = { [key: string]: any };

export const sortFilterByIndex = (
  filter: Filter,
  indexOrder: string[],
): Filter => {
  const sortedFilter: Filter = {};
  const otherFields: Filter = {};

  // 将 indexOrder 中的字段按顺序添加到 sortedFilter 中
  indexOrder.forEach((key) => {
    if (key in filter) {
      sortedFilter[key] = filter[key];
    }
  });

  // 将其他字段添加到 otherFields 中
  for (const key in filter) {
    if (
      Object.prototype.hasOwnProperty.call(filter, key) &&
      !indexOrder.includes(key)
    ) {
      otherFields[key] = filter[key];
    }
  }

  // 将其他字段添加到 sortedFilter 的末尾
  return {
    ...sortedFilter,
    ...otherFields,
  };
};

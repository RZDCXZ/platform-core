export interface TreeData {
  id: string;
  name: string;
  children?: TreeData[] | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这个 data 用来存储额外的数据，格式随意
  data?: Record<string, any>;
}

export interface NodeToolbarProps<T> {
  node: T;
}

export interface TreeData {
  id: string;
  name: string;
  children?: TreeData[] | null;

  data?: Record<string, any>;
}

export interface NodeToolbarProps<T> {
  node: T;
}

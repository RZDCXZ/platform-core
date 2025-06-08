import type { SortingState } from "@/components/data-table";

export const SORTING_DESC: SortingState = [
  {
    id: "createAt",
    desc: true,
  },
];
export const SORTING_ASC: SortingState = [
  {
    id: "createAt",
    desc: false,
  },
];
export const PAGE_SIZE = 10;

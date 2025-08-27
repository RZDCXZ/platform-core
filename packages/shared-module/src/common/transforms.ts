import { TransformFnParams } from "class-transformer";

/**
 * Transform value to array if not already an array
 * Returns undefined if value is null or undefined
 * @param params - Transform function parameters
 * @returns Array or undefined
 */
export const toArray = ({ value }: TransformFnParams): any[] | undefined => {
  if (value === undefined || value === null) return undefined;
  return Array.isArray(value) ? value : [value];
};

/**
 * Transform string value to boolean
 * Returns undefined if value is null or undefined
 * @param params - Transform function parameters
 * @returns Boolean or undefined
 */
export const toBoolean = ({
  value,
}: TransformFnParams): boolean | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    return value.toLowerCase() !== "false" && value !== "0" && value !== "";
  }
  return Boolean(value);
};

/**
 * Transform value to number
 * Returns undefined if value is null or undefined
 * @param params - Transform function parameters
 * @returns Number or undefined
 */
export const toNumber = ({ value }: TransformFnParams): number | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value === "number") return value;
  const num = Number(value);
  return isNaN(num) ? undefined : num;
};

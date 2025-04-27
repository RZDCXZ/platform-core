import { isMongoId } from 'class-validator';

export const validateMongoId: (rule: any, value: string) => Promise<void> = (rule, value) => {
  if (!value || isMongoId(value)) {
    return Promise.resolve();
  }
  return Promise.reject();
};

export const validateInteger: (rule: any, value: any) => Promise<void> = (rule, value) => {
  if (!value || value.every((val) => Number.isInteger(Number(val)))) {
    return Promise.resolve();
  }
  return Promise.reject();
};

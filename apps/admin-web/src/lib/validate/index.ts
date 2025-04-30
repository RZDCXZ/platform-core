import { isEmail, isMobilePhone, isMongoId } from 'class-validator';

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

export const validatePhone: (rule: any, value: string) => Promise<void> = (rule, value) => {
  if (!value || isMobilePhone(value)) {
    return Promise.resolve();
  }
  return Promise.reject();
};

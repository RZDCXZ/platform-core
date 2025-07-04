import { ListMiitLicensesRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * Api Error
 */
export const miitLicenseApiErrorMap: { [key: string]: { [key: string]: string } } = {
  MIIT_LICENSE_NOT_FOUND: {
    searchCriteria: 'MIIT许可证不存在，请重新输入',
  },
  CASTERROR: {
    _id: '请输入正确的MIIT许可证ID',
  },
  DUPLICATE: {
    imei: 'IMEI已存在',
    licenseNumber: '入网许可号已存在',
  },
};

/**
 * 获取MIIT许可证列表
 * @param req MIIT许可证列表请求参数
 * @returns
 */
export const useMIITLicensesList = (req: ListMiitLicensesRequest = {}) => {
  const [state, listMIITLicenses] = useQuery(pms.listMIITLicenses, req);
  return [state, listMIITLicenses] as const;
};

/**
 * 获取MIIT许可证详情
 * @param searchCriteria
 * @returns
 */
export const useMIITLicense = (searchCriteria: string) => {
  const [state, getMIITLicense] = useQuery(pms.getMIITLicense, { searchCriteria });
  return [state, getMIITLicense] as const;
};

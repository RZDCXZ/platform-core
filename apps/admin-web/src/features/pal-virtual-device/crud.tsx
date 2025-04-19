import { FamilyMemberRelationship, Gender, ListVirtualDevicesRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { getExpanVirtualDevices, listExpanVirtualDevices } from 'src/services';

/**
 * 获取设备列表
 * @param req 设备列表请求参数
 * @returns
 */
export const useVirtualDevicesList = (req: ListVirtualDevicesRequest = {}) => {
  const [state, listVirtualDevices] = useQuery(listExpanVirtualDevices, req);
  return [state, listVirtualDevices] as const;
};

/**
 * 获取设备详情
 * @param id
 * @returns
 */
export const useVirtualDevice = (id: string) => {
  const [state, getVirtualDevice] = useQuery(getExpanVirtualDevices, { virtualDeviceId: id });
  return [state, getVirtualDevice] as const;
};

export const genderUiList = [
  { value: Gender.MALE, text: '男' },
  { value: Gender.FEMALE, text: '女' },
  { value: Gender.UNKNOWN, text: '未知' },
];

export const toGenderText = (gender: Gender) => genderUiList.find((item) => item.value === gender)?.text;

export const BooleanUiList = [
  { value: true, text: '是' },
  { value: false, text: '否' },
];

export const getTextByValue = (value: string, list: { value: string; text: string }[]) => {
  const item = list.find((item) => item.value === value);
  return item ? item.text : '未知';
};
/**
 * 关系
 */
export const familyMemberRelationshipUiList = [
  { value: FamilyMemberRelationship.MOM, text: '妈妈' },
  { value: FamilyMemberRelationship.DAD, text: '爸爸' },
  { value: FamilyMemberRelationship.GRANDMA, text: '奶奶' },
  { value: FamilyMemberRelationship.GRANDPA, text: '爷爷' },
  { value: FamilyMemberRelationship.UNCLE, text: '叔叔' },
  { value: FamilyMemberRelationship.AUNTIE, text: '阿姨' },
  { value: FamilyMemberRelationship.SISTER, text: '姐姐' },
  { value: FamilyMemberRelationship.BROTHER, text: '哥哥' },
  { value: FamilyMemberRelationship.OTHER, text: '其他' },
];

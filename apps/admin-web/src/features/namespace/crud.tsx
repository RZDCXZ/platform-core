import {
  EmailTransporter,
  ListNamespacesRequest,
  Namespace,
  PhoneQuickAuthTransporter,
  SmsTransporter,
} from '@haivivi/auth-sdk-ts';
import { CascaderProps } from 'antd';
import { last } from 'lodash';

import { CORP_NS } from 'src/config';
import { useQuery } from 'src/lib/react-api';
import { auth } from 'src/services';

export type NamespaceTreeNode = Namespace & {
  children?: Namespace[];
};

export type NamespaceSelectProps = CascaderProps & {
  value?: string | string[];
  defaultValue?: string | string[];
  onChange?: (value: string | string[]) => void;
  parentScope: string[];
};

export function listToTree(nodes: Namespace[], parent?: string): any[] {
  return nodes
    .filter((node) => node?.parent === parent)
    .map((node) => ({
      id: node.id,
      text: node.key,

      // Tree
      key: node.ns,
      title: node.name,

      // CascaderSelect
      value: node.ns,

      children: listToTree(nodes, node.ns),
      disabled: false,
      selectable: true,
    }));
}

export function cascadeList(nodes: Namespace[], parent = '', depth = 0): any[] {
  return nodes
    .filter((node) => (depth === 0 ? node?.isScope : node?.parent === parent))
    .map((node) => ({
      id: node.id,
      text: node.key,
      key: node.ns,
      title: node.name,
      value: node.ns,
      children: listToTree(nodes, node.ns),
      disabled: false,
      selectable: true,
    }));
}

export const useNamespace = (ns: string) => {
  const [state, getNamespace] = useQuery(auth.getNamespace, { namespaceIdOrNs: ns });
  return [state, getNamespace] as const;
};

/**
 * Namespace Provider
 * 方便直接使用 namespace
 */
export const NamespaceProvider: React.FC<{
  ns: string;
  children: (namespace: Namespace | undefined) => any;
}> = ({ ns, children }) => {
  const [{ result }] = useNamespace(ns);
  return children(result);
};

/**
 * 获取分组列表
 * @param req 分组列表请求参数
 * @returns [apiState, listNamespaces]
 */
export const useNamespaceList = (req: ListNamespacesRequest) => {
  const [state, listNamespaces] = useQuery(auth.listNamespaces, req || {});
  return [state, listNamespaces] as const;
};
export const useSubNamespaceList = () => {
  const [{ result: namespaces = [] }] = useNamespaceList({});
  return namespaces.filter((ns) => ns.parent === CORP_NS);
};

export function toCascaderValue(val: string | string[], multiple = false) {
  if (!val) return [];
  if (multiple) return (val as string[]).map((val) => toCascaderValue(val as string));
  return (val as string).split('/');
}

export function fromCascaderValue(val: string[] | string[][], multiple = false) {
  if (multiple) return (val as string[][]).map((val) => fromCascaderValue(val as string[]));
  return last(val as string[]);
}

export const smsTransporterUiList = [
  { value: SmsTransporter.ALIYUN, text: '阿里云' },
  { value: SmsTransporter.VOLC, text: '火山云' },
];

export const toSmsTransporterText = (transporter: SmsTransporter) => {
  const item = smsTransporterUiList.find((item) => item.value === transporter);
  return item?.text || '';
};

export const emailTransporterUiList = [
  { value: EmailTransporter.NODEMAILER, text: 'Nodemailer' },
  { value: EmailTransporter.POSTMARK, text: 'Postmark' },
];

export const toEmailTransporterText = (transporter: EmailTransporter) => {
  const item = emailTransporterUiList.find((item) => item.value === transporter);
  return item?.text || '';
};

export const phoneQuickAuthUiList = [{ value: PhoneQuickAuthTransporter.JIGUANG, text: '极光认证' }];

export const toPhoneAuthTransporterText = (transporter: PhoneQuickAuthTransporter) => {
  const item = phoneQuickAuthUiList.find((item) => item.value === transporter);
  return item?.text || '';
};

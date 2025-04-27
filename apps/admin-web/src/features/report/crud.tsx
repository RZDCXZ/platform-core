import { ListReportsRequest, ReportStatus } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { listExpanReports, pal } from 'src/services';

/**
 * 获取设备列表
 * @param req 设备列表请求参数
 * @returns
 */
export const useReportsList = (req: ListReportsRequest = {}) => {
  const [state, listReports] = useQuery(listExpanReports, req);
  return [state, listReports] as const;
};

/**
 * 获取详情
 * @param id
 * @returns
 */
export const useReport = (id: string) => {
  const [state, getReport] = useQuery(pal.getReport, { reportId: id });
  return [state, getReport] as const;
};

/**
 * 状态
 */
export const reportStatusUiList = [
  { value: ReportStatus.CREATED, text: '已创建' },
  { value: ReportStatus.GENERATED, text: '已生成' },
  { value: ReportStatus.SKIPPED, text: '已忽略' },
  { value: ReportStatus.RELEASED, text: '已发布' },
];
export const toReportStatusText = (status: ReportStatus) =>
  reportStatusUiList.find((item) => item.value === status)?.text;
export const toReportStatusValue = (text: string) => reportStatusUiList.find((item) => item.text === text)?.value || '';
export const reportStatusTextList = reportStatusUiList.map((item) => item.text);

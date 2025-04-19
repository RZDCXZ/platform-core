import { Descriptions, Drawer, Spin } from 'antd';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { DeviceSnProvider } from 'src/features/pms-device';
import { ymd } from 'src/lib/lang/time';
import { ExpanReport } from 'src/services';

import ReportViewChart from './report.view.chart';
import ReportCircleChart from './report.view.circle';
import ReportPieChart from './report.view.pie';

interface ReportEditorProps {
  report?: ExpanReport;
  onClose: () => void;
}

export const ReportView: React.FC<ReportEditorProps> = ({ report, onClose: handleClose }) => {
  return (
    <Drawer width={600} title="Bubble 使用报告" open onClose={() => handleClose()} closeIcon={false}>
      <InfoDescriptions column={1} title="基本信息">
        <Descriptions.Item label="报告标题">{report.title}</Descriptions.Item>
        <Descriptions.Item label="报告副标题">{report.subtitle}</Descriptions.Item>
        <Descriptions.Item label="用户">{report.user?.nickname}</Descriptions.Item>
        <Descriptions.Item label="设备">
          <DeviceSnProvider sn={report.virtualDevice?.deviceSn}>
            {({ result, loading }) => <Spin spinning={loading}>{result?.name}</Spin>}
          </DeviceSnProvider>
        </Descriptions.Item>
        <Descriptions.Item label="报告期">
          {ymd(report.startAt)} 至 {ymd(report.endAt)}
        </Descriptions.Item>
      </InfoDescriptions>

      <Descriptions column={1} title="本周话题" style={{ marginTop: '24px' }}>
        <Descriptions.Item>
          <ReportCircleChart data={report.highlightWord} />
        </Descriptions.Item>
      </Descriptions>

      <InfoDescriptions column={1} title="内容总结" layout="vertical" colon={false}>
        {report.summary?.map((item, index) => (
          <Descriptions.Item
            key={index}
            label={item.title}
            labelStyle={{ fontWeight: 'bold', color: item.color }}
            style={{ paddingBottom: 0 }}
          >
            {item.content}
          </Descriptions.Item>
        ))}
      </InfoDescriptions>

      <InfoDescriptions column={2} title="对话时长" style={{ marginTop: '24px' }} labelStyle={{ color: 'black' }}>
        <Descriptions.Item label="总对话时长">{report.chatMinutes}分钟</Descriptions.Item>
        <Descriptions.Item label="同比">
          {report.weekOnWeekPercent
            ? report.weekOnWeekPercent > 0
              ? `+${report.weekOnWeekPercent}%`
              : `${report.weekOnWeekPercent}%`
            : '--'}
        </Descriptions.Item>
        <Descriptions.Item span={2} label="总对话次数">
          {report.wordsCount || 0}次
        </Descriptions.Item>
        <Descriptions.Item span={2}>
          <ReportViewChart data={report.dailyDuration} />
        </Descriptions.Item>
      </InfoDescriptions>

      <InfoDescriptions column={1} title="情绪简报" layout="vertical" colon={false}>
        <Descriptions.Item key="emotionStat">
          <ReportPieChart data={report.emotionStat} name="情绪" />
        </Descriptions.Item>
        {report.emotionStat?.map((item, index) => (
          <Descriptions.Item
            key={index}
            label={item.title}
            labelStyle={{ fontWeight: 'bold', color: item.color }}
            style={{ paddingBottom: 0 }}
          >
            {item.content}
          </Descriptions.Item>
        ))}
      </InfoDescriptions>
    </Drawer>
  );
};

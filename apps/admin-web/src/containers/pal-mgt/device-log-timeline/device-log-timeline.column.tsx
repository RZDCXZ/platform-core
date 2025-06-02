import { DeviceLog, ListDeviceLogsByTimelineRequest } from '@haivivi/pal-sdk-ts';
import { Flex, Typography } from 'antd';
import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { AdColumnsType } from 'src/components/antd/ad-table';
import {
  toDeviceLogsModerationText,
  toDeviceLogSourceText,
  toDeviceLogTopic,
  toDeviceLogTypeText,
} from 'src/features/device-log';
import { ymdhms } from 'src/lib/lang/time';

const getLogDetail = (log: DeviceLog) => {
  const detailArr: { label: string; value: string; res?: string; resId?: string }[] = [];
  const {
    userIds,
    virtualDeviceIds,
    gearIds,
    characterIds,
    reportIds,
    achievementIds,
    achievementTypeIds,
    achievementProgressIds,
    chatTopicIds,
    userFigurineTokenIds,
  } = log;

  if (userIds && userIds.length > 0)
    detailArr.push({
      label: '用户',
      value: userIds[0],
      res: 'userId',
      resId: userIds[0],
    });
  if (virtualDeviceIds && virtualDeviceIds.length > 0)
    detailArr.push({
      label: '虚拟设备',
      value: virtualDeviceIds[0],
      res: 'virtualDeviceIds',
      resId: virtualDeviceIds[0],
    });
  if (gearIds && gearIds.length > 0)
    // 这里存入的是 aiot 的 gear id，无法直接跳转至 pms 的详情页
    detailArr.push({ label: '物理设备', value: gearIds[0], res: 'gearIds', resId: gearIds[0] });
  if (characterIds && characterIds.length > 0)
    detailArr.push({
      label: '角色',
      value: characterIds[0],
      res: 'characterIds',
      resId: characterIds[0],
    });
  if (reportIds && reportIds.length > 0)
    detailArr.push({ label: '报告', value: reportIds[0], res: 'reportIds', resId: reportIds[0] });
  if (achievementIds && achievementIds.length > 0)
    detailArr.push({ label: '成就', value: achievementIds[0], res: 'achievementIds', resId: achievementIds[0] });
  if (achievementTypeIds && achievementTypeIds.length > 0)
    detailArr.push({
      label: '成就类别',
      value: achievementTypeIds[0],
      res: 'achievementTypeIds',
      resId: achievementTypeIds[0],
    });
  if (achievementProgressIds && achievementProgressIds.length > 0)
    detailArr.push({
      label: '成就进度',
      value: achievementProgressIds[0],
      res: 'achievementProgressIds',
      resId: achievementProgressIds[0],
    });
  if (chatTopicIds && chatTopicIds.length > 0)
    detailArr.push({
      label: '聊天主题',
      value: chatTopicIds[0],
      res: 'chatTopicIds',
      resId: chatTopicIds[0],
    });
  if (userFigurineTokenIds && userFigurineTokenIds.length > 0)
    detailArr.push({
      label: 'UFT',
      value: userFigurineTokenIds[0],
      res: 'userFigurineTokenIds',
      resId: userFigurineTokenIds[0],
    });

  return detailArr
    .map(({ label, value, res, resId }) => {
      if (res && resId) {
        return `${label}=<a style="color: rgb(0, 186, 251); cursor: pointer;" res="${res}" resId="${resId}">${value.slice(-6)}</a>`;
      }
      return `${label}=<span>${value}</span>`;
    })
    .join('，');
};

const LogContent = ({
  log,
  onPlayAudio,
  handleSearch,
}: {
  log: DeviceLog;
  onPlayAudio: (url: string) => void;
  handleSearch: (search: any) => void;
}) => {
  const payload = log.payload ? JSON.parse(log?.payload) : {};
  const handleDetailClick = (event) => {
    let target = event.target;
    while (target && target.tagName !== 'A') {
      target = target.parentNode;
    }

    // 检查是否找到了一个链接，并且这个链接的 href 属性是内部路由
    if (target) {
      event.preventDefault(); // 阻止默认的链接跳转行为
      const res = target.getAttribute('res'); // 获取资源类型
      const resId = target.getAttribute('resId'); // 获取资源 id

      handleSearch({
        [res]: resId,
      });
    }
  };

  return (
    <Flex gap={5}>
      {payload.audioUrl && <AudioPlayerButton onClick={() => onPlayAudio(payload.audioUrl)}>播放</AudioPlayerButton>}
      <Typography.Paragraph style={{ marginBottom: 0 }} ellipsis={{ rows: 1, tooltip: true }}>
        {toDeviceLogTopic(log)}。
        <span onClick={handleDetailClick} dangerouslySetInnerHTML={{ __html: getLogDetail(log) }}></span>
      </Typography.Paragraph>
    </Flex>
  );
};

export const getDeviceLogColumns = ({
  onPlayAudio,
  search,
  handleSearch,
}: {
  onPlayAudio: (url: string) => void;
  search: {
    createAt?: any;
    types?: string[];
  } & ListDeviceLogsByTimelineRequest;
  handleSearch: (search: any) => void;
}): AdColumnsType<DeviceLog> => [
  {
    title: '日志 ID',
    dataIndex: 'id',
    width: 100,
    render: (id: string) => {
      let url: string;
      if (id.startsWith('backups/')) {
        const backupId = id.split('/')[1];
        const logId = id.split('/')[3];
        url = `/pal/logs/device-log-backup/${backupId}/device-logs/${logId}/info`;
      } else {
        url = `/pal/logs/device-logs/${id}/info`;
      }
      return <Link to={url}>{id.slice(-6)}</Link>;
    },
  },
  {
    title: '发生时间',
    dataIndex: 'createAt',
    width: 200,
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort ? (search._sort === 'createAt' ? 'ascend' : 'descend') : null,
  },
  {
    title: '类别',
    width: 150,
    dataIndex: 'type',
    compute: toDeviceLogTypeText,
  },
  {
    title: '所属用户',
    width: 100,
    dataIndex: 'userId',
    render: (userId) => <Link to={`/pal/users/${userId}/info`}>{userId.slice(-6)}</Link>,
  },
  {
    title: '来源',
    width: 100,
    dataIndex: 'source',
    compute: toDeviceLogSourceText,
  },
  {
    title: '是否敏感',
    width: 100,
    key: 'moderation',
    compute: toDeviceLogsModerationText,
  },
  {
    title: '操作内容',
    ellipsis: true,
    render: (log) => <LogContent log={log} onPlayAudio={onPlayAudio} handleSearch={handleSearch} />,
  },
];

const AudioPlayerButton = styled.span`
  color: rgb(0, 186, 251);
  font-weight: normal;
  &:hover {
    cursor: pointer;
  }
`;

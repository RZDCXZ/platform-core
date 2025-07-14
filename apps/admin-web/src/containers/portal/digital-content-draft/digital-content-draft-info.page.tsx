import { Card, Descriptions } from 'antd';
import dayjs from 'dayjs';
import { Link, useOutletContext } from 'react-router-dom';
import { styled } from 'styled-components';

import { AssetDisplay } from 'src/components/uploader';
import { toDigitalContentDraftStatusText } from 'src/features/digital-content-draft';
import { msToTimeString } from 'src/lib/lang/time';

import { OutletContextData } from './type';

function DigitalContentDraftInfoPage() {
  const { digitalContentDraft } = useOutletContext<OutletContextData>();
  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="评审任务 ID">{digitalContentDraft?.id}</Descriptions.Item>
          <Descriptions.Item label="数字内容名字">{digitalContentDraft?.title || '--'}</Descriptions.Item>
          <Descriptions.Item label="文件名">{digitalContentDraft?.audioTrackMetadata?.title || '--'}</Descriptions.Item>
          <Descriptions.Item label="封面图">
            {digitalContentDraft?.audioTrackMetadata?.coverUrl ? (
              <AssetDisplay
                file={{ type: 'image/', url: digitalContentDraft?.audioTrackMetadata?.coverUrl }}
                preview={true}
              />
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="音频">
            {digitalContentDraft?.url ? (
              <AssetDisplay file={{ type: 'audio/', url: digitalContentDraft.url }} preview={true} />
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="作者">{digitalContentDraft?.audioTrackMetadata?.author || '--'}</Descriptions.Item>
          <Descriptions.Item label="专辑名">
            {digitalContentDraft?.audioTrackMetadata?.albumName || '--'}
          </Descriptions.Item>
          <Descriptions.Item label="发行时间">
            {digitalContentDraft?.audioTrackMetadata?.publishTime
              ? dayjs(digitalContentDraft.audioTrackMetadata.publishTime).format('YYYY年M月D日')
              : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="风格">{digitalContentDraft?.audioTrackMetadata?.genre || '--'}</Descriptions.Item>
          <Descriptions.Item label="时长">
            {(digitalContentDraft?.audioTrackMetadata?.durationMillisec &&
              msToTimeString(digitalContentDraft.audioTrackMetadata.durationMillisec)) ||
              '--'}
          </Descriptions.Item>
          <Descriptions.Item label="播放开始时间">
            {(digitalContentDraft?.audioTrackMetadata?.cutPrefixMillisec &&
              msToTimeString(digitalContentDraft.audioTrackMetadata.cutPrefixMillisec)) ||
              '0秒'}
          </Descriptions.Item>
          <Descriptions.Item label="播放结束时间">
            {(digitalContentDraft?.audioTrackMetadata?.cutSuffixMillisec &&
              msToTimeString(digitalContentDraft.audioTrackMetadata.cutSuffixMillisec)) ||
              '--'}
          </Descriptions.Item>
          <Descriptions.Item label="歌词">
            {digitalContentDraft?.audioTrackMetadata?.lyrics ? (
              <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{digitalContentDraft.audioTrackMetadata.lyrics}</pre>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="备注">
            {digitalContentDraft?.annotation ? (
              <pre style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{digitalContentDraft.annotation}</pre>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="评审状态">
            {digitalContentDraft?.status ? toDigitalContentDraftStatusText(digitalContentDraft.status) : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="评审人">
            {digitalContentDraft?.assignTo ? (
              <Link to={`/organization/user/${digitalContentDraft.assignTo}/info`}>{digitalContentDraft.assignTo}</Link>
            ) : (
              '--'
            )}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${digitalContentDraft?.createBy}/info`}>{digitalContentDraft.createBy}</Link>
          </Descriptions.Item>
          {digitalContentDraft?.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${digitalContentDraft.updateBy}/info`}>{digitalContentDraft.updateBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </PageBox>
  );
}
const PageBox = styled.div`
  width: 100%;
`;
export default DigitalContentDraftInfoPage;

import { DeviceLog, PalUser } from '@haivivi/pal-sdk-ts';
import { Card, Descriptions, Flex } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { AudioPlayerModal } from 'src/components/audio-player-modal';
import { toDeviceLogSourceText, toDeviceLogTopic } from 'src/features/device-log';
import { useUser } from 'src/features/pal-user';
import { getPhoneNumber } from 'src/features/phone/crud';
import { safeJSONParse } from 'src/lib/lang/string';
import { ymdhms } from 'src/lib/lang/time';
import { useSlice } from 'src/lib/react-slice';

import { OutletContextData } from './type';

type State = {
  audioPlayerVisible: boolean;
  audio?: string;
};

const initState: State = {
  audioPlayerVisible: false,
};

const reducers = {
  openAudioPlayer(state: State, audio: string) {
    state.audioPlayerVisible = true;
    state.audio = audio;
  },
  closeAudioPlayer(state: State) {
    state.audioPlayerVisible = false;
    state.audio = undefined;
  },
};

const LogDetail = ({
  log,
  user,
  onPlayAudio,
}: {
  log: DeviceLog;
  user?: PalUser;
  onPlayAudio: (url: string) => void;
}) => {
  const payload = log.payload ? JSON.parse(log?.payload) : {};

  return (
    <Flex>
      <div>在{ymdhms(log.createAt)}，</div>
      <div>{toDeviceLogSourceText(log.source)}操作，</div>
      <div>
        用户
        {user && (
          <Link to={`/pal/users/${user.id}/info`}>
            {user?.nickname ||
              getPhoneNumber({ dialingPrefix: user?.dialingPrefix, phone: user?.phone, defaultValue: undefined }) ||
              user?.email ||
              user?.id?.slice(-6)}
          </Link>
        )}
      </div>
      <div>{toDeviceLogTopic(log)}</div>
      {payload?.audioUrl && <AudioPlayerButton onClick={() => onPlayAudio(payload?.audioUrl)}>播放</AudioPlayerButton>}
    </Flex>
  );
};

const DeviceLogBackupDetailInfoPage: React.FC = () => {
  const { backupDeviceLog } = useOutletContext<OutletContextData>();
  const [userState] = useUser(backupDeviceLog?.userId);
  const [{ audioPlayerVisible, audio }, dispatch] = useSlice(reducers, initState);

  return (
    <PageBox>
      <Card title="日志信息">
        <Descriptions column={1}>
          <Descriptions.Item label="日志 ID">{backupDeviceLog.id}</Descriptions.Item>
          <Descriptions.Item label="描述">
            <LogDetail log={backupDeviceLog} user={userState.result} onPlayAudio={dispatch.openAudioPlayer} />
          </Descriptions.Item>
          <Descriptions.Item label="JSON内容">
            <pre style={{ whiteSpace: 'pre-wrap' }}>
              {JSON.stringify(safeJSONParse(backupDeviceLog.payload) || backupDeviceLog.payload, null, 2)}
            </pre>
          </Descriptions.Item>
        </Descriptions>
      </Card>
      {audioPlayerVisible && <AudioPlayerModal url={audio} onClose={dispatch.closeAudioPlayer} />}
      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

const AudioPlayerButton = styled.span`
  color: rgb(0, 186, 251);
  font-weight: normal;
  &:hover {
    cursor: pointer;
  }
  margin-left: 5px;
`;

export default DeviceLogBackupDetailInfoPage;

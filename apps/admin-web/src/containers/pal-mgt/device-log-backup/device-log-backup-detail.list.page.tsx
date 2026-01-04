import { ListDeviceLogsFromBackupRequest } from "@haivivi/pal-sdk-ts";
import { FormInstance } from "antd";
import { useRef } from "react";
import { useOutletContext } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { AudioPlayerModal } from "src/components/audio-player-modal";
import { useDeviceLogsFromBackupList } from "src/features/device-log-backup";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";

import { getDeviceLogColumns } from "./device-log-backup-detail-list.column";
import { OutletContextData } from "./type";

type SearchValues = {} & ListDeviceLogsFromBackupRequest;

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

const DeviceLogBackupDetailListPage: React.FC = () => {
  const { deviceLogBackup } = useOutletContext<OutletContextData>();
  const [search, setSearch] = useSearch<SearchValues>({ deviceLogBackupId: deviceLogBackup.id });
  const [listDeviceLogsState, listDeviceLogs] = useDeviceLogsFromBackupList({ deviceLogBackupId: deviceLogBackup.id });
  const [{ audioPlayerVisible, audio }, dispatch] = useSlice(reducers, initState);
  const searchFormRef = useRef<FormInstance>(null);

  const handleRefresh = () => listDeviceLogs(listDeviceLogsState.request);

  const deviceLogColumns = getDeviceLogColumns({
    onPlayAudio: (url) => dispatch.openAudioPlayer(url),
    search,
    handleSearch: (values) => {
      const newSearch = {
        ...search, // 上一次留存的查询条件
        _offset: 0, // 重置页码
        ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
      };

      setSearch(newSearch);

      searchFormRef.current?.setFieldsValue(newSearch);
    },
  });

  return (
    <>
      <AdTable
        loading={listDeviceLogsState.loading}
        title="全部日志"
        columns={deviceLogColumns}
        dataSource={listDeviceLogsState.result}
        onRefresh={handleRefresh}
      />
      {audioPlayerVisible && <AudioPlayerModal url={audio} onClose={dispatch.closeAudioPlayer} />}
    </>
  );
};

export default DeviceLogBackupDetailListPage;

import { PlayCircleOutlined } from "@ant-design/icons";
import React, { useState } from "react";
import styled from "styled-components";

import { AudioPlayerModal } from "../audio-player-modal";

const AudioPlayerContainer = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  border: 1px solid rgb(240, 240, 240);
  padding: 2px 10px;
  border-radius: 30px;
  color: rgb(0, 186, 251);
  font-weight: normal;
  gap: 8px;
  &:hover {
    cursor: pointer;
    border-color: #00bafb;
  }
`;

const AudioPlayer = ({ url }) => {
  const [audioPlayerVisible, setAudioPlayerVisible] = useState(false);

  return (
    <>
      {url && (
        <AudioPlayerContainer onClick={() => setAudioPlayerVisible(true)}>
          <PlayCircleOutlined />
          <div>播放</div>
        </AudioPlayerContainer>
      )}
      {audioPlayerVisible && <AudioPlayerModal url={url} onClose={() => setAudioPlayerVisible(false)} />}
    </>
  );
};

export default AudioPlayer;

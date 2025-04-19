import { Modal } from 'antd';
import { AxiosResponse } from 'axios';
// eslint-disable-next-line import/no-extraneous-dependencies
import AudioPlayer from 'react-h5-audio-player';
import { styled } from 'styled-components';

// eslint-disable-next-line import/no-extraneous-dependencies
import 'react-h5-audio-player/lib/styles.css';

export type Response<T> = Promise<AxiosResponse<T>>;

type ModalAudioPlayerProps = {
  url: string;
  onClose: () => void;
};

export const AudioPlayerModal: React.FC<ModalAudioPlayerProps> = ({ url, onClose }) => {
  return (
    <Modal open maskClosable={false} footer={null} onCancel={onClose} destroyOnClose>
      <Container>
        <AudioPlayer style={{ boxShadow: 'none' }} autoPlay src={url} loop={false} />
      </Container>
    </Modal>
  );
};

const Container = styled.div`
  padding: 24px 0;
`;

import { CaretDownOutlined, CaretUpOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { Progress } from 'antd';
import styled from 'styled-components';

const DeviceUsageCard = () => {
  return (
    <TotalToys>
      <div className="title">
        <span>设备使用率</span>
        <InfoCircleOutlined />
      </div>
      <div className="result">78%</div>
      <div className="trends">
        <div className="tick-mark" style={{ top: '10%' }}>
          <div className="tick" style={{ left: '80%' }}></div>
        </div>
        <Progress
          style={{ marginInlineEnd: '0', marginBottom: '7px' }}
          strokeLinecap="butt"
          strokeColor="#4096ff"
          percent={78}
          showInfo={false}
        />
        <div className="tick-mark">
          <div className="tick" style={{ left: '80%' }}></div>
        </div>
      </div>
      <div className="border"></div>
      <div className="bottom">
        <span className="bottom-span">
          周同比
          <CaretUpOutlined style={{ color: '#52c41a' }} />
          12%
        </span>
        <span className="bottom-span">
          日环比
          <CaretDownOutlined style={{ color: '#f5222d' }} />
          11%
        </span>
      </div>
    </TotalToys>
  );
};

const TotalToys = styled.div`
  display: flex;
  flex-direction: column;
  height: 180px;
  padding: 20px;
  background-color: #fff;
  border: 1px #eee solid;

  .title {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
    color: #aaa;
  }

  .result {
    font-size: 24px;
    margin-top: 10px;
  }

  .trends {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 10px 0;
    height: 50px;
    color: #aaa;
    font-size: 12px;
    position: relative;

    .tick-mark {
      position: absolute;
      top: 60%;
      left: 0;
      width: 100%;
      transform: translateY(-50%);
    }

    .tick {
      position: absolute;
      height: 6px;
      width: 2px;
      border-radius: 1px;
      background-color: #4096ff;
      transform: translateX(-50%);
    }
  }

  .border {
    border-bottom: 1px #ddd solid;
  }

  .bottom {
    display: flex;
    font-size: 14px;
    margin-top: 10px;
    justify-content: space-between;
    color: #595959;
    .bottom-span {
      display: flex;
      align-items: center;
    }
  }
`;

export default DeviceUsageCard;

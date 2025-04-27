import { InfoCircleOutlined } from '@ant-design/icons';
import styled from 'styled-components';

const TotalToysCard = () => {
  return (
    <TotalToys>
      <div className="title">
        <span>总玩具数</span>
        <InfoCircleOutlined />
      </div>
      <div className="result">12,560</div>
      <div className="trends"></div>
      <div className="border"></div>
      <div className="bottom">角色使用数量&nbsp;&nbsp;&nbsp;&nbsp;12,423</div>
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
    justify-content: space-between;
    margin: 10px 0;
    height: 50px;
    color: #aaa;
    font-size: 12px;
  }

  .border {
    border-bottom: 1px #ddd solid;
  }

  .bottom {
    font-size: 14px;
    margin-top: 10px;
    color: #595959;
  }
`;

export default TotalToysCard;

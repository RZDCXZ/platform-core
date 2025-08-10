import 'animate.css';

import { App as AntApp, ConfigProvider, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';

import '@ant-design/v5-patch-for-react-19';

import App from './app';

import './app.css';

import reportWebVitals from './report-web-vitals';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

// antd 定制主题
const theme = {
  token: {
    colorPrimary: '#00bafb',
    colorInfo: '#00bafb',
    colorSuccess: '#5deaa5',
    colorError: '#f54000',
    colorWarning: '#ffda58',
  },
};

root.render(
  <React.StrictMode>
    <Suspense fallback={<Spin />}>
      <ConfigProvider locale={zhCN} theme={theme}>
        <AntApp>
          <App />
        </AntApp>
      </ConfigProvider>
    </Suspense>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

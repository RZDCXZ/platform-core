import { theme } from 'antd';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isoWeek from 'dayjs/plugin/isoWeek';
import relativeTime from 'dayjs/plugin/relativeTime';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import weekOfYear from 'dayjs/plugin/weekOfYear';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import 'dayjs/locale/zh-cn';

import { SessionProvider } from './features/session';
import { routes } from './sitemap';

dayjs.locale('zh-cn');
dayjs.extend(relativeTime);
dayjs.extend(weekOfYear);
dayjs.extend(isoWeek);
dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

export const App: React.FC = () => {
  const { token } = theme.useToken();

  return (
    <SessionProvider>
      <ThemeProvider theme={token}>
        <RouterProvider router={createBrowserRouter(routes)} />
      </ThemeProvider>
    </SessionProvider>
  );
};
export default App;

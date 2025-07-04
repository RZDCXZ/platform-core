/* eslint-disable import/order */

import { ProductOutlined } from '@ant-design/icons';
import { Navigate } from 'react-router-dom';

import DeviceMfrEditorPage from 'src/containers/product-mgt/device-mfr/device-mfr-editor.page';
import DeviceMfrInfoPage from 'src/containers/product-mgt/device-mfr/device-mfr-info.page';
import DeviceMfrListPage from 'src/containers/product-mgt/device-mfr/device-mfr-list.page';
import DeviceSellerEditorPage from 'src/containers/product-mgt/device-seller/device-seller-editor.page';
import DeviceSellerInfoPage from 'src/containers/product-mgt/device-seller/device-seller-info.page';
import DeviceSellerListPage from 'src/containers/product-mgt/device-seller/device-seller-list.page';
import DeviceSeriesEditorPage from 'src/containers/product-mgt/device-series/device-series-editor.page';
import DeviceSeriesInfoPage from 'src/containers/product-mgt/device-series/device-series-info.page';
import DeviceSeriesListPage from 'src/containers/product-mgt/device-series/device-series-list.page';
import DeviceAddSnPage from 'src/containers/product-mgt/device/device-addsn.page';
import PlatformDeviceDebugPage from 'src/containers/product-mgt/device/device-debug.page';
import DeviceDetailLayout from 'src/containers/product-mgt/device/device-detail.layout';
import DeviceEditorPage from 'src/containers/product-mgt/device/device-editor.page';
import DeviceGenRecordPage from 'src/containers/product-mgt/device/device-gen-record.page';
import DeviceInfoPage from 'src/containers/product-mgt/device/device-info.page';
import DeviceListPage from 'src/containers/product-mgt/device/device-list.page';
import DeviceActivationModifierPage from 'src/containers/product-mgt/device/device-modify-activation.page';
import DeviceModifySalesOrderNo from 'src/containers/product-mgt/device/device-modify-sales-order-no.page';
import DeviceStatusModifierPage from 'src/containers/product-mgt/device/device-modify-status.page';
import DeviceRecentlyUsed from 'src/containers/product-mgt/device/device-recently-used.page';
import MaterialArchivedInfoPage from 'src/containers/product-mgt/material/material-archived-info.page';
import MaterialArchivedListPage from 'src/containers/product-mgt/material/material-archived-list.page';
import MaterialBomPage from 'src/containers/product-mgt/material/material-bom.page';
import MaterialDetailLayout from 'src/containers/product-mgt/material/material-detail.layout';
import MaterialEditorPage from 'src/containers/product-mgt/material/material-editor.page';
import MaterialInfoPage from 'src/containers/product-mgt/material/material-info.page';
import MaterialListPage from 'src/containers/product-mgt/material/material-list.page';
import MaterialResourcePage from 'src/containers/product-mgt/material/material-resource.page';
import MIITLicenseDebugPage from 'src/containers/product-mgt/miit-licenses/miit-license.debug.page';
import MIITLicenseDetailLayout from 'src/containers/product-mgt/miit-licenses/miit-license.detail.layout';
import MIITLicenseEditorPage from 'src/containers/product-mgt/miit-licenses/miit-license.editor';
import MIITLicenseInfoPage from 'src/containers/product-mgt/miit-licenses/miit-license.info.page';
import MIITLicenseListPage from 'src/containers/product-mgt/miit-licenses/miit-license.page';
import ProductEditorPage from 'src/containers/product-mgt/product/product-editor.page';
import ProductInfoPage from 'src/containers/product-mgt/product/product-info.page';
import ProductListPage from 'src/containers/product-mgt/product/product-list.page';
import ResellerDetailLayout from 'src/containers/product-mgt/reseller/reseller-detail.layout';
import ResellerEditorPage from 'src/containers/product-mgt/reseller/reseller-edit.page';
import ResellerInfoPage from 'src/containers/product-mgt/reseller/reseller-info.page';
import ResellerListPage from 'src/containers/product-mgt/reseller/reseller-list.page';
import StockTxnListPage from 'src/containers/product-mgt/stock-txn/stock-txn-list.page';
import StockPage from 'src/containers/product-mgt/stock/stock.page';
import { Entry } from 'src/lib/react-sitemap';

const deviceEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <DeviceInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <PlatformDeviceDebugPage /> },
];

const miitLicenseEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <MIITLicenseInfoPage /> },
  { title: '调试信息', path: 'debug', no_breadcrumb: true, element: <MIITLicenseDebugPage /> },
];

export const materialsEntires: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  { title: '基本信息', path: 'info', no_breadcrumb: true, element: <MaterialInfoPage /> },
  { title: '子物料', path: 'bom', no_breadcrumb: true, element: <MaterialBomPage /> },
  { title: '资源管理', path: 'resource', no_breadcrumb: true, element: <MaterialResourcePage /> },
];

const resellerEntries: Entry[] = [
  { index: true, element: <Navigate to="info" replace /> },
  {
    path: 'info',
    no_breadcrumb: true,
    element: <ResellerInfoPage />,
  },
];

export const productMgtEntries: Entry[] = [
  {
    title: '产品管理系统',
    path: 'product-mgt',
    icon: <ProductOutlined />,
    children: [
      { index: true, element: <Navigate to="products" replace /> },
      {
        title: '产品管理',
        path: 'products',
        isLeaf: true,
        children: [
          { index: true, element: <ProductListPage /> },
          {
            path: 'info',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `info/${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <ProductInfoPage />,
              },
            ],
          },
          {
            path: 'new',
            title: '新建',
            element: <ProductEditorPage />,
          },
          {
            path: 'edit',
            children: [
              {
                path: ':id',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `编辑`,
                  },
                ],
                element: <ProductEditorPage />,
              },
            ],
          },
        ],
      },
      {
        title: '物料管理',
        path: 'materials',
        children: [
          { index: true, element: <Navigate to="materials" replace /> },
          {
            path: 'materials',
            title: '物料管理',
            isLeaf: true,
            children: [
              { index: true, element: <MaterialListPage /> },
              {
                path: 'info',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `info/${params.id}`,
                      },
                      {
                        title: `详情`,
                      },
                    ],
                    element: <MaterialDetailLayout entities={materialsEntires} />,
                    children: materialsEntires,
                  },
                ],
              },
              {
                path: 'new',
                title: '新建',
                element: <MaterialEditorPage />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <MaterialEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            path: 'archived',
            title: '已存档物料',
            isLeaf: true,
            children: [
              { index: true, element: <MaterialArchivedListPage /> },
              {
                path: 'info',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `info/${params.id}`,
                      },
                      {
                        title: `详情`,
                      },
                    ],
                    element: <MaterialArchivedInfoPage />,
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        title: '设备',
        path: 'devices',
        children: [
          { index: true, element: <Navigate to="devices-list" replace /> },
          {
            title: '设备列表',
            path: 'devices-list',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceListPage /> },
              {
                path: ':id',
                title: '设备详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <DeviceDetailLayout entities={deviceEntires} />,
                children: deviceEntires,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <DeviceEditorPage />,
                  },
                ],
              },
              {
                path: 'modify-recently-used',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `修改最近使用属性`,
                      },
                    ],
                    element: <DeviceRecentlyUsed />,
                  },
                ],
              },
              {
                path: 'modify-status',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `修改状态`,
                      },
                    ],
                    element: <DeviceStatusModifierPage />,
                  },
                ],
              },
              {
                path: 'modify-activation',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `修改激活属性`,
                      },
                    ],
                    element: <DeviceActivationModifierPage />,
                  },
                ],
              },
              {
                path: 'modify-recently-used',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `修改最近使用属性`,
                      },
                    ],
                    element: <DeviceRecentlyUsed />,
                  },
                ],
              },
              {
                path: 'modify-status',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `修改状态`,
                      },
                    ],
                    element: <DeviceStatusModifierPage />,
                  },
                ],
              },
              {
                path: 'modify-activation',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `修改激活属性`,
                      },
                    ],
                    element: <DeviceActivationModifierPage />,
                  },
                ],
              },
              {
                path: 'modify-sales-order-no',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-7)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `关联销售订单号`,
                      },
                    ],
                    element: <DeviceModifySalesOrderNo />,
                  },
                ],
              },
            ],
          },
          {
            path: 'gen-record',
            title: '批量生成记录',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceGenRecordPage /> },
              {
                path: 'new',
                title: '新建',
                element: <DeviceAddSnPage />,
              },
            ],
          },
          {
            title: '工信部入网许可',
            path: 'miit-licenses',
            isLeaf: true,
            children: [
              { index: true, element: <MIITLicenseListPage /> },
              {
                path: ':id',
                title: '入网许可详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <MIITLicenseDetailLayout entities={miitLicenseEntries} />,
                children: miitLicenseEntries,
              },
              {
                path: 'new',
                title: '新建',
                element: <MIITLicenseEditorPage />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <MIITLicenseEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            title: '库存列表',
            path: 'stock',
            element: <StockPage />,
          },
          {
            title: '出入库',
            path: 'stock-txn',
            element: <StockTxnListPage />,
          },
        ],
      },
      {
        title: '设置',
        path: 'settings',
        children: [
          { index: true, element: <Navigate to="manufacturers" replace /> },
          {
            title: '制造商配置',
            path: 'manufacturers',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceMfrListPage /> },
              {
                path: 'info',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `info/${params.id}`,
                      },
                      {
                        title: `详情`,
                      },
                    ],
                    element: <DeviceMfrInfoPage />,
                  },
                ],
              },
              {
                path: 'new',
                title: '新建',
                element: <DeviceMfrEditorPage />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <DeviceMfrEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            title: '系列配置',
            path: 'series',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceSeriesListPage /> },
              {
                path: 'info',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `info/${params.id}`,
                      },
                      {
                        title: `详情`,
                      },
                    ],
                    element: <DeviceSeriesInfoPage />,
                  },
                ],
              },
              {
                path: 'new',
                title: '新建',
                element: <DeviceSeriesEditorPage />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <DeviceSeriesEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            title: '销售渠道配置',
            path: 'sellers',
            isLeaf: true,
            children: [
              { index: true, element: <DeviceSellerListPage /> },
              {
                path: 'info',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `info/${params.id}`,
                      },
                      {
                        title: `详情`,
                      },
                    ],
                    element: <DeviceSellerInfoPage />,
                  },
                ],
              },
              {
                path: 'new',
                title: '新建',
                element: <DeviceSellerEditorPage />,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <DeviceSellerEditorPage />,
                  },
                ],
              },
            ],
          },
          {
            title: '经销商',
            path: 'reseller',
            isLeaf: true,
            children: [
              { index: true, element: <ResellerListPage /> },
              {
                path: ':id',
                title: '经销商详情',
                crumbRender: (params) => [
                  {
                    title: `${params.id.slice(-6)}`,
                    path: `${params.id}`,
                  },
                  {
                    title: `详情`,
                  },
                ],
                element: <ResellerDetailLayout entities={resellerEntries} />,
                children: resellerEntries,
              },
              {
                path: 'edit',
                children: [
                  {
                    path: ':id',
                    crumbRender: (params) => [
                      {
                        title: `${params.id.slice(-6)}`,
                        path: `${params.id}`,
                      },
                      {
                        title: `编辑`,
                      },
                    ],
                    element: <ResellerEditorPage />,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

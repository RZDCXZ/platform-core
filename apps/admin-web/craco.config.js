const { whenProd } = require('@craco/craco');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const StyledComponentsPlugin = require('babel-plugin-styled-components');
const cssnano = require('cssnano');
const TerserPlugin = require('terser-webpack-plugin');

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  eslint: {
    enable: false, // Disable ESLint webpack plugin - use ESLint v9 directly
  },
  babel: {
    loaderOptions: {
      cacheDirectory: true, // 启用 babel-loader 缓存
      cacheCompression: false
    }
  },
  style: {
    postcss: {
      plugins: (plugins) => whenProd(() => [...plugins, cssnano], []),
    },
  },
  plugins: [
    {
      plugin: StyledComponentsPlugin,
      options: {
        displayName: !isProduction,
        fileName: false,
        pure: true,
        ssr: false,
      },
    },
  ],
  webpack: {
    configure: (webpackConfig, { env }) => {
      // 配置文件系统缓存
      webpackConfig.cache = {
        type: 'filesystem',
        buildDependencies: {
          config: [__filename],
        },
        name: isProduction ? 'production-cache' : 'development-cache'
      };

      if (env === 'production') {
        webpackConfig.devtool = false; // 关闭 source map
        // CSS 提取配置
        const instanceOfMiniCssExtractPlugin = webpackConfig.plugins.find(
          (plugin) => plugin instanceof MiniCssExtractPlugin
        );
        instanceOfMiniCssExtractPlugin.options.ignoreOrder = true;

        // 优化配置
        webpackConfig.optimization = {
          ...webpackConfig.optimization,
          minimize: true,
          minimizer: [
            new TerserPlugin({
              parallel: true,
              terserOptions: {
                compress: {
                  drop_console: true,
                },
                format: {
                  comments: false,
                },
              },
              extractComments: false,
            }),
          ],
          splitChunks: {
            chunks: 'all',
            minSize: 20000,
            minChunks: 1,
            maxAsyncRequests: 30,
            maxInitialRequests: 30,
            cacheGroups: {
              // 把echarts单独打包
              echarts: {
                test: /[\\/]node_modules[\\/]echarts[\\/]/,
                name: 'echarts',
                chunks: 'all',
                priority: 40,
              },
              // xlsx相关单独打包
              xlsx: {
                test: /[\\/]node_modules[\\/](xlsx|file-saver)[\\/]/,
                name: 'xlsx',
                chunks: 'all',
                priority: 35,
              },
              // faker单独打包
              faker: {
                test: /[\\/]node_modules[\\/]@faker-js[\\/]/,
                name: 'faker',
                chunks: 'all',
                priority: 30,
              },
              // antd单独打包
              antd: {
                test: /[\\/]node_modules[\\/]antd[\\/]/,
                name: 'antd',
                chunks: 'all',
                priority: 25,
              },
              // 其他react相关打包在一起
              react: {
                test: /[\\/]node_modules[\\/](react|react-dom|@emotion)[\\/]/,
                name: 'react',
                chunks: 'all',
                priority: 20,
              },
              // 剩余的node_modules打包
              vendors: {
                test: /[\\/]node_modules[\\/]/,
                name: 'vendors',
                chunks: 'all',
                priority: 10,
              },
              // 被多处引用的模块打包
              common: {
                minChunks: 2,
                name: 'common',
                chunks: 'all',
                priority: 5,
              }
            }
          }
        };

        // 配置 performance hints
        webpackConfig.performance = {
          hints: 'warning',
          maxEntrypointSize: 512000,
          maxAssetSize: 512000
        };
      }

      return webpackConfig;
    },
  },
};

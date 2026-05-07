export const environments = {
  development: {
    baseURL: '/api',  // 使用实际的API服务器地址
    flowURL: '/api',
    syc: '/api',
  },
  production: {
    baseURL: '/api',
    flowURL: '/api',
    syc: '/api'
  },
  productionAPP: {
    baseURL: '/api',
    flowURL: '/api',
    syc: '/api',
  }
};

// 检测当前环境并设置适当的环境变量
const isDevelopment = process.env.NODE_ENV === 'development' || location.hostname === 'localhost';
export const currentEnv = isDevelopment ? 'development' : 'production';
export const config = environments[currentEnv];

export default config;
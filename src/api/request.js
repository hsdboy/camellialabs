import config from '../config/proxy.js';

/**
 * 核心请求函数，使用 Promise 化包装
 * @param {Object} options 请求配置项
 */
const request = (options) => {
  return new Promise((resolve, reject) => {
    const defaultOptions = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000
    };

    const finalOptions = { ...defaultOptions, ...options };
    // 处理URL拼接 - 支持绝对路径和相对路径
    let baseURL = '';
    if (finalOptions.url.startsWith('http')) {
      baseURL = '';
    } else if (finalOptions.url.startsWith('/api')) {
      // 移除/api前缀，使用配置的baseURL
      baseURL = config.baseURL;
    } else {
      baseURL = config.baseURL;
    }
    if ((finalOptions.method.toUpperCase() === 'GET' || finalOptions.method.toUpperCase() === 'HEAD') && finalOptions.data) {
      const queryParams = new URLSearchParams({ ...finalOptions.data });
      finalOptions.url = queryParams.toString() ? `${finalOptions.url}?${queryParams.toString()}` : finalOptions.url;
      // 清空GET/HEAD请求的data属性，因为它们不应该有body
      delete finalOptions.data;
    }

    finalOptions.url = baseURL + (finalOptions.url.startsWith('/') ? '' : '/') + finalOptions.url;

    // 获取并注入 Token
    const token = localStorage.getItem('token');
    if (token) {
      finalOptions.headers['Authorization'] = `Bearer ${token}`;
      finalOptions.headers['clientid'] = `428a8310cd442757ae699df5d894f051`;
    }

    // 准备fetch选项
    const fetchOptions = {
      method: finalOptions.method,
      headers: finalOptions.headers
    };

    // 只有当不是GET或HEAD请求且有数据时才添加body
    if (finalOptions.method.toUpperCase() !== 'GET' &&
      finalOptions.method.toUpperCase() !== 'HEAD' &&
      finalOptions.data) {
      fetchOptions.body = JSON.stringify(finalOptions.data);
    }

    // 发起请求
    fetch(finalOptions.url, fetchOptions)
      .then(response => {
        const { status } = response;
        response.json().then(data => {
          if (status >= 200 && status < 300) {
            if (data.code === 200 || data.code === 0) {
              resolve(data.data !== undefined && data.data !== null ? data.data : data);
            } else if (data.code === 401 || data.code === 403) {
              handleAuthError(data);
              reject(data);
            } else {
              // 改进错误提示，提供更具体的信息
              const errorMessage = data.msg || data.message || 'Business request failed';
              console.error(`API Error: ${errorMessage}`, data);
              reject({ msg: errorMessage, ...data });
            }
          } else {
            handleHttpError(status);
            reject({ status });
          }
        }).catch(() => {
          // 对于某些响应，无法解析JSON，可能是因为状态码不是2xx
          console.error(`Failed to parse response JSON. Status: ${status}`);
          handleHttpError(status);
          reject({ status });
        });
      })
      .catch(err => {
        // 记录详细错误信息到控制台，同时显示通用提示
        console.error('Network request failed:', err);
        const errorMessage = `Network connection failed. Error: ${err.message || err.toString()}. Please check your network or try again later.`;
        // 在开发环境下显示详细错误，在生产环境下显示简短提示
        if (process.env.NODE_ENV === 'development') {
          console.warn('Detailed error message shown because in development mode');
          alert(errorMessage);
        } else {
          // 生产环境中只显示简短提示
          alert('Network connection failed. Please check your network or try again later.');
        }
        reject(err);
      });
  });
};

const handleAuthError = (data) => {
  alert(data.msg || data.message || 'Session expired. Please log in again.');
  if (data.code === 401) {
    setTimeout(() => {
      window.location.href = '/login';
    }, 1000);
  }
}

const handleHttpError = (statusCode) => {
  let title = 'Service unavailable';
  switch (statusCode) {
    case 400: title = 'Bad Request (400)'; break;
    case 403: title = 'Access Forbidden (403)'; break;
    case 404: title = 'Not Found (404)'; break;
    case 500: title = 'Internal Server Error (500)'; break;
    case 502: title = 'Bad Gateway (502)'; break;
    case 503: title = 'Service Unavailable (503)'; break;
    case 504: title = 'Gateway Timeout (504)'; break;
    default: title = `HTTP Error (${statusCode})`;
  }
  alert(title);
};

export default {
  get: (url, data, options = {}) => request({ ...options, url, data, method: 'GET' }),
  post: (url, data, options = {}) => request({ ...options, url, data, method: 'POST' }),
  put: (url, data, options = {}) => request({ ...options, url, data, method: 'PUT' }),
  delete: (url, data, options = {}) => request({ ...options, url, data, method: 'DELETE' }),
  request
};
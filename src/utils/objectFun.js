/**
 * 下划线字符串转小驼峰
 * @param {string} str 
 * @returns {string}
 */
const toCamel = (str) => {
    return str.replace(/_([a-zA-Z])/g, (_, char) => char.toUpperCase());
};

/**
 * 递归将对象所有key 下划线转驼峰
 * @param {any} data 原始数据 对象/数组/基础类型
 * @returns {any} 转换后数据
 */
export const objectKeyToCamel = (data) => {
    // 非对象、null、直接原值返回
    if (typeof data !== 'object' || data === null) {
        return data;
    }

    // 数组遍历每一项递归
    if (Array.isArray(data)) {
        return data.map(item => objectKeyToCamel(item));
    }

    // 普通对象 遍历key转换
    const newObj = {};
    for (const key in data) {
        if (Object.prototype.hasOwnProperty.call(data, key)) {
            const camelKey = toCamel(key);
            newObj[camelKey] = objectKeyToCamel(data[key]);
        }
    }
    return newObj;
}

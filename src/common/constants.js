/**
 * @enum [string] 时间单位
 */
export const TIME_UNIT = {
    YEAR: 'year',
    MONTH: 'month',
    DAY: 'day',
    HOUR: 'hour',
    MINUTE: 'minute',
    SECOND: 'second',
}


/**
 * @enum [string] 数据导出类型
 */
export const EXPORT_TYPE = {
    CSV: 'csv',
    XLSX: 'xlsx',
    XLS: 'xls'
}

/**
 * @enum [string] scope类型
 */
export const SCOPE_TYPE = {
    TOTAL: 'total', // 总部
    REGION: 'region', // 区域
    FAC: 'fac', // 场站
    DEVICE: 'device' // 设备
}

/**
 * @enum url query param key
 */
export const QUERY_KEY = {
    ANALYSIS_TIME: 'time',
    ANALYSIS_SCOPE: 'scope',
    ANALYSIS_ALIAS: 'alias',
    SCADA_FULL: 'full'
}

/**
 * @enum 页面地址
 */
export const PAGE_PATH = {
    HOME: '/app/home',
    DATA_QUALITY_ANALYSIS: '/app/analysis',
    DATA_QUALITY_REPORT: '/app/report',
    FAULT_DEAL: '/app/fault_deal',
    DATA_COMPARE: '/app/data_compare',
    IP_CONFIG: '/app/ip_config',
}

export const COMPRESS = {
    SUCCESS: '0000',
    NEW: '0012',
    PENDING: '0013'
}

/**
 * @enum http method
 */
export const HTTP_METHOD = {
    POST: 'post',
    GET: 'get',
    PUT: 'put',
    DELETE: 'delete',
}
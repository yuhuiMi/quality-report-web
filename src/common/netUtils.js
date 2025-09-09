/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/18
 */

import axios from 'axios'
import { message } from 'antd'
import { getFromLocalStorage, LOCAL_STORAGE_KEYS } from './store'
import { HTTP_METHOD } from './constants'

const baseUrl = window.location.origin || window.location.protocol + '//' + window.location.hostname + (window.location.port ? ':' + window.location.port : '');

const instance = axios.create({
    timeout: 600000,
    baseURL: `${baseUrl}/DataQualityReport/`
})

instance.interceptors.request.use(function (config) {
    const { data } = config
    if (data && data.save_type) {
        config.responseType = 'blob'
    }
    config.headers = {
        ...config.headers,
        authKey: getFromLocalStorage(LOCAL_STORAGE_KEYS.AUTH_KEY),
        authToken: getFromLocalStorage(LOCAL_STORAGE_KEYS.AUTH_TOKEN)
    }
    return config
})

instance.interceptors.response.use(function (config) {
    //若是下载任务，则直接返回
    if (config.config.url.indexOf('questionLogCompress') !== -1) {
        return Promise.resolve(config)
    }
    //导出功能
    if (config.headers['content-type'].indexOf('multipart/form-data') !== -1) {
        let fileName = decodeURIComponent(config.headers['file_name'])
        let blob = new Blob([config.data], { type: 'application/x-xls;charset=utf-8' })
        let link = document.createElement('a')
        link.style.display = 'none'
        link.href = window.URL.createObjectURL(blob)
        link.setAttribute('download', fileName)
        document.body.appendChild(link)
        link.click()
        let res = Object.assign({}, config)
        res.data = {
            message: '',
        }
        return Promise.resolve()
    } else {
        if (config.data instanceof Blob) {
            let fr = new FileReader()
            fr.addEventListener('loadend', function () {
                let data = JSON.parse(fr.result)
                message.error(data.message)
            })
            fr.readAsText(config.data, 'utf-8')
            return Promise.reject(config)
        } else {
            if (config.data.code !== '0000') {
                message.error(config.data.message)
                return Promise.reject(config)
            }
            // let data = config.data.data
            //如果请求地址不是解决方案，才会进行空数据异常提示
            // if (config.config.url !== 'questionExSolutionQuery') {
            //     if (data && data.total === 0) {
                    // message.error('空数据')
            //     }
            // }
        }
        return Promise.resolve(config)
    }
}, function (error) {
    let err = {
        ...error,
        data: {
            code: error.code,
            message: error.message,
            data: null
        }
    }
    let msg = err.data.message ? '，错误原因: ' + err.data.message : ''
    message.error(err.data.code === 'ECONNABORTED' ? '连接超时' : `连接失败${msg}`)
    return Promise.reject(err)
})

export const api = async (url, data, params, method = HTTP_METHOD.POST) => await instance.request({ url, method, data, params })

export const apiGet = async (url, data) => api(url, null, data, HTTP_METHOD.GET)
export const apiPost = async (url, data, isDownload) => api(url, data, null, HTTP_METHOD.POST)
export const apiPut = async (url, data) => api(url, data, null, HTTP_METHOD.PUT)
export const apiDelete = async (url, data) => api(url, null, data, HTTP_METHOD.DELETE)

/**
 * @enum [string] 业务状态代码
 */
const CODE = {
    success: '0000'
}

/**
 * 响应体统一封装处理
 * @param {{data: {code: string, data: *}}} res 
 */
export const extractResData = (url, res) => {
    const { code, data, message } = res.data

    if (code === CODE.success) {
        return data
    } else {
        throw new Error(`${url},response code error, error code: ${code}, message: ${message}`)
    }

}

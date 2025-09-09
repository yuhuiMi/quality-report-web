/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/13
 */
import moment from 'moment'
//节点名正则表达式
export let NODE_REGEXP = /^(.)+$/
//IP正则表达式
export let IP_REGEXP = /^(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|[1-9])\.(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|\d)\.(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|\d)\.(1\d{2}|2[0-4]\d|25[0-5]|[1-9]\d|\d)$/

export function getQueryVariable(variable) {
    let query = window.location.search.substring(1)
    let vars = query.split('&')
    for (let i = 0; i < vars.length; i++) {
        let pair = vars[i].split('=')
        if (pair[0] === variable) {
            return pair[1]
        }
    }
    return false
}

export function hasMenu() {
    let noMenu = getQueryVariable('nomenu')
    if (typeof noMenu === 'string') {
        noMenu = noMenu.substring(0, 1)
        noMenu = parseInt(noMenu)
    }
    return !noMenu
}

export function validateIp(source) {
    return IP_REGEXP.test(source)
}

export function convertUTCTime(date, time) {
    let fmtDate = date.split('-')
    let fmtTime = time.split(':')
    return Date.UTC(fmtDate[0], fmtDate[1], fmtDate[2], fmtTime[0]||0, fmtTime[1]||0, fmtTime[2]||0)
}

export function mockCurveData() {
    let startTime = new Date()
    startTime.setHours(0, 0, 0, 0)
    let endTime = new Date()
    let gData = [
        {
            node_name: '集控',
            history: [],
        },
        {node_name: '站端', history: []}
    ]
    for (let i = startTime.getTime(); i < endTime.getTime(); i += (1000 * 5 * 60 * 5)) {
        let firstData = Math.random() * 1000
        let secondData = firstData + 20 - Math.random() * 40
        let time = moment(i).format('HH:mm:SS')
        gData[0].history.push({time, value: firstData.toFixed(3)})
        gData[1].history.push({time, value: secondData.toFixed(3)})
    }
    return gData
}

export function inIframe () {
    try {
        return window.self !== window.top
    } catch (e) {
        return true
    }
}
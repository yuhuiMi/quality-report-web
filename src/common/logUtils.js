/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/5
 */
import {EXPORT, QUERY} from '../actions/action_types'

//日志记录工具，记录用户每一步操作，以便回溯
window.logs = evil(sessionStorage.getItem('logs')) || []
let logs = window.logs
export let LogUtils = {
    //添加log
    addLog(action, target, report = '') {
        logs.push({
            time: new Date().toLocaleString(),
            action,
            target,
            report
        })
        sessionStorage.setItem('logs', JSON.stringify(logs))
    },
    //找到最新的action
    latestAction() {
        return logs.slice(-1)[0] || false
    },
    //检测上次操作是否是查询操作，
    // 若非查询操作，则导出时需使用上一次导出操作
    lastIsQueryAction() {
        return LogUtils.latestAction().action === QUERY
    },
    //找到上一个导出action
    lastExportAction(report) {
        let reversedLogs = logs.reverse()
        return reversedLogs.find(log => log.action === EXPORT && log.report === report) || false
    },
    clearLog() {
        sessionStorage.removeItem('logs')
    }
}

function evil(fn) {
    let Fn = Function //一个变量指向Function，防止有些前端编译工具报错
    return new Fn('return ' + fn)()
}

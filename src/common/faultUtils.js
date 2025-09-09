/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/26
 */
import { COMPRESS } from './constants'

//已选中故障风机别名
const SELECTED_FAULT_WTG_ALIAS = 'selected_fault_wtg_alias'
//已选中故障风机名字
const SELECTED_FAULT_WTG_NAME = 'selected_fault_wtg_name'
//已选中的故障id
const SELECTED_FAULT_ID = 'selected_fault_id'
//已选中故障时间
const SELECTED_FAULT_TIME = 'selected_time'

export let FaultUtils = {
    saveSelectedFault(wtg_alias, wtg_name, time, fault_id) {
        sessionStorage.setItem(SELECTED_FAULT_WTG_ALIAS, wtg_alias)
        sessionStorage.setItem(SELECTED_FAULT_WTG_NAME, wtg_name)
        sessionStorage.setItem(SELECTED_FAULT_TIME, time)
        sessionStorage.setItem(SELECTED_FAULT_ID, fault_id)
    },
    getSelectedFault() {
        return {
            wtg_alias: sessionStorage.getItem(SELECTED_FAULT_WTG_ALIAS),
            wtg_name: sessionStorage.getItem(SELECTED_FAULT_WTG_NAME),
            time: sessionStorage.getItem(SELECTED_FAULT_TIME),
            fault_id: sessionStorage.getItem(SELECTED_FAULT_ID)
        }
    },
    clearSelectedFault() {
        sessionStorage.removeItem(SELECTED_FAULT_WTG_ALIAS)
        sessionStorage.removeItem(SELECTED_FAULT_WTG_NAME)
        sessionStorage.removeItem(SELECTED_FAULT_TIME)
        sessionStorage.removeItem(SELECTED_FAULT_ID)
    },
    saveRecordLoadingCode(question_id, code) {
        let codes = evil(sessionStorage.getItem(`question_${question_id}`)) || []
        codes.push(code)
        sessionStorage.setItem(`question_${question_id}`, JSON.stringify(codes))
    },
    clearRecordLoadingCode() {
        for (let key of Object.keys(sessionStorage)) {
            if (key.indexOf('question_') !== -1) {
                sessionStorage.removeItem(key)
            }
        }
    },
    hasRecordException(question_id) {
    //当数组长度大于等于2且最后一个元素是0012时，表明服务器空间不足，需要停止压缩
        let codes = evil(sessionStorage.getItem(`question_${question_id}`)) || []
        return codes.length >= 2 && codes[codes.length - 1] === COMPRESS.NEW
    }
}

function evil(fn) {
    let Fn = Function //一个变量指向Function，防止有些前端编译工具报错
    return new Fn('return ' + fn)()
}

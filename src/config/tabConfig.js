/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/20
 */

//故障处理问题类型
export let faultTypes = [
    {name: '全部异常', id: '', key: ''},
    {name: '系统异常', id: 'SystemErr', key: 'system_err_percent'},
    {name: '设备异常', id: 'DeviceErr', key: 'device_err_percent'},
    {name: '表读数异常', id: 'Kwh2Err', key: 'kwh2_err_percent'},
    {name: '总电度异常', id: 'AppProductionErr', key: 'appproduction_err_percent'},
    {name: '风机状态异常', id: 'StateErr', key: 'state_err_percent'}
]
//故障处理问题定位
export let faultPositions = [{name: '集控', id: 'CENTER'}, {name: '站端', id: 'STATION'}]

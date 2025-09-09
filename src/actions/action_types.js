/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/19
 * 
 * @author yiyang.chen
 * @date 2021/12/23
 * @deprecated redux action声明使用官方推荐redux-tool完成，本文件逐步弃用
 */
//redux Action
export let GET_TREE = 'getTree'
export let GET_SUMMARY = 'getSummary'
export let GET_MODEL_REPORT = 'modelReport'
export let GET_MANUFACTURER = 'getManufacturer'
export let GET_FACTORY = 'getFactory'
export let GET_WTG_DETAIL = 'getWTGDetail'
export let GET_EXCEPTION = 'getException'
export let COUNT_SOLVED = 'countSolved'
export let GET_QUESTION_DETAIL = 'getQuestionDetail'
export let GET_QUESTION_SOLUTION = 'getQuestionSolution'
export let GET_FAULT_CODE = 'getFaultCode'
export let GET_EX_SOLUTION = 'getExSolution'
export let CREATE_SOLUTION = 'createSolution'
export let SUBMIT_SOLUTION = 'submitSolution'
export let DOWNLOAD_LOG = 'downloadLog'
export let RESET_SOLUTION = 'resetSolution'
export let RESET_PAGE = 'resetTable'

// 获取系统配置相关的数据（配置json、区域信息、设备树）
export const COMMON_INIT_SYS = 'common_init_sys'
export const COMMON_CHANGE_LOADING = 'common_toggle_loading'

//用户操作Action
//质量报表页面
export let CHANGE_REPORT = '切换报表'
export let CHANGE_GROUP = '切换聚合选项'
export let CHANGE_WTG = '切换风机'
export let CHANGE_TIME = '切换日期范围'
export let QUERY = '查询'
export let EXPORT = '导出'

//IP配制页面
//获取节点信息
export let GET_NODES = 'getNodes'
//修改节点信息
export let CONFIG_NODE = 'configNode'
//添加节点
export let ADD_NODE = 'addNode'
//删除节点
export let DELETE_NODE = 'deleteNode'
//数据对比页面
//获取设备树
export let GET_BAY_TREE = 'getBayTree'
//获取测点树
export let GET_POINT_TREE = 'getPointTree'
//实时数据对比
export let GET_REALTIME_DATA = 'getRealTimeData'
//历史数据对比
export let GET_HISTORY_DATA = 'getHistoryData'


//首页
// 仪表盘/地图数据/排名 所需数据
export const HOME_GET_DASHBORAD_VIEW = 'home_get_dashboard_view'
// 当前区域别名
export const HOME_UPDATE_CURRENT_AREAS_ALIAS = 'home_update_current_areas_alias'

//数据质量分析报表
// 获取表数据
export const ANALYSIS_TABLE_QUERY = 'analysis_table_query'
// 导出表数据
export const ANALYSIS_TABLE_EXPORT = 'analysis_table_export'


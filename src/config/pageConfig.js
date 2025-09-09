import DataQualityReport from '../pages/DataQualityReport/DataQualityReport'
import Home from '../pages/Home'
import DataQualityAnalysis from '../pages/DataQualityAnalysis'
import DataCompare from '../pages/DataCompare/DataCompare'
import FaultDeal from '../pages/FaultDeal/FaultDeal'
import IpConfig from '../pages/IpConfig/IpConfig'
import { PAGE_PATH } from '../common/constants'

/**
 * 新增页面需要在此处配置,格式为:
 * {
 *   id:"页面id，自定义，不能重复",
 *   title:"页面标题",
 *   icon:"导航栏图标，放置在src/asset/images目录下"，
 *   component:"页面对应的组件",
 *   path:"页面的路由,不能重复",
 *   pid:"页面的父id,表示该页面是某一页面的子页面，其父页面的id为该pid,如果是顶级菜单，则不配置",
 *   full: 是否默认全屏展示
 * }
 */
export const PAGES = [
    {
        'id': 'home',
        'title': '数据质量首页',
        'icon': 'menu_report.png',
        'component': Home,
        'path': PAGE_PATH.HOME,
        'pid': '',
        'fullWindow': true
    },
    {
        'id': 'data_quality_analysis',
        'title': '数据质量分析',
        'icon': 'menu_report.png',
        'component': DataQualityAnalysis,
        'path': PAGE_PATH.DATA_QUALITY_ANALYSIS,
        'pid': ''
    },
    {
        'id': 'data_quality_report',
        'title': '质量报表',
        'icon': 'menu_report.png',
        'component': DataQualityReport,
        'path': PAGE_PATH.DATA_QUALITY_REPORT,
        'pid': ''
    },
    {
        'id': 'fault_deal',
        'title': '故障处理',
        'icon': 'menu_fault_deal.png',
        'component': FaultDeal,
        'path': PAGE_PATH.FAULT_DEAL,
        'pid': ''
    },
    {
        'id': 'data_compare',
        'title': '数据对比',
        'icon': 'menu_data_compare.png',
        'component': DataCompare,
        'path': PAGE_PATH.DATA_COMPARE,
        'pid': ''
    },
    {
        'id': 'ip_config',
        'title': 'IP配置',
        'icon': 'menu_ip.png',
        'component': IpConfig,
        'path': PAGE_PATH.IP_CONFIG,
        'pid': ''
    },
]

export const PAGE_MAP_PATH = PAGES.reduce((p, c) => ({ ...p, [c.path]: c }), {})
export const PAGE_MAP_ID = PAGES.reduce((p, c) => ({ ...p, [c.id]: c }), {})
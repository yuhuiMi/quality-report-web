/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/12
 */
import React, { Component } from 'react'
import { connect } from 'react-redux'
import moment from 'moment'
import { message } from 'antd'
import { ReportType } from '../../components/ReportType'
import { GroupType } from '../../components/GroupType'
import { WTGSelect } from '../../components/WTGSelect'
import { SummaryTable } from '../../components/Tables/SummaryTable'
import ModelTable from '../../components/Tables/ModelTable'
import { ManufacturerTable } from '../../components/Tables/ManufacturerTable'
import { FactoryTable } from '../../components/Tables/FactoryTable'
import { DetailModal } from '../../components/DetailModal'
import { Loading } from '../../components/Loading'
import { getFactory, getManufacturer, getModelReport, getSummary, getWTGDetail } from '../../redux/slices/dataQualityReportSlice'

import '../index.css'
import { tablePageSize, groupTypes, reportTypes } from '../../config/tableConfig'
import { CHANGE_GROUP, CHANGE_REPORT, CHANGE_TIME, CHANGE_WTG, EXPORT, QUERY } from '../../actions/action_types'
import { LogUtils } from '../../common/logUtils'
// eslint-disable-next-line
import My97DatePicker from "../../components/My97DatePicker";
import { faultTypes } from '../../config/tabConfig'
import { FaultUtils } from '../../common/faultUtils'

let summaryPage = 1
let summaryPageSize = Number(tablePageSize[0])
let modelPage = 1
let modelPageSize = Number(tablePageSize[0])
let manufacturerPage = 1
let manufacturerPageSize = Number(tablePageSize[0])
let factoryPage = 1
let factoryPageSize = Number(tablePageSize[0])

class DataQualityReport extends Component {

    constructor(props) {
        super(props)
        this.state = {
            currentTable: 0,
            showGroupType: true,
            wtg_alias: '',
            start_time: moment().format('YYYY-MM-DD'),
            end_time: moment().format('YYYY-MM-DD'),
            group_item: 'fac_name,year',
            showType: 'fac_name',
            showTime: 'year',
            showDetail: false,
            currentWTG: {},
            summaryOrder: ''
        }
    }

    componentDidMount() {
        document.title = '质量报表'
    }

    resetPage() {
        summaryPage = 1
        modelPage = 1
        manufacturerPage = 1
        factoryPage = 1
    }


    onReportChanged = (title, index) => {
        LogUtils.addLog(CHANGE_REPORT, title)
        this.resetPage()
        this.setState({
            currentTable: index,
            showGroupType: index === 0
        })
    };

    onGroupChanged = (obj, time) => {
        LogUtils.addLog(CHANGE_GROUP, `${obj},${time}`)
        this.resetPage()
        this.setState({
            group_item: `${obj},${time}`
        })
    };

    gotoFault = (record, tag) => {
        let { time, wtg_alias, wtg_name } = record
        let fault_id = faultTypes.find(item => item.key === tag).id
        FaultUtils.saveSelectedFault(wtg_alias, wtg_name, time, fault_id)
    };

    onWtgChecked = (wtg_alias) => {
        LogUtils.addLog(CHANGE_WTG, wtg_alias)
        this.resetPage()
        this.setState({
            wtg_alias
        })
    };

    onRangeChanged = (range) => {
        LogUtils.addLog(CHANGE_TIME, range)
        this.resetPage()
        this.setState({
            start_time: range[0],
            end_time: range[1]
        })
    };

    query = () => {
        if (!this.state.wtg_alias) {
            message.error('请先选择风机')
            return
        }
        //***********************my97组件范围筛选**********************
        this.setState({
            start_time: document.getElementById('d4311').value,
            end_time: document.getElementById('d4312').value
        }, this.handleData)
        //***********************my97组件范围筛选**********************
        //若使用my97组件，则使用以上代码进行时间范围筛选，并注释掉下面这一行
        //this.handleData();
    };

    onSummaryTableChanged = (page, pageSize, sorter) => {
        let { columnKey = '', order = '' } = sorter
        this.setState({
            summaryOrder: columnKey && order ? `${columnKey} ${order === 'ascend' ? 'asc' : 'desc'}` : ''
        }, () => {
            summaryPage = page
            summaryPageSize = pageSize
            this.query()
        })
    };


    onModelTableChanged = (page, pageSize) => {
        modelPage = page
        modelPageSize = pageSize
        this.query()
    };


    onManfacTableChanged = (page, pageSize) => {
        manufacturerPage = page
        manufacturerPageSize = pageSize
        this.query()
    };

    onFactoryTableChanged = (page, pageSize) => {
        factoryPage = pageSize
        factoryPageSize = pageSize
        this.query()
    };

    onLookDetail = async (record) => {
        await this.props.getWTGDetail(record.time, record.wtg_alias)
        if (this.props.wtgDetailSuccess) {
            this.setState({
                showDetail: true,
                currentWTG: record
            })
        }
    };

    export = () => {
        if (!this.state.wtg_alias) {
            message.error('请先选择风机')
            return
        }
        this.handleData(true)
    };

    /**
     * 处理数据
     * @param isExport 是否时导出功能
     */
    handleData = (isExport = false) => {
        LogUtils.lastIsQueryAction()
        //额外的参数，导出时用，下标为0是save_type，下标为1是filed_cols，下标为2是header_cols
        let extraParam = []
        if (isExport) {
            extraParam[0] = 'xls'
        }
        let { currentTable, start_time, end_time, wtg_alias, group_item, summaryOrder } = this.state
        let { summaryData, modelData, manufacturerData, factoryData } = this.props
        switch (currentTable) {
            case 0:
                this.setState({
                    showType: group_item.split(',')[0],
                    showTime: group_item.split(',')[1]
                }, () => {
                    if (isExport) {
                        if (!summaryData.total) {
                            message.error('空数据')
                            return
                        }
                        if (this.state.showType === 'fac_name') {
                            extraParam[1] = 'row_no,time,fac_name,normal_percent,system_err_percent,device_err_percent,kwh2_err_percent,appproduction_err_percent,state_err_percent'
                            extraParam[2] = '序号,时间,风场名称,数据质量,系统异常,设备异常,电量表读数跳变,电量总电度异常,风机状态异常'
                        } else {
                            extraParam[1] = 'row_no,time,wtg_name,wtg_model_name,normal_percent,system_err_percent,device_err_percent,kwh2_err_percent,appproduction_err_percent,state_err_percent'
                            extraParam[2] = '序号,时间,风机名称,风机型号,数据质量,系统异常,设备异常,电量表读数跳变,电量总电度异常,风机状态异常'
                        }
                        if (!LogUtils.lastIsQueryAction()) {
                            this.props.getSummary(...LogUtils.lastExportAction(currentTable).target)
                            LogUtils.addLog(EXPORT, LogUtils.lastExportAction(currentTable).target, currentTable)
                            return
                        }
                    }
                    LogUtils.addLog(isExport ? EXPORT : QUERY, [start_time, end_time, wtg_alias, group_item, summaryPage, summaryPageSize, summaryOrder, ...extraParam], currentTable)
                    this.props.getSummary(start_time, end_time, wtg_alias, group_item, summaryPage, summaryPageSize, summaryOrder, ...extraParam)
                })
                break
            case 1:
                if (isExport) {
                    if (!modelData.total) {
                        message.error('空数据')
                        return
                    }
                    extraParam[1] = 'row_no,normal_percent,wtg_model_name,wtg_manufacturer,wtg_num'
                    extraParam[2] = '排名,数据质量,风机型号,厂家名称,风机台数'
                    if (!LogUtils.lastIsQueryAction()) {
                        this.props.getModelReport(...LogUtils.lastExportAction(currentTable).target)
                        LogUtils.addLog(EXPORT, LogUtils.lastExportAction(currentTable).target, currentTable)
                        return
                    }
                }
                LogUtils.addLog(isExport ? EXPORT : QUERY, [start_time, end_time, wtg_alias, modelPage, modelPageSize, ...extraParam], currentTable)
                this.props.getModelReport(start_time, end_time, wtg_alias, modelPage, modelPageSize, ...extraParam)
                break
            case 2:
                if (isExport) {
                    if (!manufacturerData.total) {
                        message.error('空数据')
                        return
                    }
                    extraParam[1] = 'row_no,wtg_manufacturer,wtg_num,normal_percent,start_time,end_time'
                    extraParam[2] = '排名,厂家名称,风机台数,数据质量,起始时间,结束时间'
                    if (!LogUtils.lastIsQueryAction()) {
                        this.props.getManufacturer(...LogUtils.lastExportAction(currentTable).target)
                        LogUtils.addLog(EXPORT, LogUtils.lastExportAction(currentTable).target, currentTable)
                        return
                    }
                }
                LogUtils.addLog(isExport ? EXPORT : QUERY, [start_time, end_time, wtg_alias, manufacturerPage, manufacturerPageSize, ...extraParam], currentTable)
                this.props.getManufacturer(start_time, end_time, wtg_alias, manufacturerPage, manufacturerPageSize, ...extraParam)
                break
            case 3:
                if (isExport) {
                    if (!factoryData.total) {
                        message.error('空数据')
                        return
                    }
                    //此表由于最后一个单元格需要合并，因此移交后台处理
                    extraParam[1] = 'row_no,fac_name,normal_percent,wtg_num'
                    extraParam[2] = '排名,风场名称,数据质量,风机台数'
                    if (!LogUtils.lastIsQueryAction()) {
                        this.props.getFactory(...LogUtils.lastExportAction(currentTable).target)
                        LogUtils.addLog(EXPORT, LogUtils.lastExportAction(currentTable).target, currentTable)
                        return
                    }
                }
                LogUtils.addLog(isExport ? EXPORT : QUERY, [start_time, end_time, wtg_alias, factoryPage, factoryPageSize, ...extraParam], currentTable)
                this.props.getFactory(start_time, end_time, wtg_alias, factoryPage, factoryPageSize, ...extraParam)
                break
            default:
                break
        }
    };


    render() {
        let { currentTable, showGroupType, showType, showTime, showDetail, currentWTG } = this.state
        return (
            <div className="container">
                <div>
                    <ReportType titles={reportTypes} onReportChanged={this.onReportChanged} />
                    <div style={{
                        display: showGroupType ? 'inline-block' : 'none'
                    }}>
                        <GroupType groups={groupTypes} onGroupChanged={this.onGroupChanged} />
                    </div>
                    <WTGSelect wtgData={this.props.treeData} onWtgChecked={this.onWtgChecked} />
                    {/*TimeSelect组件和My97DatePicker组件互斥，需求使用my97组件，但作为开发者来说更建议使用my97组件*/}
                    {/*<TimeSelect onRangeChanged={this.onRangeChanged}/>*/}
                    <My97DatePicker />
                    <span className="search-btn" onClick={this.query}>
                        查询
                    </span>
                    <span className="export-btn" onClick={this.export}>导出</span>
                </div>
                <div className="table-wrap">
                    <SummaryTable style={{
                        display: currentTable === 0 ? 'block' : 'none'
                    }} tableData={this.props.summaryData} showType={showType}
                        showTime={showTime}
                        onGotoFault={this.gotoFault}
                        onTableChanged={this.onSummaryTableChanged}
                        onLookDetail={this.onLookDetail} />
                    <ModelTable style={{
                        display: currentTable === 1 ? 'block' : 'none'
                    }} tableData={this.props.modelData}
                        onTableChanged={this.onModelTableChanged} />
                    <ManufacturerTable style={{
                        display: currentTable === 2 ? 'block' : 'none'
                    }} tableData={this.props.manufacturerData} onTableChanged={this.onManfacTableChanged} />
                    <FactoryTable style={{
                        display: currentTable === 3 ? 'block' : 'none'
                    }} tableData={this.props.factoryData}
                        onTableChanged={this.onFactoryTableChanged} />
                </div>
                <Loading show={this.props.loading} />
                <DetailModal title={'数据质量分析'}
                    visible={showDetail}
                    wtg={currentWTG}
                    data={this.props.wtgDetailData}
                    onCancel={() => this.setState({ showDetail: false })}
                    footer={null} />
            </div>
        )
    }
}

export default connect(
    state => ({
        treeData: state.common.tree.data,
        treeSuccess: state.common.tree.success,
        loading: state.dataQualityReport.summary.loading || state.dataQualityReport.modelReport.loading || state.dataQualityReport.manufacturer.loading || state.dataQualityReport.factory.loading || state.dataQualityReport.wtgDetail.loading,
        summaryData: state.dataQualityReport.summary.tableData,
        modelData: state.dataQualityReport.modelReport.tableData,
        manufacturerData: state.dataQualityReport.manufacturer.tableData,
        factoryData: state.dataQualityReport.factory.tableData,
        wtgDetailData: state.dataQualityReport.wtgDetail.detailData,
        wtgDetailSuccess: state.dataQualityReport.wtgDetail.success
    }),
    dispatch => ({
        getSummary: (start_time, end_time, wtg_alias, group_item, page_num, page_size, order_col, save_type, field_cols, header_cols) => dispatch(getSummary(start_time, end_time, wtg_alias, group_item, page_num, page_size, order_col, save_type, field_cols, header_cols)),
        getModelReport: (start_time, end_time, wtg_alias, page_num, page_size, save_type, field_cols, header_cols) => dispatch(getModelReport(start_time, end_time, wtg_alias, page_num, page_size, save_type, field_cols, header_cols)),
        getManufacturer: (start_time, end_time, wtg_alias, page_num, page_size, save_type, field_cols, header_cols) => dispatch(getManufacturer(start_time, end_time, wtg_alias, page_num, page_size, save_type, field_cols, header_cols)),
        getFactory: (start_time, end_time, wtg_alias, page_num, page_size, save_type, field_cols, header_cols) => dispatch(getFactory(start_time, end_time, wtg_alias, page_num, page_size, save_type, field_cols, header_cols)),
        getWTGDetail: (date_time, wtg_alias) => dispatch(getWTGDetail(date_time, wtg_alias))
    })
)(DataQualityReport)

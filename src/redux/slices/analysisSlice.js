import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import moment from 'moment'
import { EXPORT_TYPE, SCOPE_TYPE, TIME_UNIT } from '../../common/constants'
import { apiPost, extractResData } from '../../common/netUtils'
import { ApiThunkFactory } from '../utils'
import { toggleLoading } from './commonSlice'
import { logout } from './userSlice'

const initialState = {
    data: {
        total: 0,
        total_pages: 1,
        current_page: 1,
        rows: []
    },
    orderCols: undefined,
    currentAlias: []
}

export const analysisSlice = createSlice({
    name: 'analysis',
    initialState,
    reducers: {
        updateCurrentAlias: (state, { payload }) => {
            state.currentAlias = payload || []
        }
    },
    extraReducers(builder) {
        builder
            .addCase(fetchAnalysisReport.pending, (state) => {
                state.data.rows = []
                state.orderCols = undefined;
            })
            .addCase(fetchAnalysisReport.fulfilled, (state, action) => {
                state.data = action.payload;
                state.orderCols = action.meta?.arg?.orderCols;
            })
    }
})

const mapToAnalysisTime = (time) => {
    switch (time) {
        case TIME_UNIT.YEAR: return ['YYYY', 'year']
        case TIME_UNIT.MONTH: return ['YYYY-MM', 'month']
        case TIME_UNIT.DAY: return ['YYYY-MM-DD', 'day']
        default: return ['YYYY-MM-DD HH:mm:ss', 'hour']
    }
}

const mapToAnalysisScope = (scope) => {
    switch (scope) {
        case SCOPE_TYPE.TOTAL: return 'total'
        case SCOPE_TYPE.REGION: return 'region_name'
        case SCOPE_TYPE.FAC: return 'fac_name'
        case SCOPE_TYPE.DEVICE: return 'wtg_name'
        default: return 'region_name'
    }
}

/**
 * 数据质量分析报表查询
 * @param {Date} st 开始时间
 * @param {Date} et 结束时间
 * @param {[string]} alias 别名数组
 * @param {string} timeUnit 时间粒度 @see TIME_UNIT
 * @param {string} scopeUnit 范围粒度 @see SCOPE_TYPE
 * @param {number} pageNum 页码，1开始
 * @param {number} pageSize 
 * @param {string} orderCols 自定义排序列，不指定则默认按时间+风W机/风场升序排序; 格式为：6个异常+一个数据质量+完整率+正确率+有效性中一个返回字段名 排序方式，如: "system_err_percent desc"
 */
export const fetchAnalysisReport = new ApiThunkFactory('analysis/reportData', ({
    st, et, alias = [], timeUnit, scopeUnit, pageNum, pageSize, orderCols
}) => {
    const url = 'dashboard/newReport'
    let [, time] = mapToAnalysisTime(timeUnit)
    let scope = mapToAnalysisScope(scopeUnit)
    return apiPost(url, {
        start_time: st,
        end_time: et,
        alias: alias.map(alias => `'${alias}'`).join(','),
        group_item: `${time},${scope}`,
        page_num: pageNum + '',
        page_size: pageSize + '',
        order_cols: orderCols
    }).then(res => extractResData(url, res))
}, createAsyncThunk).withLoading(toggleLoading).withAuth(logout).build()

export const exportAnalysisReport = new ApiThunkFactory('analysis/reportDataExport', ({
    field_cols, header_cols, save_type = EXPORT_TYPE.XLS, st, et, alias = [], timeUnit, scopeUnit, pageNum, pageSize, orderCols
}) => {
    const url = 'dashboard/newReport'
    let [dateFmt, time] = mapToAnalysisTime(timeUnit)
    let scope = mapToAnalysisScope(scopeUnit)

    return apiPost(url, Object.assign({
        start_time: st,
        end_time: et,
        alias: alias.map(alias => `'${alias}'`).join(','),
        group_item: `${time},${scope}`,

        order_cols: orderCols,
        field_cols: field_cols,
        header_cols: header_cols,
        save_type: save_type
    }, pageSize !== undefined && pageNum !== undefined ? {
        page_num: pageNum,
        page_size: pageSize,
    } : {}))
}, createAsyncThunk).withLoading(toggleLoading).withAuth(logout).build()

export const { updateCurrentAlias } = analysisSlice.actions

export const currentAliasSelector = state => state.analysis.currentAlias

export default analysisSlice.reducer
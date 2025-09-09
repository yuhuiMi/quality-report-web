import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiGet, apiPost } from '../../common/netUtils'
import { tablePageSize } from '../../config/tableConfig'
import { ApiThunkFactory } from '../utils'
import { resetPage } from './commonSlice'
import { logout } from './userSlice'

const initialSummary = {
    loading: false,
    message: '',
    success: true,
    tableData: []
}
const initialModel = {
    loading: false,
    success: true,
    message: '',
    tableData: []
}
const initialManufacturer = {
    loading: false,
    success: true,
    message: '',
    tableData: []
}
const initialFactory = {
    loading: false,
    success: true,
    message: '',
    tableData: []
}

const initialState = {
    summary: initialSummary,
    modelReport: initialModel,
    manufacturer: initialManufacturer,
    factory: initialFactory,
    wtgDetail: {
        loading: false,
        message: '',
        success: true,
        detailData: {}
    }
}

export const dataQualityReportSlice = createSlice({
    name: 'dataQualityReport',
    initialState,
    extraReducers(builder) {
        builder
            .addCase(getSummary.pending, (state) => {
                state.summary.loading = true
                state.summary.message = ''
                state.summary.success = false
            })
            .addCase(getSummary.fulfilled, (state, action) => {
                state.summary.loading = false
                state.summary.message = action.payload.data.message
                state.summary.success = true
                state.summary.tableData = action.payload.data.data
            })
            .addCase(getSummary.rejected, (state, action) => {
                state.summary.loading = false
                state.summary.message = action.payload.data.message
                state.summary.success = false
            })

            .addCase(getModelReport.pending, (state, action) => {
                state.modelReport.loading = true
                state.modelReport.message = ''
                state.modelReport.success = false
            })
            .addCase(getModelReport.fulfilled, (state, action) => {
                state.modelReport.loading = false
                state.modelReport.success = true
                state.modelReport.message = action.payload.data.message
                state.modelReport.tableData = action.payload.data.data
            })
            .addCase(getModelReport.rejected, (state, action) => {
                state.modelReport.loading = false
                state.modelReport.success = false
                state.modelReport.message = action.payload.data.message
            })
            .addCase(getManufacturer.pending, (state, action) => {
                state.manufacturer.loading = true
                state.manufacturer.message = ''
                state.manufacturer.success = false
            })
            .addCase(getManufacturer.fulfilled, (state, action) => {
                state.manufacturer.loading = false
                state.manufacturer.success = true
                state.manufacturer.message = action.payload.data.message
                state.manufacturer.tableData = action.payload.data.data
            })
            .addCase(getManufacturer.rejected, (state, action) => {
                state.manufacturer.loading = false
                state.manufacturer.success = false
                state.manufacturer.message = action.payload.data.message
            })

            .addCase(getFactory.pending, (state, action) => {
                state.factory.loading = true
                state.factory.message = ''
                state.factory.success = false
            })
            .addCase(getFactory.fulfilled, (state, action) => {
                state.factory.loading = false
                state.factory.success = true
                state.factory.message = action.payload.data.message
                state.factory.tableData = action.payload.data.data
            })
            .addCase(getFactory.rejected, (state, action) => {
                state.factory.loading = false
                state.factory.success = false
                state.factory.message = ''
            })
            .addCase(getWTGDetail.pending, (state, action) => {
                state.wtgDetail.loading = true
                state.wtgDetail.success = false
            })
            .addCase(getWTGDetail.fulfilled, (state, action) => {
                state.wtgDetail.loading = false
                state.wtgDetail.success = true
                state.wtgDetail.message = action.payload.data.message
                state.wtgDetail.detailData = action.payload.data.data
            })
            .addCase(getWTGDetail.rejected, (state, action) => {
                state.wtgDetail.loading = false
                state.wtgDetail.success = false
                state.wtgDetail.message = action.payload.data.message
            })

            .addCase(resetPage, (state) => {
                state.summary = initialSummary
                state.modelReport = initialModel
                state.manufacturer = initialManufacturer
                state.factory = initialFactory
            })
    }
})

//获取/导出综合报表数据
export const getSummary = new ApiThunkFactory('dataQualityReport/getSummary', (start_time, end_time, wtg_alias, group_item, page_num, page_size = Number(tablePageSize[0]), order_cols = '', save_type, field_cols, header_cols) =>
    apiPost('dqComplexQuery', {
        start_time,
        end_time,
        wtg_alias,
        group_item: group_item + '',
        page_num: page_num + '',
        page_size: page_size + '',
        order_cols,
        save_type,
        field_cols,
        header_cols
    }),createAsyncThunk).withAuth(logout).build()
//获取/导出风机型号维度报表数据
export const getModelReport = new ApiThunkFactory('dataQualityReport/getModelReport', (start_time, end_time, wtg_alias, page_num, page_size = Number(tablePageSize[0]), save_type, field_cols, header_cols) =>
    apiPost('wtgModelCompaQuery', {
        start_time,
        end_time,
        wtg_alias,
        page_num: page_num + '',
        page_size: page_size + '',
        save_type,
        field_cols,
        header_cols
    }),createAsyncThunk).withAuth(logout).build()
//获取/导出厂家维度报表数据
export const getManufacturer = new ApiThunkFactory('dataQualityReport/getManufacturer', (start_time, end_time, wtg_alias, page_num, page_size = Number(tablePageSize[0]), save_type, field_cols, header_cols) =>
    apiPost('wtgManuCompaQuery', {
        start_time,
        end_time,
        wtg_alias,
        page_num: page_num + '',
        page_size: page_size + '',
        save_type,
        field_cols,
        header_cols
    }),createAsyncThunk).withAuth(logout).build()
//获取/导出风场维度报表数据
export const getFactory = new ApiThunkFactory('dataQualityReport/getFactory', (start_time, end_time, wtg_alias, page_num, page_size = Number(tablePageSize[0]), save_type, field_cols, header_cols) =>
    apiPost('facCompaQuery', {
        start_time,
        end_time,
        wtg_alias,
        page_num: page_num + '',
        page_size: page_size + '',
        save_type,
        field_cols,
        header_cols
    }),createAsyncThunk).withAuth(logout).build()
//获取风场详情
export const getWTGDetail = new ApiThunkFactory('dataQualityReport/getWTGDetail', (data_time, wtg_alias) =>
    apiGet('wtgDailyMinuteData', { date_time: data_time, wtg_alias: wtg_alias }),createAsyncThunk).withAuth(logout).build()

export default dataQualityReportSlice.reducer
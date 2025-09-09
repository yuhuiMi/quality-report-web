import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { COMPRESS } from '../../common/constants'
import { apiGet, apiPost } from '../../common/netUtils'
import { tablePageSize } from '../../config/tableConfig'
import { ApiThunkFactory } from '../utils'
import { resetPage } from './commonSlice'
import { logout } from './userSlice'

const initialState = {
    loading: false,
    success: true,
    message: '',
    tableData: {},
    faultCode: {
        data: {}
    },
    solvedCount: {
        success: true,
        loading: false,
        data: {},
        message: ''
    },
    questionDetail: {
        loading: false,
        data: {}
    },
    questionSolution: {
        data: {}
    },
    questionExSolution: {
        loading: false,
        data: {}
    },
    logDownload: {
        success: false,
        loading: false,
        data: {},
        message: '',
        code: -1
    }
}

export const faultDealSlice = createSlice({
    name: 'faultDeal',
    initialState,
    reducers: {},
    extraReducers(builder) {
        builder
            .addCase(getException.pending, (state, action) => {
                state.loading = true
                state.message = ''
                state.success = false
            })
            .addCase(getException.fulfilled, (state, action) => {
                state.loading = false
                state.success = true
                state.message = action.payload.data.message
                state.tableData = action.payload.data.data
            })
            .addCase(getException.rejected, (state, action) => {
                state.loading = false
                state.success = false
                state.message = ''
            })
            .addCase(countSolved.pending, (state, action) => {
                state.solvedCount.loading = true
                state.solvedCount.message = ''
                state.solvedCount.success = false
            })
            .addCase(countSolved.fulfilled, (state, action) => {
                state.solvedCount.loading = false
                state.solvedCount.success = true
                state.solvedCount.data = action.payload.data.data
                state.solvedCount.message = action.payload.data.message
            })
            .addCase(countSolved.rejected, (state, action) => {
                state.solvedCount.loading = false
                state.solvedCount.success = false
                state.solvedCount.data = {}
                state.solvedCount.message = action.payload.data.message
            })
            .addCase(getQuestionDetail.pending, (state, action) => { state.questionDetail.loading = true })
            .addCase(getQuestionDetail.fulfilled, (state, action) => {
                state.questionDetail.loading = false
                state.questionDetail.data = action.payload.data.data
            })
            .addCase(getQuestionDetail.rejected, (state, action) => {
                state.questionDetail.loading = false
                state.questionDetail.data = {}
            })
            .addCase(getQuestionSolution.fulfilled, (state, action) => { state.questionSolution.data = action.payload.data.data })
            .addCase(getQuestionSolution.rejected, (state, action) => { state.questionSolution.data = {} })
            .addCase(downloadLog.pending, (state, action) => {
                state.logDownload.loading = true
                state.logDownload.success = false
            })
            .addCase(downloadLog.fulfilled, (state, action) => {
                const { data } = action.payload
                state.logDownload.loading = false
                if (data.code === COMPRESS.SUCCESS) {
                    state.logDownload.success = true
                    state.logDownload.data = data.data
                    state.logDownload.code = data.code
                    state.logDownload.message = data.message
                } else {
                    state.logDownload.success = false
                    state.logDownload.code = data.code
                    state.logDownload.message = data.message
                }
            })
            .addCase(downloadLog.rejected, (state, action) => {
                state.logDownload.loading = false
                state.logDownload.success = false
                state.logDownload.message = action.payload.data.message
            })
            .addCase(getFaultCode.fulfilled, (state, action) => { state.faultCode.data = action.payload.data.data })
            .addCase(getExSolution.pending, (state, action) => { state.questionExSolution.loading = true })
            .addCase(getExSolution.fulfilled, (state, action) => {
                state.questionExSolution.loading = false
                state.questionExSolution.data = action.payload.data.data
            })
            .addCase(getExSolution.rejected, (state, action) => {
                state.questionExSolution.loading = false
                state.questionExSolution.data = null
            })
            .addCase(resetPage, (state) => {
                state.loading = false
                state.success = true
                state.message = ''
                state.tableData = {}
            })
    }
})

//获取异常处理
export const getException = new ApiThunkFactory('faultDeal/getException', (start_time, end_time, wtg_alias, err_type, page_num, page_size = Number(tablePageSize[0]),
    order_col = 'err_task_id asc,question_id asc',
    err_question_id = '',
    device_name = '',
    soluted_flag = '') =>
    apiPost('questionReasonQuery', {
        start_time,
        end_time,
        wtg_alias,
        err_type,
        page_num: `${page_num}`,
        page_size: `${page_size}`,
        order_col,
        err_question_id,
        device_name,
        soluted_flag
    }),createAsyncThunk).withAuth(logout).build()
//获取异常统计
export const countSolved = new ApiThunkFactory('faultDeal/getCountSolved', (start_time, end_time, wtg_alias, err_type) =>
    apiPost('questionSolutedCount', {
        start_time,
        end_time,
        wtg_alias,
        err_type
    }),createAsyncThunk).withAuth(logout).build()
//获取问题详细描述
export const getQuestionDetail = new ApiThunkFactory('faultDeal/getQuestionDetail', (question_id) => apiGet('questionDetailQuery', { question_id }),createAsyncThunk).withAuth(logout).build()
//获取问题解决方案
export const getQuestionSolution = new ApiThunkFactory('faultDeal/getQuestionSolution', solution_id => apiGet('questionSolutionQuery', { solution_id }),createAsyncThunk).withAuth(logout).build()
//获取未闭环的问题类型
export const getFaultCode = new ApiThunkFactory('faultDeal/getFaultCode', () => apiGet('faultCodeQuery'),createAsyncThunk).withAuth(logout).build()
//获取未闭环的问题解决方案
export const getExSolution = new ApiThunkFactory('faultDeal/getExSolution', (err_type, fc_id, page_num, page_size) => apiPost('questionExSolutionQuery', {
    err_type,
    fc_id,
    page_num: `${page_num}`,
    page_size: `${page_size}`
}),createAsyncThunk).withAuth(logout).build()
//创建新的解决方案
export const createSolution = new ApiThunkFactory('faultDeal/createSolution', (err_type, fc_id, solution_desc, creator_name) => apiPost('questionSolutionCreate', {
    err_type,
    fc_id,
    solution_desc,
    creator_name
}),createAsyncThunk).withAuth(logout).build()
//重置问题解决方案
export const resetSolution = new ApiThunkFactory('faultDeal/resetSolution', (question_id) => apiGet('questionUnsolute', { question_id }),createAsyncThunk).withAuth(logout).build()
//提交问题解决方案
export const submitSolution = new ApiThunkFactory('faultDeal/submitSolution', (question_id, err_type, fault_node, fc_id, solution_id = '') => apiPost('questionSolutionSubmit', {
    question_id, err_type, fault_node, fc_id, solution_id: solution_id ? Number(solution_id) : ''
}),createAsyncThunk).withAuth(logout).build()
//下载日志
export const downloadLog = new ApiThunkFactory('faultDeal/downloadLog', (question_id) => apiGet('questionLogCompress', { question_id }),createAsyncThunk).withAuth(logout).build()

export default faultDealSlice.reducer
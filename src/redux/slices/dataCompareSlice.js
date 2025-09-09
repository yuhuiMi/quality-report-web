import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { mockCurveData } from '../../common/commonUtils'
import { apiGet } from '../../common/netUtils'
import { ApiThunkFactory } from '../utils'
import { resetPage } from './commonSlice'
import { logout } from './userSlice'

const initialState = {
    bayTree: {
        data: {}
    },
    pointTree: {
        data: {}
    },
    realtimePoint: {
        loading: false,
        message: '',
        success: false,
        data: []
    },
    historyPoint: {
        loading: false,
        message: '',
        success: false,
        code: '0000',
        data: mockCurveData()
    }
}

export const dataCompareSlice = createSlice({
    name: 'dataCompare',
    initialState,
    extraReducers(builder) {
        builder
            .addCase(getBayTree.fulfilled, (state, action) => { state.bayTree.data = action.payload.data.data })
            .addCase(getBayTree.rejected, (state) => { state.bayTree.data = {} })
            .addCase(getPointTree.fulfilled, (state, action) => { state.pointTree.data = action.payload.data.data })
            .addCase(getPointTree.rejected, (state) => { state.pointTree.data = {} })
            .addCase(getRealTimeData.pending, (state) => {
                state.realtimePoint.loading = true
                state.realtimePoint.message = ''
            })
            .addCase(getRealTimeData.fulfilled, (state, action) => {
                state.realtimePoint.loading = false
                state.realtimePoint.success = true
                state.realtimePoint.data = action.payload.data.data
            })
            .addCase(getRealTimeData.rejected, (state, action) => {
                state.realtimePoint.loading = false
                state.realtimePoint.success = false
                state.realtimePoint.data = action.payload.data.data
            })
            .addCase(getHistoryData.pending, (state) => {
                state.historyPoint.loading = true
                state.historyPoint.message = ''
                state.historyPoint.code = '0000'
            })
            .addCase(getHistoryData.fulfilled, (state, action) => {
                state.historyPoint.loading = false
                state.historyPoint.success = true
                state.historyPoint.data = action.payload.data.data
                state.historyPoint.message = action.payload.data.message
                state.historyPoint.code = action.payload.data.code
            })
            .addCase(getHistoryData.rejected, (state, action) => {
                state.historyPoint.loading = false
                state.historyPoint.success = false
                state.historyPoint.code = action.payload.data.code
                state.historyPoint.message = action.payload.data.message
                state.historyPoint.data = mockCurveData()
            })
            .addCase(resetPage, (state) => { state.historyPoint.data = mockCurveData() })
    }
})

export const getBayTree = new ApiThunkFactory('dataCompare/bayTree', () => apiGet('dataCompare/bayInfoTree'),createAsyncThunk).withAuth(logout).build()
export const getPointTree = new ApiThunkFactory('dataCompare/pointTree', (bayAlias) => apiGet('dataCompare/observePointTree', { bay_alias: bayAlias }),createAsyncThunk).withAuth(logout).build()
export const getRealTimeData = new ApiThunkFactory('dataCompare/realtimePoint', (pointAlias) => apiGet('dataCompare/realtimeDataNConfig', { point_alias: pointAlias }),createAsyncThunk).withAuth(logout).build()
export const getHistoryData = new ApiThunkFactory('dataCompare/history', ({pointAlias, date}) => apiGet('dataCompare/historyData', { point_alias: pointAlias, date: date }),createAsyncThunk).withAuth(logout).build()

export default dataCompareSlice.reducer
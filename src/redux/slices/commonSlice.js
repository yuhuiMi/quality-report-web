import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import defaultConfig from '../../asset/defaultConfig.json'
import { apiGet, extractResData } from '../../common/netUtils'
import { ApiThunkFactory } from '../utils'

const initialState = {
    config: null,
    loadingMap: {},
    tree: {
        data: [],
        success: true
    },
}

export const commonSlice = createSlice({
    name: 'common',
    initialState,
    reducers: {
        toggleLoading: (state, action) => {
            const map = state.loadingMap
            if (action.payload) {
                if (map[action.payload]) {
                    delete map[action.payload]
                } else {
                    map[action.payload] = true
                }
            }
        },
        // 其他slider中处理
        resetPage: () => { }
    },
    extraReducers(builder) {
        builder
            .addCase(fetchSysConfig.fulfilled, (state, { payload }) => {
                if (!payload) {
                    throw new Error('empty config data when init app')
                }
                state.config = payload
            })
            .addCase(fetchSysConfig.rejected, (state, action) => {
                console.error('fetch init data from server errer, use default config', action.payload)
                state.config = defaultConfig
            })
            .addCase(getTree.fulfilled, (state, action) => {
                state.tree.success = true
                state.tree.data = action.payload.data.data
            })
            .addCase(getTree.rejected, (state) => { state.tree.success = false })
    }
})

export const { toggleLoading, resetPage } = commonSlice.actions

export const fetchSysConfig = new ApiThunkFactory('common/fetchSysConfig', () => {
    const URL_CONFIG = 'dashboard/config'
    return apiGet(URL_CONFIG).then(res => extractResData(URL_CONFIG, res)).then(res => res ? res : {})
}, createAsyncThunk).withLoading(toggleLoading).build()

export const getTree = new ApiThunkFactory('common/getTree', () => apiGet('facAndWtgTree'),createAsyncThunk).build()

export default commonSlice.reducer
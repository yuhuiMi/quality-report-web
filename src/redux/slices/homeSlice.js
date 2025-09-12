import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiGet, extractResData } from '../../common/netUtils'
import { ApiThunkFactory } from '../utils'
import { toggleLoading } from './commonSlice'
import { logout } from './userSlice'

const initialState = {
    view: {
        totalDq: 0,
        totalIntegratedRate: 0,
        totalCorrectness: 0,
        totalValidity: 0,
        detail: [],
        trend: [],
        day: 0,
        month: 0,
        year: 0,
    },
    signal: {
        monitorSignalNum: 0,
        theoryCollSignalNum: 0,
        realCollSignalNum: 0,
    },
    areas: [],
    currentAlias: null,
    mapReady: false
}

export const homeSlice = createSlice({
    name: 'home',
    initialState,
    reducers: {
        updateCurrentAlias: (state, { payload }) => {
            if (state.currentAlias !== payload) {
                state.currentAlias = payload
                state.view = initialState.view
            }
        },
        updateMapReady: (state, { payload }) => { state.mapReady = payload }
    },
    extraReducers(builder) {
        builder
            .addCase(fetchViewData.fulfilled, (state, action) => {
                state.view = { ...action.payload.areaData, ...action.payload.statistic }
                state.signal = action.payload.signalData
            })
            .addCase(fetchViewData.rejected, (state, action) => {
                console.error('error', action.error)
            })
    }
})

export const fetchViewData = new ApiThunkFactory('home/fetchViewData', async ({ alias, showSite }) => {
    const buildQueryString = (baseAlias, showSite) => {
        const params = []
        if (baseAlias) params.push(`regionAlias=${baseAlias}`)
        if (showSite !== undefined) params.push(`showSite=${showSite}`)
        return params.length > 0 ? '?' + params.join('&') : ''
    }
    
    const URL_AREA_DATA = `dashboard/view${buildQueryString(alias, showSite)}`
    const URL_SIGNAL_DATA = `dashboard/signal${buildQueryString(alias)}`
    const URL_STATISTIC_DATA = `dashboard/dqTotal${buildQueryString(alias)}`
    return Promise.all([
        apiGet(URL_AREA_DATA).then(res => extractResData(URL_AREA_DATA, res)),
        apiGet(URL_SIGNAL_DATA).then(res => extractResData(URL_SIGNAL_DATA, res)),
        apiGet(URL_STATISTIC_DATA).then(res => extractResData(URL_STATISTIC_DATA, res)),
    ]).then(values => ({
        areaData: values[0],
        signalData: values[1],
        statistic: values[2]
    }))
}, createAsyncThunk).withLoading(toggleLoading).withAuth(logout).build()

export const currentAliasSelector = state => {
    const currentAlias = state.home.currentAlias
    const geoConfig = state.common.config?.map?.geo || {}
    if (geoConfig[currentAlias]) {
        return currentAlias
    }
    return null
}

export const showSiteSelector = state => {
    return state.common.config?.pageConfig?.home?.showSite || false
}

export const { updateCurrentAlias, updateMapReady } = homeSlice.actions
export default homeSlice.reducer
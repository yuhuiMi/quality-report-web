import { configureStore } from '@reduxjs/toolkit'
import commonReducer from './slices/commonSlice'
import analysisReducer from './slices/analysisSlice'
import dataCompareReducer from './slices/dataCompareSlice'
import dataQualityReportReducer from './slices/dataQualityReportSlice'
import faultDealReducer from './slices/faultDealSlice'
import homeReducer from './slices/homeSlice'
import ipConfigReducer from './slices/ipConfigSlice'
import userReducer from './slices/userSlice'
import deviceReducer from './slices/deviceSlice'

const store = configureStore({
    reducer: {
        common: commonReducer,
        user: userReducer,
        analysis: analysisReducer,
        dataCompare: dataCompareReducer,
        dataQualityReport: dataQualityReportReducer,
        faultDeal: faultDealReducer,
        home: homeReducer,
        ipConfig: ipConfigReducer,
        device: deviceReducer
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware(),
})

export default store
import React from 'react'
import { useEffect } from 'react'
import { Provider, useDispatch } from 'react-redux'
import { fetchSysConfig } from '../redux/slices/commonSlice'
import store from '../redux/store'

export const withProvider = (Story) => (
    <Provider store={store}>
        <Story />
    </Provider>
)

export const withFullScreenContainer = (Story) =>
    <div style={{ width: '100vw', height: '100vh' }}>
        <Story />
    </div>

const CommonStateProvider = (props) => {
    const dispatch = useDispatch()
    useEffect(() => {
        dispatch(fetchSysConfig())
    }, [dispatch])

    return <>{props.children}</>
}

export const withCommonState = (Story) => {

    return <CommonStateProvider>
        <Story />
    </CommonStateProvider>
}



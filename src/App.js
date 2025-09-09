/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/12
 */
import { ConfigProvider, message } from 'antd'
import zh_CN from 'antd/lib/locale-provider/zh_CN'
import moment from 'moment'
import 'moment/locale/zh-cn'
import React, { useEffect, useState } from 'react'
import { connect, Provider, useDispatch, useSelector } from 'react-redux'
import { HashRouter as Router, Navigate, Route, Routes } from 'react-router-dom'
import { inIframe } from './common/commonUtils'
import { authReqMsgSender, authResListener } from './common/windowMsgUtils'
import Layout from './components/Layout'
import { PAGES } from './config/pageConfig'
import { Error401 } from './pages/Error'
import LoadingPage from './pages/Loading'
import { updateCurrentAlias as updateAnalysisAlias } from './redux/slices/analysisSlice'
import { fetchSysConfig } from './redux/slices/commonSlice'
import { deviceTreeSelector, fetchDeviceTree } from './redux/slices/deviceSlice'
import { updateCurrentAlias as updateHomeAlias } from './redux/slices/homeSlice'
import { login } from './redux/slices/userSlice'
import store from './redux/store'

moment.locale('zh-cn')
message.config({
    maxCount: 1,
    duration: 2
})

const ERROR_PAGE_PATH = {
    UNAUTHORIZED: '/401'
}

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError(error) {
        // 更新 state 使下一次渲染能够显示降级后的 UI
        return { hasError: true }
    }

    componentDidCatch(error, errorInfo) {
        // 你同样可以将错误日志上报给服务器
        console.error(error, errorInfo)
    }

    render() {
        if (!this.props.auth) {
            return <Navigate to={ERROR_PAGE_PATH.UNAUTHORIZED} />
        }
        if (this.state.hasError) {
            // 你可以自定义降级后的 UI 并渲染
            return <h1>Something went wrong.</h1>
        }
        return this.props.children
    }
}
const AppErrorBoundary = connect(state => ({ auth: state.user.auth }))(ErrorBoundary)


const AppRoutes = () => {

    const exposePageIds = useSelector(state => state.common.config ? state.common.config.pageConfig.exposePageIds : [])
    const allPages = exposePageIds.map(id => PAGES.find(item => item.id === id))
    const rootId = useSelector(state => state.common.config ? state.common.config.pageConfig.rootId : null)
    const appReady = useSelector(deviceTreeSelector)

    let routes = []
    let rootPagePath
    const rootPage = allPages.find(page => page.id === rootId)
    rootPagePath = rootPage ? rootPage.path : null
    if (allPages && allPages.length > 0) {
        routes.push([...allPages.map(item => {
            const PageComp = item.component
            return <Route key={item.id} exact={item.exact} path={item.path} element={<PageComp />} />
        })])
        rootPagePath = rootPagePath || allPages[0].path
    }

    return <Router>
        {appReady ? <Routes>
            <Route path={'/app'} element={
                <AppErrorBoundary>
                    <Layout />
                </AppErrorBoundary>}>
                {routes}
            </Route>
            <Route path={ERROR_PAGE_PATH.UNAUTHORIZED} exact element={<Error401 />} />
            <Route path={'*'} exact element={<Navigate to={rootPagePath} />} />
        </Routes> : <LoadingPage />}
    </Router>
}

const AppContent = () => {
    const appConfig = useSelector(state => state.common.config)
    const dispatch = useDispatch()
    const [appReady, setAppReady] = useState()

    useEffect(() => {
        dispatch(fetchSysConfig())
    }, [dispatch])

    useEffect(() => {
        if (appConfig) {
            const scadaOrigin = appConfig.browserScadawebUrl
            if (inIframe() && scadaOrigin && scadaOrigin.length > 0) {
                const parentWindow = window.parent
                const distroy = authResListener(({ key, value, node }) => {
                    dispatch(login({ key, value, node }))
                    dispatch(fetchDeviceTree(node))
                    if (node) {
                        dispatch(updateHomeAlias(node))
                        dispatch(updateAnalysisAlias([node]))
                    }
                    setAppReady(true)
                }, scadaOrigin, window)
                authReqMsgSender(parentWindow).send(scadaOrigin)
                return distroy
            } else {
                dispatch(login({ key: 'standalone_key', value: 'standalone_value' }))
                dispatch(fetchDeviceTree())
                setAppReady(true)
            }
        }
    }, [appConfig, dispatch])

    return <>{appReady ? <AppRoutes /> : <LoadingPage />}</>
}

const App = () => (
    <Provider store={store}>
        <ConfigProvider locale={zh_CN}>
            <AppContent />
        </ConfigProvider>
    </Provider>
)

export default App

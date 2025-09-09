import React from 'react'
import { useSelector } from 'react-redux'
import { inIframe } from '../../common/commonUtils'
import { authErrorSender } from '../../common/windowMsgUtils'
import styles from './index.module.css'

const ErrorPage = (props) => {
    return <div className={styles.page}>
        <div className={styles.title}>{props.title}</div>
        <div className={styles.msg}>
            <div>{props.msg}</div>
            <div className={styles.line}/>
        </div>
    </div>
}

export const Error401 = () => {
    const appConfig = useSelector(state => state.common.config)
    if (inIframe()) {
        const parentWindow = window.parent
        const scadaOrigin = appConfig.browserScadawebUrl
        authErrorSender(parentWindow).send(scadaOrigin)
    }

    return <ErrorPage title='401' msg='该页面需要登录后访问'/>
}

export default ErrorPage
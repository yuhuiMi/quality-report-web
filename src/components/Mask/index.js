import React from 'react'
import { useSelector } from 'react-redux'
import styles from './index.module.css'

const Mask = (props) => {
    return <div className={styles.container}>
        <div className={styles.content}>
            {props.children}
        </div>
    </div>
}

export default Mask

export const Loading = ({ show }) => {
    const app = useSelector(state => state.common.config ? state.common.config.app : null)
    return show ? (<Mask>
        <div className={styles.loading} />
        {app && <div className={styles.logo} style={{ backgroundImage: `url(${process.env.PUBLIC_URL}/logo/${app}/env_icon.png)` }} />}
    </Mask>) : <div />
}
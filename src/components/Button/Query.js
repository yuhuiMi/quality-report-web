import React from 'react'
import styles from './index.module.css'

const QueryButton = (props) => {
    return <div className={styles.search + (props.className ? (' ' + props.className) : '')} onClick={props.onClick}>查询</div>
}

export default QueryButton
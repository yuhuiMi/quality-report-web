import React from 'react'
import styles from './index.module.css'

export default (props) => {
    return <div className={styles.export + (props.className ? (' ' + props.className) : '')} onClick={props.onClick}>导出</div>
}
/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/18
 * 
 * @deprecated 以后使用redux控制layout中封装的loading
 */

import React from 'react'
import './index.css'
import {hasMenu} from '../../common/commonUtils'

export function Loading(props) {
    return (
        <div style={{
            display: props.show ? 'block' : 'none',
            left: hasMenu() ? '199px' : null
        }} className="loading-wrap">
            <div className="loading"/>
        </div>
    )
}

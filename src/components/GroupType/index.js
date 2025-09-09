/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/15
 */

import React, {useEffect, useState} from 'react'
import {Icon} from 'antd'
import './index.css'

export function GroupType(props) {

    const COMPONENT_ID = 'group_id'

    const {groups, onGroupChanged} = props

    const [group_obj, setObj] = useState(groups[0].items[0])
    const [group_time, setTime] = useState(groups[1].items[0])
    const [showGroup, setShowGroup] = useState(false)
    const [firstClick, setFirst] = useState(true)
    const [rect, setRect] = useState({x: 0, y: 0, width: 0, height: 0})

    function onClick(e) {
        setFirst(false)
        setShowGroup(!showGroup)
        setRect(e.currentTarget.getBoundingClientRect())
    }

    function hideGroup(e) {
        if (e.target.id !== COMPONENT_ID) {
            setShowGroup(false)
        }
        return true
    }

    useEffect(() => {
        document.addEventListener('click', hideGroup)
        return () => document.removeEventListener('click', hideGroup)
    }, [showGroup])

    useEffect(() => {
        onGroupChanged && onGroupChanged(group_obj.key, group_time.key)
    }, [group_obj.key, group_time.key, onGroupChanged])

    return (
        <div className="group-drop-down-wrap">
            <span className="group-drop-down-label" id={COMPONENT_ID} onClick={onClick}>{
                firstClick ? '选择聚合' : `${group_obj.name},${group_time.name}`
            }<Icon type={'caret-down'}/></span>
            <div className="group-drop-down" style={{
                top: rect.height,
                left: 0,
                width: rect.width,
                display: showGroup ? 'block' : 'none'
            }} onClick={(e) => e.nativeEvent.stopImmediatePropagation()}>
                {
                    groups.map((group, index) =>
                        <div className="group-drop-down-item" key={index}>
                            <div className="group-drop-down-title">{group.title}</div>
                            {group.items.map(item => <div key={item.key}
                                className="group-drop-down-item-input"
                                onClick={(e) => {
                                    e.nativeEvent.stopImmediatePropagation()
                                    index === 0 ? setObj(item) : setTime(item)
                                }}>
                                <input id={group.title}
                                    name={group.title}
                                    type={'radio'}
                                    value={item.key}
                                    checked={index === 0 ? (item.key === group_obj.key) : (item.key === group_time.key)}
                                    onChange={(e) => {
                                        e.nativeEvent.stopImmediatePropagation()
                                        index === 0 ? setObj(item) : setTime(item)
                                    }}/>
                                <label htmlFor="{group.title}">{item.name}</label>
                            </div>)}
                        </div>)
                }
            </div>
        </div>
    )
}

/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/15
 */

import React, {useState, useEffect} from 'react'
import {Icon} from 'antd'
import './index.css'
import Tree from 'rc-tree'
import 'rc-tree/assets/index.css'

export function WTGSelect(props) {
    let {defaultWtgName, defaultWtgAlias, wtgData} = props
    const COMPONENT_ID = 'wtg_select'

    const [showTree, setShowTree] = useState(false)
    //设置组件Rect，点击组件外部时，隐藏组件
    const [rect, setRect] = useState({x: 0, y: 0, width: 0, height: 0})
    //设置选择框描述，当大于2个风机时，格式为“已选择X项”，否则直接显示风机名称
    const [countDes, setCount] = useState(defaultWtgName || 0)
    //设置选中的风机
    const [checked, setChecked] = useState([defaultWtgAlias])

    let treeData = [
        {
            key: 'all',
            title: '所有场站',
            children: wtgData && wtgData.map(item => ({
                key: item.fac_alias,
                title: item.fac_name,
                children: item.wtgs.map(wtg => ({key: wtg.wtg_alias, title: wtg.wtg_name}))
            })),
        }
    ]

    function onClick(e) {
        setShowTree(!showTree)
        setRect(e.currentTarget.getBoundingClientRect())
    }

    function hideTree(e) {
        if (e.target.id !== COMPONENT_ID) {
            setShowTree(false)
        }
        return true
    }

    useEffect(() => {
        document.addEventListener('click', hideTree)
        return () => document.removeEventListener('click', hideTree)
    }, [showTree])

    return (
        <div className="tree-input-wrap">
            <span className="tree-select-input"
                id={COMPONENT_ID}
                onClick={onClick}>
                {
                    Number(countDes) === 0 ? '请选择风机' : (isNaN(countDes) ? countDes : `已选择${countDes}项`)
                }
                <Icon style={{
                    pointerEvents: 'none'
                }} type={'caret-down'}/>
            </span>
            <div style={{
                top: rect.y + rect.height,
                left: rect.x,
                display: showTree ? 'block' : 'none'
            }} onClick={(e) => e.nativeEvent.stopImmediatePropagation()}>
                <Tree className="tree-select" treeData={treeData}
                    checkable={true}
                    showSearch
                    checkedKeys={checked}
                    showLine
                    defaultExpandedKeys={['all']}
                    showIcon={false}
                    onCheck={(key, e) => {
                        e.nativeEvent.stopImmediatePropagation()
                        //找到没有Children的节点，即风机节点
                        let checkedData = e.checkedNodes.filter(item => {
                            return item.props.children === null || item.props.children.length === 0
                        })
                        setChecked(key)
                        let des = ''
                        if (checkedData.length > 2) {
                            des = checkedData.length
                        } else {
                            des = checkedData.map(item => item.props.title).join(',')
                        }
                        setCount(des)
                        props.onWtgChecked && props.onWtgChecked(checkedData.map(item => '\'' + item.key + '\'').join(','))
                    }}
                    onExpand={(key, e) => e.nativeEvent.stopImmediatePropagation()}
                    onSelect={(key, e) => e.nativeEvent.stopImmediatePropagation()}/>
            </div>
        </div>
    )
}


import Tree from 'rc-tree'
import 'rc-tree/assets/index.css'
import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { useEffect } from 'react'
import { useOnClickOutside } from '../../common/hooks'
import styles from './index.module.css'


/**
 * 基于rc-tree实现 @link https://tree-react-component.vercel.app/
 * 
 * TreeNode: {key: string, title: string, children: [TreeNode]}
 * 
 * @param data [TreeNode]
 * @param title string
 * @param leafOnly boolean 是否仅选择叶子节点 default true
 * @param wrapByTotal boolean 是否将传入的数据包在“全部”下 default true
 * @param onCheck function 选中节点后回调 (selectedNodes) => any
 * @param defaultKeys array 默认选中节点key default []
 * @param options object rc-tree 配置对象
 * @ref current.selectedNodes 全部被选中的节点
 */
export default forwardRef((props, ref) => {
    const { data = [], title = '请选择区域', leafOnly = true, wrapByTotal = true, defaultKeys = [], options = {}, onCheck } = props
    const [showTree, setShow] = useState()
    const [items, setItems] = useState([])
    const [count, setCount] = useState(defaultKeys.length)

    useImperativeHandle(ref, () => ({
        selectedNodes: items
    }))

    const treeRef = useRef()
    const inputRef = useRef()

    useOnClickOutside(treeRef, () => setShow(false), [inputRef], [setShow])

    return <div className={styles.container + props.className ? ' ' + props.className : ''}>
        <div ref={inputRef} className={styles.input} onClick={(e) => {
            setShow(!showTree)
        }}>
            {
                count === 0 ? title : `已选择${count}项`
            }
        </div>
        {showTree && <div ref={treeRef}>
            <Tree 
                className={styles.tree} 
                treeData={wrapByTotal ? [{ title: '全部', key: 'all', children: data }] : data}
                {...Object.assign({
                    checkable: true,
                    showSearch: true,
                    showLine: true,
                    showIcon: false,
                    defaultExpandedKeys: wrapByTotal ? ['all'] : [],
                    defaultCheckedKeys: defaultKeys,
                    onCheck: (key, e) => {
                        const nodes = (
                            leafOnly 
                            ? e.checkedNodes.filter(item => !item.props.children || item.props.children.length === 0) 
                            : e.checkedNodes
                        ).filter(item => item.key !== 'all');
                        const items = nodes.map(node => ({ key: node.key, ...node.props }))

                        setItems(items)
                        setCount(items.length)
                        onCheck && onCheck(items)
                    }
                }, options)}
            />
        </div>}
    </div>
})
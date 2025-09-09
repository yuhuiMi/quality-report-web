import React, { forwardRef, useRef, useImperativeHandle } from 'react'
import { useSelector } from 'react-redux'
import TreeSelect from '../../../components/TreeSelect'
import { SCOPE_TYPE } from '../../../common/constants'
import { useMemo } from 'react'
import { deviceTreeSelector } from '../../../redux/slices/deviceSlice'

/**
 * @param type 选项叶子粒度 @see SCOPE_TYPE
 * @param onCheck ([alias]) => any 选中后回调
 * @param defaultKeys array 默认选中节点key
 * @param ref ref.selected 所选节点
 */
const objectTree = forwardRef(({ type, onCheck, defaultKeys }, ref) => {

    let title = '请选择场站';
    /* switch (type) {
        case SCOPE_TYPE.DEVICE: title = '请选择设备'; break
        case SCOPE_TYPE.FAC: title = '请选择场站'; break
        default: title = '请选择区域'
    } */

    const selectRef = useRef()
    useImperativeHandle(ref, () => ({ 
        selected: selectRef.selectedNodes
    }))

    const deviceTree = useSelector(deviceTreeSelector)
    const data = useMemo(() => deviceTree.map(region => ({
        key: region.regionAlias,
        title: region.regionName,
        type: SCOPE_TYPE.REGION,
        children: region.sites.map(fac => ({
            key: fac.facAlias,
            title: fac.facName,
            type: SCOPE_TYPE.FAC,
            /**设备暂时未用到 */
            children: type !== SCOPE_TYPE.DEVICE ? [] : fac.dev.map(dev => ({
                key: dev.devAlias,
                title: dev.devName,
                type: SCOPE_TYPE.DEVICE,
            }))
        }))
    })), [type, deviceTree])

    return <TreeSelect 
        ref={selectRef} 
        data={data} 
        title={title} 
        defaultKeys={defaultKeys}
        /**选择对象应该都是场站 */
        onCheck={(nodes) => onCheck && onCheck(nodes.filter(node => node.type === SCOPE_TYPE.FAC).map(node => node.key))} 
    />
})

objectTree.displayName = 'objectTree'

export default objectTree
import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { useOnClickOutside } from '../../common/hooks'
import styles from './index.module.css'

/**
 * @param title 默认展示文本
 * @param optGroup 选项组 [{
 *      key: string,
 *      text: string,
 *      opt: [{
 *          key: string,
 *          text: string
 *      }]
 * }]
 * @param onSelect 选择选项后的回调
 * @param defaultOpt 默认选项 { [groupKey]: [optKey] }
 * @ref 选择结果对象 { [groupKey]: [optKey] }
 * }
 */
const GroupSelect = ({ title, optGroup, onSelect, defaultOpt = {} }, ref) => {
    const [values, setValues] = useState(defaultOpt)

    const optMap = optGroup.flatMap(group => group.opt).reduce((p, c) => ({ ...p, [c.key]: c.text }), {})

    const getText = () => {
        let text
        for (const key in values) {
            const t = optMap[values[key]]
            if (t) {
                text = text ? text + ',' + t : optMap[values[key]]
            }
        }
        return text || title
    }
    const [textObj, setTextObj] = useState(getText)

    const [show, setShow] = useState(false)
    const listRef = useRef()
    const barRef = useRef()

    useOnClickOutside(listRef, () => {
        setShow(false)
    }, [barRef], [setShow])

    const handleSelect = (group, opt) => {
        const oldValues = { ...values }
        const newValues = {
            ...values,
            [group]: opt.key
        }
        setValues(newValues)

        const newTextObj = {
            ...textObj,
            [group]: opt.text
        }
        setTextObj(newTextObj)

        onSelect && onSelect(newValues, oldValues)
    }

    useImperativeHandle(ref, () => values)

    const handleClick = () => {
        setShow(!show)
    }

    return <div className={styles.container}>
        <div className={styles.values} ref={barRef} onClick={() => {
            handleClick()
        }}>{getText()}</div>
        <div className={styles.list} ref={listRef} style={{ visibility: show ? 'visible' : 'hidden' }}>
            {optGroup.map(group => <div key={group.key}>
                <div className={styles.list__title}>{group.text}</div>
                {group.opt.map(opt => <div key={opt.key} className={styles.list__item}>
                    <input type="radio" name={group.key} id={opt.key} value={opt.key} checked={values[group.key] === opt.key}
                        onChange={() => handleSelect(group.key, opt)} />
                    <label htmlFor={opt.key}>{opt.text}</label>
                </div>)}
            </div>)}
        </div>
    </div>
}

export default forwardRef(GroupSelect)
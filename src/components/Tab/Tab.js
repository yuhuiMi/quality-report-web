import React, { useState } from 'react'
import styles from './Tab.module.css'

/**
 *  props: {
 *      defaultKey?: string,
 *      data: [{
 *          key: string,
 *          title: string,
 *          content: React.Element,
 *          onSwitchTo: (key:string, title: string) => void 
 *      }]}
 */
export default (props) => {
    const { defaultKey, data = [], onSwitchTo } = props
    const [currentKey, setCurrent] = useState(() => defaultKey || (data.length > 0 ? data[0].key : null))

    const handleClick = (key, title) => {
        setCurrent(key)
        onSwitchTo && onSwitchTo(key, title)
    }

    const contentEle = data.find(item => item.key === currentKey).content
    return <div className={styles.container}>
        <div className={styles.title}>
            {data.map((item, i) => {
                let className
                if (currentKey) {
                    className = item.key === currentKey ? styles.title__item_show : styles.title__item
                } else {
                    className = i === 0 ? styles.title__item_show : styles.title__item
                }
                return <div className={className} key={item.key} onClick={() => handleClick(item.key, item.title)}>{item.title}</div>
            })}
        </div>
        <div className={styles.content}>
            {contentEle}
        </div>
    </div>
}
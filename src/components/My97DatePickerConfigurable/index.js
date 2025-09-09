import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import moment from 'moment'
import styles from './index.module.css'

/**
 * @param isRange boolean, 是否范围选择
 * @param config [startCfg, endCfg]  WPicker配置，非范围选择传单元素数组,配置属性字符串中的 " 会被去除，属性值中存在 ' 需写成 &#92' {@link http://my97.net/demo/index.htm}
 * @param defaultV [startDate: Date, endDate: Date]
 * @param isLong 长度是否需要展示出时分秒
 * @ref getDate():[Date,Date]
 */
const DatePicker = forwardRef((props, ref) => {


    const { isRange, config, defaultV = [new Date(), new Date()], isLong = true } = props
    const containerRef = useRef()

    const startInputId = 'd4311'
    const endInputId = 'd4312'
    const defaultCfg = [
        {
            maxDate: isRange ? `#F{$dp.$D(&#92'${endInputId}&#92')}` : '%y-%M-%d'
        },
        {
            minDate: `#F{$dp.$D(&#92'${startInputId}&#92')}`,
            // maxDate: "%y-%M-%d"
        }
    ]
    const datePickerCfg = [
        config ? {
            ...defaultCfg[0],
            ...config[0]
        } : defaultCfg[0],
        config ? {
            ...defaultCfg[1],
            ...config[1]
        } : defaultCfg[1]
    ]
    const dateFmt = datePickerCfg[0].dateFmt || 'yyyy-MM-dd'
    const momentFmt = dateFmt.replace(/y/g, 'Y').replace(/d/g, 'D')

    useImperativeHandle(ref, () => ({
        getDate: () => {
            const st = document.getElementById(startInputId).value
            const et = document.getElementById(endInputId).value
            return [
                st ? moment(st, momentFmt).toDate() : null,
                isRange && et ? moment(et, momentFmt).toDate() : null
            ]
        }
    }))

    useEffect(() => {
        let innerHtml = genInputHtml(defaultV[0], startInputId, datePickerCfg[0])
        if (isRange) {
            innerHtml = innerHtml + `<span class=${styles.bar}> - </span>` +
                genInputHtml(defaultV[1], endInputId, datePickerCfg[1])
        }
        containerRef.current.innerHTML = innerHtml
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isRange, config, defaultV])

    const genInputHtml = (v, id, cfg) => {
        const realCfg = {
            startDate: moment(v).format('YYYY-MM-DD HH:mm:ss'),
            ...cfg
        }

        const tempCfg = {}
        for (const [key, value] of Object.entries(realCfg)) {
            tempCfg[key] = `'${value}'`
        }

        let cfgStr = JSON.stringify(tempCfg).replace(/"/g, '')
        return `<input class=${isLong ? styles.input_long : styles.input_short} readonly value="${moment(v).format(momentFmt)}" id="${id}" class="Wdate" type ="text" onclick="WdatePicker(${cfgStr})"/>`
    }

    return <div className={styles.container} ref={containerRef} />
})

export default DatePicker
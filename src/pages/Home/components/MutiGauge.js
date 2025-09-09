import React, { forwardRef, useMemo, useRef } from 'react'
import { useSelector } from 'react-redux'
import { useEcharts } from '../../../common/hooks'
import styles from './MutiGauge.module.css'

/**
 * @param {Array} gauges GaugeProps[]
 * GaugeProps: {
 *      key: string, 唯一标识
 *      v: number,
 *      max: number,
 *      min: number,
 *      x: string|number, 仪表盘中心位置，x轴
 *      y: string|number, 仪表盘中心位置，y轴
 *      radius: string|number, 仪表盘半径,
 *      title: string 仪表盘标题
 * }
 */
const MutiGauge = forwardRef(({ gauges }, ref) => {

    const rawColors = useSelector(state => state.common.config ?
        state.common.config.pageConfig.home.colors :
        [{ color: '#000', max: 100 }])
    const colors = rawColors.map(c => ({ color: c.color, max: c.range[1] || 100 }))

    const charRef = useRef()

    const option = useMemo(() => {
        const series = gauges.flatMap(({ v, x, y, max, min, radius, title, key }) => {
            const commonOption = {
                type: 'gauge',
                center: [x, y],
                startAngle: 200,
                endAngle: -20,
                radius: radius,
                min: min,
                max: max,
                axisTick: { show: false },
                axisLabel: { show: false },
                splitLine: { show: false },
                anchor: { show: false },
                pointer: { show: false }
            }

            let colorItem
            const candidates = colors.sort((p, n) => p.max - n.max).filter(item => item.max >= v)
            if (candidates.length === 0) {
                console.error('cannot map color for data', v);
                candidates.push({color: '#fff'})
            }
            candidates.forEach(item => {
                if (!colorItem || item.max < colorItem.max) {
                    colorItem = item
                }
            })

            return [
                {
                    ...commonOption,
                    id: key + 'main',
                    itemStyle: {
                        color: 'black'
                    },
                    progress: {
                        show: true,
                        width: radius * 0.5,
                        itemStyle: {
                            color: colorItem.color
                        }
                    },
                    pointer: {
                        show: false
                    },
                    axisLine: {
                        lineStyle: {
                            width: radius * 0.5,
                            color: [[1, '#2F2F32']]
                        }
                    },
                    detail: {
                        offsetCenter: [0, 0],
                        fontSize: radius * 0.2,
                        fontWeight: 'bolder',
                        color: '#fff',
                        formatter: value => `${parseFloat(value).toFixed(2)}%`
                    },
                    title: {
                        fontSize: 14,
                        color: '#ffffff',
                        fontStyle: 'bold',
                        offsetCenter: [0, '60%'],
                    },
                    data: [{
                        value: v,
                        name: title
                    }]
                },
                {
                    ...commonOption,
                    id: key + 'back',
                    axisLine: {
                        lineStyle: {
                            width: 7,
                            color: [[1, '#1D1F32']]
                        }
                    },
                    detail: {
                        show: false
                    },
                    z: 5
                },
                {
                    ...commonOption,
                    id: key + 'axis',
                    axisLine: {
                        lineStyle: {
                            width: 5,
                            color: colors.map(item => [item.max / max, item.color])
                        }
                    },
                    detail: {
                        show: false
                    },
                    z: 6
                }
            ]
        })
        return {
            series: series
        }
        // eslint-disable-next-line
    }, [gauges, rawColors])

    useEcharts({ ref: charRef, option: option })

    return <div ref={ref} className={styles.container} >
        <div ref={charRef} style={{ width: '100%', height: '100%' }} />
    </div>
})

export default MutiGauge
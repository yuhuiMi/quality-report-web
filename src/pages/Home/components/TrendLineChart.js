import * as echarts from 'echarts'
import moment from 'moment'
import React, { useRef } from 'react'
import { useEcharts, useOnWindowResizeLayout } from '../../../common/hooks'
import styles from './TrendLineChart.module.css'

/**
 * props.tooltip: {
 *      title
 * }
 * props.data: [
 *      {
 *          value: number, 
 *          time: Date
 *      }
 * ]
 */
const TrendLineChart = (props) => {

    const chartRef = useRef()
    const calcOption = () => {
        const min = moment()
        min.hours(0).minutes(0).seconds(0)
        const max = min.clone().add(1, 'd').subtract(1, 's')
        const option = {
            grid: {
                top: '10',
                bottom: '25',
            },
            dataset: [{
                id: 'root',
                source: props.data
            }],
            tooltip: {
                trigger: 'axis',
                borderColor: '#59CEF5',
                borderWidth: 2,
                axisPointer: {
                    type: 'line'
                },
                padding: 0,
                backgroundColor: 'transparent',
                formatter: (params) => {
                    const { value, time } = params[0].data
                    return `<div class=${styles.tooltip}>${moment(time).format('HH:mm')} <br/>${parseFloat(value).toFixed(2)}%</div>`
                }
            },
            xAxis: {
                type: 'time',
                max: max.toDate(),
                min: min.toDate(),
                axisLine: {
                    lineStyle: {
                        color: '#5EF4FF'
                    }
                },
                axisLabel: {
                    formatter: (function (value) {
                        return moment(value).format('HH:mm')
                    })
                },
            },
            yAxis: {
                type: 'value',
                max: 100,
                min: 0,
                axisLabel: {
                    color: '#5EF4FF'
                },
                splitLine: {
                    lineStyle: {
                        opacity: 0.5
                    }
                }
            },
            series: [
                {
                    type: 'line',
                    smooth: true,
                    encode: {
                        x: 'time',
                        y: 'value',
                    },
                    showSymbol: false,
                    itemStyle: {
                        color: '#50C2FF'
                    },
                    lineStyle: {
                        color: '#50C2FF'
                    },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            {
                                offset: 0,
                                color: 'rgba(80,194,255,1)'
                            },
                            {
                                offset: 1,
                                color: 'rgba(80,194,255,0.3)'
                            }
                        ])
                    },
                    emphasis: {
                        lineStyle: {
                            width: 2
                        }
                    }
                }
            ]
        }
        return option
    }

    const echartInst = useEcharts({
        ref: chartRef,
        option: calcOption(),
    })

    useOnWindowResizeLayout(() => {
        if (echartInst) {
            echartInst.resize()
        }
    }, [echartInst])

    return <div className={styles.chart} ref={chartRef} />
}

export default TrendLineChart
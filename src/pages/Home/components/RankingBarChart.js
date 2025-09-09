import React, { useRef } from 'react'
import { useEcharts, useOnWindowResizeLayout } from '../../../common/hooks'
import styles from './RankingBarChart.module.css'

/**
 *  props.showNum,
 *  props.data: [{
 *      id: string,
 *      name: string,
 *      value: num
 *  }]
 */
const RankingBarChart = (props) => {

    const BAR_HEIGHT = 32

    const chartRef = useRef()
    const allData = props.data.sort((p, n) => p.value - n.value)
    const data = props.showNum ? allData.slice(-props.showNum) : allData

    const option = {
        dataset: {
            id: 'root',
            source: data
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            },
            showContent: false
        },
        legend: { show: false },
        grid: {
            top: '0',
            left: '5',
            right: '60',
            bottom: '16',
            containLabel: true
        },
        xAxis: {
            type: 'value',
            max: 100,
            min: 0,
            splitLine: { show: false },
            axisLabel: {
                show: false
            },
            boundaryGap: [0, '20%']
        },
        yAxis: {
            type: 'category',
            axisLabel: {
                fontSize: 14,
                color: 'white',
                formatter: function (value, index) {
                    let className
                    const rank = data.length - index
                    switch (rank) {
                        case 1: { className = 'rank__st'; break }
                        case 2: { className = 'rank__nd'; break }
                        case 3: { className = 'rank__rd'; break }
                        default: { className = 'rank' }
                    }
                    return value + `  ${rank < 10 ? '  ' : ''}{${className}|${rank}}`
                },
                rich: {
                    rank: { fontSize: 14, fontWeight: 'bold' },
                    rank__st: { fontSize: 14, fontWeight: 'bold', color: '#00B0F0' },
                    rank__nd: { fontSize: 14, fontWeight: 'bold', color: '#92D050' },
                    rank__rd: { fontSize: 14, fontWeight: 'bold', color: '#02994B' },
                }
            }
        },
        series: [
            {
                itemStyle: {
                    color: '#00CCFF'
                },
                type: 'bar',
                label: {
                    position: 'right',
                    show: true,
                    formatter: ({ data }) => `${parseFloat(data.value).toFixed(2)}%`,
                    color: '#ffffff'
                },
                encode: {
                    x: 'value',
                    y: 'name'
                }
            }
        ]
    }

    const echartInst = useEcharts({
        ref: chartRef,
        option: option
    })

    useOnWindowResizeLayout(() => {
        if (echartInst) {
            echartInst.resize()
        }
    }, [echartInst])

    return <div className={styles.container}>
        <div className={styles.chart} ref={chartRef} style={{height: BAR_HEIGHT * data.length}}/>
    </div>
}

export default RankingBarChart
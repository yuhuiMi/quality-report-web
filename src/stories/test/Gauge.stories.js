import * as echarts from 'echarts'
import React, { useLayoutEffect, useMemo, useRef } from 'react'

const Gauge = () => {

    const ref = useRef()
    const memo = useMemo(() => ({ chart: null }), [])
    useLayoutEffect(() => {
        memo.chart = echarts.init(ref.current)
    }, [memo])


    const getColor = (v) => {
        if (v >= 0 && v < 50) {
            return 'red'
        } else if (v >= 50 && v < 75) {
            return 'yellow'
        } else {
            return 'green'
        }
    }

    useLayoutEffect(() => {
        const opt = {
            series: calcSeries()
        }
        memo.chart.setOption(opt)

        const id = setInterval(() => {
            const value = Math.random() * 100
            const color = getColor(value)
            memo.chart.setOption({
                series: [
                    {
                        id: 'test1',
                        progress: {
                            itemStyle: {
                                color: color
                            }
                        },
                        data: [
                            { name: 'test1', value: value }
                        ]
                    }
                ]
            })
        }, 5000)
        return () => {
            clearInterval(id)
        }
    })

    const calcSeries = () => {
        const commonOption = {
            type: 'gauge',
            center: ['50%', '50%'],
            startAngle: 200,
            endAngle: -20,
            radius: '42%',
            min: 0,
            max: 100,
            axisTick: { show: false },
            axisLabel: { show: false },
            splitLine: { show: false },
            anchor: { show: false },
            pointer: { show: false }
        }
        const series = [
            {
                ...commonOption,
                id: 'test1',
                itemStyle: {
                    color: 'black'
                },
                progress: {
                    show: true,
                    width: 40,
                    itemStyle: {
                        color: getColor(30)
                    }
                },
                pointer: {
                    show: false
                },
                axisLine: {
                    lineStyle: {
                        width: 40,
                        color: [[1, '#2F2F32']]
                    }
                },
                detail: {
                    offsetCenter: [0, 0],
                    fontSize: 14,
                    fontWeight: 'bolder',
                    color: '#fff',
                    formatter: value => `${parseFloat(value).toFixed(2)}%`
                },
                title: {
                    fontSize: 15,
                    color: '#ffffff',
                    fontStyle: 'bold',
                    offsetCenter: [0, '50%'],
                },
                data: [
                    { name: 'test1', value: 30 }
                ]
            },
            {
                ...commonOption,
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
                axisLine: {
                    lineStyle: {
                        width: 5,
                        color: [
                            [0.5, 'red'],
                            [0.75, 'yellow'],
                            [1, 'green']
                        ]
                    }
                },
                detail: {
                    show: false
                },
                z: 6
            }
        ]
        return series
    }

    return <div ref={ref} style={{ width: '500px', height: '500px' }} />
}

export default {
    title: 'Test/Gauge',
    component: Gauge,
    parameters: {
        layout: 'padding'
    }
}

const Template = (args) => <Gauge {...args} />
export const Default = Template.bind({})
import * as echarts from 'echarts'
import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { GEO_KEY_CHINA, getGeoJson } from '../../../common/geoUtils'
import { useEcharts, useOnWindowResizeLayout } from '../../../common/hooks'
import { deviceTreeSelector } from '../../../redux/slices/deviceSlice'
import { currentAliasSelector, showSiteSelector, updateCurrentAlias, updateMapReady } from '../../../redux/slices/homeSlice'
import styles from './Map.module.css'

const Map = () => {
    const colorCfg = useSelector(state => state.common.config ? state.common.config.pageConfig.home.colors : null)
    const deviceTree = useSelector(deviceTreeSelector)
    const showSite = useSelector(showSiteSelector)
    const viewDetail = useSelector(state => state.home.view.detail || [])

    // 坐标表，场站和区域柱状图坐标
    const CSYSMap = deviceTree.flatMap(item => {
        const sites = item.sites || []
        const facCoordinateMap = sites.map(fac => ({ alias: fac.facAlias, longitude: fac.longitude, latitude: fac.latitude }))
        return [{ alias: item.regionAlias, longitude: item.longitude, latitude: item.latitude }, ...facCoordinateMap]
    }).reduce((p, c) => ({ ...p, [c.alias]: { longitude: c.longitude, latitude: c.latitude } }), {})

    // 省份和区域别名对照表
    const provinceMap = deviceTree.reduce((p, c) => {
        const provinces = c.provinces ? c.provinces.split(',') : []
        const result = {
            ...p
        }
        for (const province of provinces) {
            result[province] = c.regionAlias
        }
        return result
    }, {})

    // 数据源
    const sourceData = viewDetail.map(d => {
        const coordinates = CSYSMap[d.alias]
        return {
            alias: d.alias,
            name: d.name,
            qualityIndex: d.totalDq,
            completeness: d.totalIntegratedRate,
            veracity: d.totalCorrectness,
            validity: d.totalValidity,
            longitude: coordinates ? coordinates.longitude : 0,
            latitude: coordinates ? coordinates.latitude : 0
        }
    })

    const dispatch = useDispatch()

    const currentAlias = useSelector(currentAliasSelector)

    const { options, geo } = useSelector(state => state.common.config ? state.common.config.map : { options: {}, geo: {} })

    const ect = useRef()

    const beforeInit = useCallback((echarts) => {
        dispatch(updateMapReady(false))
        echarts.registerMap(GEO_KEY_CHINA, getGeoJson())
        for (let [k, v] of Object.entries(geo)) {
            echarts.registerMap(k, getGeoJson(v))

        }
    }, [geo, dispatch])

    const afterInit = useCallback((myChart) => {
        myChart.off('click')
        myChart.on('click', (e) => {
            let newAlias
            if(e.componentType !== 'geo'){
                return
            }
            for (const [name, alias] of Object.entries(provinceMap)) {
                if (e.name.indexOf(name) !== -1) {
                    newAlias = alias
                }
            }
            if (newAlias) {
                if (showSite) {
                    return
                }
                dispatch(updateCurrentAlias(newAlias))
            } else {
                console.warn('click on unmapped area', e)
            }
        })
        dispatch(updateMapReady(true))
    }, [provinceMap, dispatch])

    const [containerRect, setRect] = useState(null)
    const mapOpt = useMemo(() => {
        if (!containerRect) { return {} }
        const containerWidth = containerRect.width
        const containerHeight = containerRect.height
        const alias = geo[currentAlias] ? currentAlias : GEO_KEY_CHINA

        const regionOpt = options[alias]
        const top = regionOpt ? (regionOpt.top ? regionOpt.top : '15%') : '15%'
        const right = regionOpt ? (regionOpt.right ? regionOpt.right : undefined) : undefined
        const zoom = regionOpt ? (regionOpt.zoom ? regionOpt.zoom : 1.2) : 1.2

        return {
            geo: {
                id: 1,
                aspectScale: (containerWidth / containerHeight) * 0.65,
                map: alias || GEO_KEY_CHINA,
                regions: [
                    {
                        name: '南海诸岛',
                        itemStyle: {
                            // 隐藏地图
                            opacity: 0, // 为 0 时不绘制该图形
                        },
                        label: {
                            show: false, // 隐藏文字
                        },
                        emphasis: {
                            itemStyle: {
                                opacity: 0
                            },
                            label: {
                                show: false
                            }
                        }
                    },
                ],
                layoutSize: Math.min(containerWidth, containerHeight),
                top: top,
                right: right,
                label: {
                    show: true,
                    color: 'rgba(171,171,171,0.5)',
                },
                roam: false,
                zoom: zoom,
                itemStyle: {
                    areaColor: 'rgba(39, 66, 89, 0.4)',
                    borderColor: 'rgba(63, 218, 255, 0.5)',
                    shadowColor: 'rgba(63, 218, 255, 0.5)',
                    shadowBlur: 20,
                    borderWidth: 2
                },
                tooltip: { show: false },
                emphasis: {
                    label: {
                        color: 'white'
                    },
                    itemStyle: {
                        areaColor: 'rgba(0,0,0,0.5)',
                        borderColor: '#0586ab',
                        borderWidth: 1
                    }
                }
            }
        }
    }, [containerRect, options, currentAlias, geo])

    useOnWindowResizeLayout(() => {
        if (ect.current) {
            const { width, height } = ect.current.getBoundingClientRect()
            setRect({
                width: width,
                height: height
            })
        }
    }, [ect], true)

    const echartIns = useEcharts({
        beforeInit: beforeInit,
        ref: ect,
        afterInit: afterInit,
        option: mapOpt,
        notMerge: true,
        skip: Object.entries(geo).length === 0 || !containerRect,
    })

    const mapReady = useSelector(state => state.home.mapReady)

    useLayoutEffect(() => {
        if (mapReady && echartIns) {
            const xAxisArr = []
            const yAxisArr = []
            const dataset = []
            const gridArr = []
            const serieArr = []

            const getColor = (val) => {
                let max = colorCfg[0]
                for (let i = 0; i < colorCfg.length; i++) {
                    const item = colorCfg[i]
                    if ((typeof item.range[0] === 'undefined' || item.range[0] <= val)
                        && (typeof item.range[1] === 'undefined' || item.range[1] > val)) {
                        return item.color
                    }
                    max = max.range[1] < item.range[1] ? item : max
                    if (i === colorCfg.length - 1) {
                        return max.color
                    }
                }
            }

            colorCfg && sourceData.forEach((dataItem) => {
                const { name, alias, latitude, longitude, qualityIndex, completeness, veracity, validity } = dataItem

                // 获取当前地区数据
                const colColor = getColor(qualityIndex)
                // 根据coordData中当前地区经纬度计算柱状图在图表内的对应坐标
                const coord = echartIns.convertToPixel({ geoId: 1 }, [longitude, latitude])

                dataset.push({
                    id: 'dataset_' + alias,
                    source: [{
                        name: name,
                        qualityIndex: parseFloat(qualityIndex).toFixed(2),
                        completeness: parseFloat(completeness).toFixed(2),
                        veracity: parseFloat(veracity).toFixed(2),
                        validity: parseFloat(validity).toFixed(2)
                    }]
                })

                xAxisArr.push({
                    id: alias,
                    gridId: alias,
                    splitLine: { show: false },
                    axisTick: { show: false },
                    type: 'category',
                    axisLabel: {
                        color: 'white'
                    },
                    z: 2
                })

                yAxisArr.push({
                    id: alias,
                    gridId: alias,
                    splitLine: { show: false },
                    axisTick: { show: false },
                    axisLabel: { show: false },
                    max: 100,
                    min: 0,
                    z: 2
                })

                gridArr.push({
                    id: alias,
                    width: 10,
                    height: 80,
                    left: coord[0],
                    top: coord[1] - 80,
                    z: 2
                })

                serieArr.push({
                    id: alias,
                    type: 'bar',
                    xAxisId: alias,
                    yAxisId: alias,
                    barGap: 0,
                    barCategoryGap: 0,
                    datasetId: 'dataset_' + alias,
                    encode: {
                        x: 'name',
                        y: 'qualityIndex',
                    },
                    z: 2,
                    label: {
                        show: true,
                        position: 'top',
                        color: colColor,
                        fontSize: 10,
                        formatter: '{@qualityIndex}%'
                    },
                    itemStyle:
                    {
                        color: function () {
                            return new echarts.graphic.LinearGradient(
                                0, 0, 0, 1,
                                [
                                    {
                                        offset: 0,
                                        color: colColor
                                    },
                                    {
                                        offset: 1,
                                        color: 'rgba(240,240,240,0.5)'
                                    },
                                ], false)
                        }
                    }
                })
            })

            const barOption = {
                xAxis: xAxisArr,
                yAxis: yAxisArr,
                grid: gridArr,
                series: serieArr,
                dataset: dataset,
                animationDurationUpdate: 1000,
                tooltip: {
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    trigger: 'item',
                    axisPointer:
                    {
                        type: 'none'
                    },
                    textStyle:
                    {
                        fontSize: 12,
                        color: 'white',
                    },
                    formatter: (params) => {
                        const { data } = params
                        const { name, qualityIndex, completeness, veracity, validity } = data
                        return `
                            <div>
                                <div style='font-size:14px;'>${name}</div><br/>
                                整体数据质量: ${parseFloat(qualityIndex).toFixed(2)} %<br/>
                                数据完整率: ${parseFloat(completeness).toFixed(2)} %<br/>
                                数据准确率: ${parseFloat(veracity).toFixed(2)} %<br/>
                                数据有效率: ${parseFloat(validity).toFixed(2)}%
                            </div>
                        `
                    },
                }
            }
            echartIns.setOption(barOption)
        }
    }, [mapReady, echartIns, colorCfg, sourceData])

    return <div className={styles.container}>
        {currentAlias && deviceTree && deviceTree.length > 1 &&
            <div className={styles.buttom} onClick={() => dispatch(updateCurrentAlias(null))}>返回</div>}
        <div className={styles.content} ref={ect} style={{ width: '100%', height: '100%' }}></div>
        <div className={styles.legend}>
            {colorCfg && colorCfg.map(item => {
                const { color, range } = item
                const min = parseFloat(range[0])
                const max = parseFloat(range[1])
                return <div key={'color_' + item.color}>
                    <span style={{ backgroundColor: color }} className={styles.legend__row__mark} />
                    <span className={styles.legend__row__text_right}>{min.toFixed(2)}%</span>
                    -
                    <span className={styles.legend__row__text_left}>{max.toFixed(2)}%</span>
                </div>
            })}
        </div>
    </div>
}

export default Map
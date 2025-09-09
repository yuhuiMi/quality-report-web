import * as echarts from 'echarts'
import { useEffect, useMemo, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { PAGE_MAP_PATH } from '../config/pageConfig'
import { QUERY_KEY } from './constants'

/**
 * @param ref 被检测的元素ref
 * @param handler 点击回调
 * @param excludeRefs 排除元素ref，点击在这些元素上不会触发回调
 */
export function useOnClickOutside(ref, handler, excludeRefs = [], dependencies = []) {
    useEffect(() => {
        const listener = (event) => {
            // Do nothing if clicking ref's element or descendent elements
            if (!ref.current || ref.current.contains(event.target) || excludeRefs.find(ref => ref.current.contains(event.target))) {
                return
            }
            handler(event)
        }
        document.body.addEventListener('mousedown', listener)
        document.body.addEventListener('touchstart', listener)
        return () => {
            document.body.removeEventListener('mousedown', listener)
            document.body.removeEventListener('touchstart', listener)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [ref, excludeRefs, ...dependencies])
}

/**
 * 
 * @param {function} listener 窗口尺寸变化回调
 * @param {[any]} dependencies 
 * @param {boolean} runImediately 注册后立即执行一遍
 */
export function useOnWindowResize(listener, dependencies, runImediately) {
    useEffect(() => {
        runImediately && listener()
        window.addEventListener('resize', listener)
        return () => window.removeEventListener('resize', listener)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [runImediately, ...dependencies])
}

/**
 * 
 * @param {function} listener 窗口尺寸变化回调
 * @param {[any]} dependencies 
 * @param {boolean} runImediately 注册后立即执行一遍
 */
export function useOnWindowResizeLayout(listener, dependencies, runImediately) {
    useLayoutEffect(() => {
        runImediately && setTimeout(() => listener(), 0)
        // layout变化有延迟，需要延后执行
        window.addEventListener('resize', () => setTimeout(listener, 200))
        return () => window.removeEventListener('resize', listener)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [runImediately, ...dependencies])
}

/**
 * 使用echarts, 可以通过提供不同的option完成echart渲染和更新，也可以使用回调手动渲染和更新
 * @param {function} beforeInit 实例化 echarts 前的调用 (echarts: Echarts) => void
 * @param {object} ref react ref
 * @param {function} afterInit 实例化之后的回调，使用setTimeout确保在组件挂载后执行 echartsInst => void
 * @param {object} option 渲染用option
 * @param {boolean} notMerge 是否覆盖式渲染
 * @param {boolean} skip 跳过实际执行过程，执行一个空useEffect
 */
export function useEcharts({ beforeInit, ref, option, notMerge, afterInit, skip }) {
    const memo = useMemo(() => ({ chart: null }), [])

    useLayoutEffect(() => {
        const myChart = memo.chart
        if (myChart) {
            myChart.resize()
            myChart.setOption(option, { notMerge: notMerge })
        }
    }, [option, memo, notMerge])


    useLayoutEffect(() => {
        if (!skip) {
            const beforeInitRes = beforeInit && beforeInit(echarts)
            memo.chart = echarts.init(ref.current)
            return () => {
                beforeInitRes && beforeInitRes()
            }
        }
    }, [skip, ref, beforeInit, memo])

    useLayoutEffect(() => {
        if (!skip) {
            const myChart = memo.chart
            if (afterInit || option) {
                option && myChart.setOption(option)
                const afterInitRes = afterInit && afterInit(myChart)
                myChart.resize()
                return () => {
                    afterInitRes && afterInitRes()
                }
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [skip, ref, afterInit, memo])

    return memo.chart
}


/**
 * 结构化后的url查询参数
 * @returns url query param
 */
export function useQuery() {
    const { search } = useLocation()
    const query = useMemo(() => {
        const params = new URLSearchParams(search)
        return {
            analysis: {
                time: params.get(QUERY_KEY.ANALYSIS_TIME),
                scope: params.get(QUERY_KEY.ANALYSIS_SCOPE),
                // alias: params.get(QUERY_KEY.ANALYSIS_ALIAS)
            },
            scada: {
                full: params.get(QUERY_KEY.SCADA_FULL) === 'true'
            }
        }
    }, [search])

    return query
}

/**
 * @returns 当前url对应的页面
 */
export function useCurrentPage() {
    const { pathname } = useLocation()
    return useMemo(() => PAGE_MAP_PATH[pathname], [pathname])
}

export function useTimeout(schedules) {
    useEffect(() => {
        const ids = schedules.map(s => {
            return setTimeout(s.cb, s.time)
        })
        return () => {
            ids.forEach(id => clearTimeout(id))
        }
    }, [schedules])
}

/**
 * 
 * @param {Object[]} schedules [{cb: function, time: number}]
 * @param {boolean} immediatelyRun 是否立即执行一次
 */
export function useInterval(schedules, immediatelyRun) {
    useEffect(() => {
        if (immediatelyRun) {
            schedules.forEach(s => {
                s.cb()
            })
        }
        const ids = schedules.map(s => {
            return setInterval(s.cb, s.time)
        })
        return () => {
            ids.forEach(id => clearInterval(id))
        }
    }, [schedules, immediatelyRun])
}
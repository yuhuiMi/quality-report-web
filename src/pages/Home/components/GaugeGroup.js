import React, { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { PAGE_PATH, QUERY_KEY, SCOPE_TYPE, TIME_UNIT } from '../../../common/constants'
import { useOnWindowResizeLayout, useQuery } from '../../../common/hooks'
import { updateCurrentAlias as updateAnalysisAlias } from '../../../redux/slices/analysisSlice'
import { currentAliasSelector } from '../../../redux/slices/homeSlice'
import Card from './Card'
import styles from './GaugeGroup.module.css'
import MutiGauge from './MutiGauge'

/**
 * 
    avgData: {
        qualityIndex,
        completeness,
        veracity,
        validity,
    }
 */
const GaugeGroup = () => {
    const viewData = useSelector(state => state.home.view)
    const { day, month, year, totalDq, totalIntegratedRate, totalCorrectness, totalValidity } = viewData
    const currentAlias = useSelector(currentAliasSelector)
    const query = useQuery()
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const gaugeContainerRef = useRef()

    const [gauges, setGauges] = useState([])
    useOnWindowResizeLayout(() => {
        const containerNode = gaugeContainerRef.current
        if (containerNode) {
            const rect = containerNode.getBoundingClientRect()
            const radius = Math.floor(Math.min(rect.width, rect.height) * 0.2)

            setGauges([
                {
                    key: 'totalDq',
                    v: totalDq,
                    max: 100,
                    min: 0,
                    x: '50%',
                    y: '25%',
                    radius: radius,
                    title: '数据整体质量'
                },
                {
                    key: 'totalIntegratedRate',
                    v: totalIntegratedRate,
                    max: 100,
                    min: 0,
                    x: '50%',
                    y: '85%',
                    radius: radius,
                    title: '数据完整率'
                },
                {
                    key: 'totalCorrectness',
                    v: totalCorrectness,
                    max: 100,
                    min: 0,
                    x: '20%',
                    y: '55%',
                    radius: radius,
                    title: '数据准确率'
                },
                {
                    key: 'totalValidity',
                    v: totalValidity,
                    max: 100,
                    min: 0,
                    x: '80%',
                    y: '55%',
                    radius: radius,
                    title: '数据有效率'
                },
            ])
        }
    }, [gaugeContainerRef, viewData], true)

    const navigateToAnalysis = (timeUnit) => {
        const url = `${PAGE_PATH.DATA_QUALITY_ANALYSIS}?${QUERY_KEY.ANALYSIS_TIME}=${timeUnit}` +
            `&${QUERY_KEY.ANALYSIS_SCOPE}=${currentAlias ? SCOPE_TYPE.REGION : SCOPE_TYPE.TOTAL}` +
            `&${QUERY_KEY.SCADA_FULL}=${query.scada.full}`
        currentAlias && dispatch(updateAnalysisAlias([currentAlias]))
        navigate(url)
    }

    return <Card title="数据质量指标">
        <div className={styles.container}>
            <div className={styles.gauges}>
                <MutiGauge gauges={gauges} ref={gaugeContainerRef} />
            </div>
            <div className={styles.statistic}>
                <span onClick={() => navigateToAnalysis(TIME_UNIT.HOUR)} >
                    当日数据质量: <span className={styles.statistic__value}>{parseFloat(day).toFixed(2)}%</span>
                </span>
                <span onClick={() => navigateToAnalysis(TIME_UNIT.DAY)} >
                    当月数据质量: <span className={styles.statistic__value}>{parseFloat(month).toFixed(2)}%</span>
                </span>
                <span onClick={() => navigateToAnalysis(TIME_UNIT.MONTH)} >
                    当年数据质量: <span className={styles.statistic__value}>{parseFloat(year).toFixed(2)}%</span>
                </span>
            </div>
        </div>
    </Card>
}

export default GaugeGroup
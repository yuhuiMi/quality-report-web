import React, { useMemo } from 'react'
import moment from 'moment'
import { useSelector } from 'react-redux'
import Tab from '../../../components/Tab/Tab'
import Card from './Card'
import styles from './TrendLine.module.css'
import TrendLineChart from './TrendLineChart'

const TrendLine = () => {
    const dataSource = useSelector(state => state.home.view.trend || [])
    const {
        qualityIndexData,
        completenessData,
        veracityData,
        validityData,
    } = useMemo(() => ({
        qualityIndexData: dataSource.map(data => ({ time: moment(data.occurTime, 'YYYY-MM-DD HH:mm:ss').toDate(), value: data.totalDq })),
        completenessData: dataSource.map(data => ({ time: moment(data.occurTime, 'YYYY-MM-DD HH:mm:ss').toDate(), value: data.totalIntegratedRate })),
        veracityData: dataSource.map(data => ({ time: moment(data.occurTime, 'YYYY-MM-DD HH:mm:ss').toDate(), value: data.totalCorrectness })),
        validityData: dataSource.map(data => ({ time: moment(data.occurTime, 'YYYY-MM-DD HH:mm:ss').toDate(), value: data.totalValidity })),
    }), [dataSource])

    return <Card title="数据质量趋势">
        <div className={styles.container}>
            <Tab data={[
                {
                    key: 'qualityIndex',
                    title: '整体质量',
                    content: <TrendLineChart data={qualityIndexData} />,
                },
                {
                    key: 'completeness',
                    title: '完整率',
                    content: <TrendLineChart data={completenessData} />,
                },
                {
                    key: 'veracity',
                    title: '准确率',
                    content: <TrendLineChart data={veracityData} />,
                },
                {
                    key: 'validityData',
                    title: '有效率',
                    content: <TrendLineChart data={validityData} />,
                },
            ]} />
        </div>
    </Card>
}

export default TrendLine
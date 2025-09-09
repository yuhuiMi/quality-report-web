import React from 'react'
import { useSelector } from 'react-redux'
import Tab from '../../../components/Tab/Tab'
import styles from './RankingGroup.module.css'
import RankingBarChart from './RankingBarChart'
import Card from './Card'

const RankingGroup = () => {

    const dataSource = useSelector(state => state.home.view.detail)
    const showNum = 0

    const mapToProp = (source, propName) => ({
        id: source.alias,
        name: source.name,
        value: source[propName]
    })
    const qualityIndexData = dataSource.map(data => mapToProp(data, 'totalDq'))
    const completenessData = dataSource.map(data => mapToProp(data, 'totalIntegratedRate'))
    const veracityData = dataSource.map(data => mapToProp(data, 'totalCorrectness'))
    const validityData = dataSource.map(data => mapToProp(data, 'totalValidity'))

    return <Card title="数据质量排行榜">
        <div className={styles.item}>
            <Tab data={[{
                key: 'qualityIndex',
                title: '整体质量排名',
                content: <RankingBarChart data={qualityIndexData} showNum={showNum} />
            }]} />
        </div>
        <div className={styles.item}>
            <Tab data={[
                {
                    key: 'completeness',
                    title: '完整率',
                    content: <RankingBarChart data={completenessData} showNum={showNum} />
                },
                {
                    key: 'veracity',
                    title: '准确率',
                    content: <RankingBarChart data={veracityData} showNum={showNum} />
                },
                {
                    key: 'validity',
                    title: '有效率',
                    content: <RankingBarChart data={validityData} showNum={showNum} />
                },
            ]} />
        </div>
    </Card>
}

export default RankingGroup
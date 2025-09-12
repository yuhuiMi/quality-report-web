import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import StarBg from '../../components/StarBg'
import { currentAliasSelector, fetchViewData, showSiteSelector } from '../../redux/slices/homeSlice'
import GaugeGroup from './components/GaugeGroup'
import Map from './components/Map'
import RankingGroup from './components/RankingGroup'
import Signal from './components/Signal'
import TrendLine from './components/TrendLine'
import styles from './index.module.css'

const Home = () => {

    const currentAlias = useSelector(currentAliasSelector)
    const timerInterval = useSelector(state => state.common.config? state.common.config.pageConfig.home.timerInterval: 3600000)
    const showSite = useSelector(showSiteSelector)
    const dispatch = useDispatch()

    useEffect(() => {
        dispatch(fetchViewData({ alias: currentAlias, showSite: showSite }))

        if (timerInterval && timerInterval > 0) {
            const scheduleId = setInterval(() => {
                dispatch(fetchViewData({ alias: currentAlias, showSite: showSite }))
            }, timerInterval)

            return () => {
                clearInterval(scheduleId)
            }
        }
    }, [dispatch, currentAlias, timerInterval, showSite])

    return <div className={styles.container}>
        <StarBg />
        <div className={styles.content}>
            <div className={styles.left}>
                <div className={styles.line}>
                    <TrendLine />
                </div>
                <div className={styles.gauges}>
                    <GaugeGroup />
                </div>
            </div>
            <div className={styles.middle}>
                <div className={styles.title}>集控数据质量在线监测</div>
                <Map />
            </div>
            <div className={styles.right}>
                <div className={styles.signal}>
                    <Signal />
                </div>
                <div className={styles.ranking}>
                    <RankingGroup />
                </div>
            </div>
        </div>
    </div>
}

export default Home
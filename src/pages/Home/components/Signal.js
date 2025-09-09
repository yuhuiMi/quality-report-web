import React from 'react'
import { useSelector } from 'react-redux'
import { animated, useSpring } from 'react-spring'
import Card from './Card'
import styles from './Signal.module.css'

const Signal = () => {
    const { monitorSignalNum = 0,
        theoryCollSignalNum = 0,
        realCollSignalNum = 0 } = useSelector(state => state.home.signal)

    const { theoryColl, realColl } = useSpring(({
        from: { monitor: 0, theoryColl: 0, realColl: 0 },
        monitor: monitorSignalNum,
        theoryColl: theoryCollSignalNum,
        realColl: realCollSignalNum,
        config: {
            duration: 1000
        }
    }))

    const formatNum = (n) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n)

    return <Card title={
        <>
            <span>测点监测总数:</span>
            <span>{formatNum(monitorSignalNum)}</span>
        </>
    } >
        <div className={styles.content}>
            <div>实传累计测点总数: <animated.span>{realColl.to(n => formatNum(n))}</animated.span></div>
            <div>应传累计测点总数: <animated.span>{theoryColl.to(n => formatNum(n))}</animated.span></div>
        </div>
    </Card>
}

export default Signal
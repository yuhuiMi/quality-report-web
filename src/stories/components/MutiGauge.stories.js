import React, { useMemo, useState } from 'react'
import { useInterval } from '../../common/hooks'
import MutiGauge from '../../pages/Home/components/MutiGauge'
import { withProvider } from '../decorators'

export default {
    title: 'Component/MutiGauge',
    component: MutiGauge,
    parameters: {
        layout: 'padded',
        backgrounds: {
            default: 'dark'
        }
    },
    decorators: [
        withProvider
    ]
}

const getRamdomGauge = () => [
    {
        key: '1',
        v: Math.random() * 50 + 50,
        max: 100,
        min: 0,
        x: '50%',
        y: '25%',
        radius: '42%',
        title: '数据整体质量'
    },
    {
        key: '2',
        v: Math.random() * 50,
        max: 100,
        min: 0,
        x: '50%',
        y: '85%',
        radius: '42%',
        title: '数据完整率'
    },
]

export const Default = () => {
    const [gauges, setGauge] = useState(getRamdomGauge())

    const schedules = useMemo(() => [{
        time: 5000, cb: () => {
            setGauge(getRamdomGauge())
        }
    }], [])
    useInterval(schedules)

    return <div style={{ height: '100vh', width: '100%' }}>
        <MutiGauge gauges={gauges} />
    </div>
}
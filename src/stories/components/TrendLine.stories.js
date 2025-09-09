import React from 'react'
import { useDispatch } from 'react-redux'
import { useInterval } from '../../common/hooks'
import TrendLine from '../../pages/Home/components/TrendLine'
import { fetchViewData } from '../../redux/slices/homeSlice'
import { withProvider } from '../decorators'

export default {
    title: 'Component/TrendLine',
    component: TrendLine,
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

const Template = () => {
    const dispatch = useDispatch()
    useInterval([{
        cb: () => {
            dispatch(fetchViewData())
        },
        time: 4000
    }], true)
    return <div style={{
        width: '50vw',
        height: '400px'
    }}>
        <TrendLine />
    </div>
}
export const Default = Template.bind({})
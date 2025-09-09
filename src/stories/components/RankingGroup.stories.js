import React from 'react'
import { useDispatch } from 'react-redux'
import { useInterval } from '../../common/hooks'
import RankingGroup from '../../pages/Home/components/RankingGroup'
import { fetchViewData } from '../../redux/slices/homeSlice'
import { withProvider } from '../decorators'

export default {
    title: 'Component/RankingGroup',
    component: RankingGroup,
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
        height: '800px',
        width: '30vw'
    }}>
        <RankingGroup />
    </div>
}
export const Default = Template.bind({})
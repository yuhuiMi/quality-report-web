import React, { useEffect } from 'react'
import Map from '../../pages/Home/components/Map'
import { withFullScreenContainer, withProvider, withCommonState } from '../decorators'
import { currentAliasSelector, fetchViewData } from '../../redux/slices/homeSlice'
import { useDispatch, useSelector } from 'react-redux'

export default {
    title: 'Component/Map',
    component: Map,
    parameters: {
        layout: 'fullscreen',
        backgrounds: {
            default: 'dark'
        }
    },
    decorators: [
        withFullScreenContainer, withCommonState, withProvider
    ]
}

const Template = (args) => {
    const dispatch = useDispatch()
    const currentAlias = useSelector(currentAliasSelector)
    useEffect(() => {
        dispatch(fetchViewData(currentAlias))
        const id = setInterval(() => {
            dispatch(fetchViewData(currentAlias))
        }, 4000)
        return () => clearInterval(id)
    },[currentAlias])

    return <Map {...args}></Map>
}
export const Default = Template.bind({})
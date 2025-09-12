import React, { useEffect } from 'react'
import Map from '../../pages/Home/components/Map'
import { withFullScreenContainer, withProvider, withCommonState } from '../decorators'
import { currentAliasSelector, fetchViewData, showSiteSelector } from '../../redux/slices/homeSlice'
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
    const showSite = useSelector(showSiteSelector)
    useEffect(() => {
        dispatch(fetchViewData({ alias: currentAlias, showSite: showSite }))
        const id = setInterval(() => {
            dispatch(fetchViewData({ alias: currentAlias, showSite: showSite }))
        }, 4000)
        return () => clearInterval(id)
    },[currentAlias, showSite])

    return <Map {...args}></Map>
}
export const Default = Template.bind({})
import React from 'react'
import LoadingPage from '../../pages/Loading'

export default {
    title: 'Page/LoadingPage',
    component: LoadingPage,
    parameters: {
        layout: 'fullscreen'
    }
}

const Template = (args) => <LoadingPage {...args}></LoadingPage>
export const Default = Template.bind({})
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { SCOPE_TYPE } from '../../common/constants'
import { apiGet, extractResData } from '../../common/netUtils'
import { ApiThunkFactory } from '../utils'
import { toggleLoading } from './commonSlice'
import { logout } from './userSlice'

const initialState = {
    deviceTree: null,
    treeNodes: {}
}

const getTreeNode = (alias, scope, parent = null, children = []) => ({
    alias,
    scope,
    children,
    parent,
})

export const deviceSlice = createSlice({
    name: 'device',
    initialState,
    extraReducers(builder) {
        builder
            .addCase(fetchDeviceTree.fulfilled, (state, { payload }) => {
                state.deviceTree = payload
                if (payload && payload.length > 0) {
                    const newNodes = {}
                    payload.forEach(r => {
                        const regionNode = getTreeNode(r.regionAlias, SCOPE_TYPE.REGION)
                        r.sites.forEach(s => {
                            const siteNode = getTreeNode(s.facAlias, SCOPE_TYPE.FAC, regionNode.alias)
                            s.dev.forEach(d => {
                                const deviceNode = getTreeNode(d.devAlias, SCOPE_TYPE.DEVICE, siteNode.alias)
                                newNodes[d.devAlias] = deviceNode
                                siteNode.children.push(deviceNode.alias)
                            })
                            newNodes[s.facAlias] = siteNode
                            regionNode.children.push(siteNode.alias)
                        })
                        newNodes[r.regionAlias] = regionNode
                    })
                    state.treeNodes = newNodes
                } else {
                    state.treeNodes = {}
                }
            })
            .addCase(fetchDeviceTree.rejected, (state) => {
                state.deviceTree = []
                state.treeNodes = {}
            })
    }
})


export const fetchDeviceTree = new ApiThunkFactory('device/fetchRegionTree', (alias) => {
    const URL_TREE = 'dashboard/regionTree'
    return apiGet(URL_TREE, { alias: alias }).then(res => extractResData(URL_TREE, res))
}, createAsyncThunk).withLoading(toggleLoading).withAuth(logout).build()

export const deviceTreeSelector = state => state.device.deviceTree
export const deviceTreeNodesSelector = state => state.device.treeNodes

export default deviceSlice.reducer
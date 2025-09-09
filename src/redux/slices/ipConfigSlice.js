import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { apiGet, apiPost } from '../../common/netUtils'
import { ApiThunkFactory } from '../utils'
import { logout } from './userSlice'

const initialState = {
    nodes: {
        data: [],
        loading: false
    },
    nodeAdd: {
        success: false,
        loading: false,
    },
    nodeConfig: {
        success: false,
        loading: false,
    },
    nodeDelete: {
        success: false,
        loading: false,
    }
}

export const ipConfigSlice = createSlice({
    name: 'ipConfig',
    initialState,
    reducers: {},
    extraReducers(builder) {
        builder
            .addCase(getNodes.pending, (state, action) => {
                state.nodes.loading = true
            })
            .addCase(getNodes.fulfilled, (state, action) => {
                state.nodes.loading = false
                state.nodes.data = action.payload.data.data
            })
            .addCase(getNodes.rejected, (state, action) => {
                state.nodes.loading = false
                state.nodes.data = []
            })
            .addCase(addNode.pending, (state, action) => {
                state.nodeAdd.loading = true
                state.nodeAdd.success = false
            })
            .addCase(addNode.fulfilled, (state, action) => {
                state.nodeAdd.loading = false
                state.nodeAdd.success = true
            })
            .addCase(addNode.rejected, (state, action) => {
                state.nodeAdd.loading = false
                state.nodeAdd.success = false
            })
            .addCase(configNode.pending, (state, action) => {
                state.nodeConfig.loading = true
                state.nodeConfig.success = false
            })
            .addCase(configNode.fulfilled, (state, action) => {
                state.nodeConfig.loading = false
                state.nodeConfig.success = true
            })
            .addCase(configNode.rejected, (state, action) => {
                state.nodeConfig.loading = false
                state.nodeConfig.success = false
            })
            .addCase(deleteNode.pending, (state, action) => {
                state.nodeDelete.loading = true
                state.nodeDelete.success = false
            })
            .addCase(deleteNode.fulfilled, (state, action) => {
                state.nodeDelete.loading = false
                state.nodeDelete.success = true
            })
            .addCase(deleteNode.rejected, (state, action) => {
                state.nodeDelete.loading = false
                state.nodeDelete.success = false
            })

    }
})

//获取所有节点信息
export const getNodes = new ApiThunkFactory('ipConfig/getNodes', () => apiGet('IPConfig/nodeInfoQuery'),createAsyncThunk).build()
//修改节点
export const configNode = new ApiThunkFactory('ipConfig/configNode', (fac_alias, fac_uscada_ip, node_name, fac_type = -1) => apiPost('IPConfig/nodeInfoUpdate', {
    fac_alias,
    fac_uscada_ip,
    node_name,
    fac_type
}),createAsyncThunk).withAuth(logout).build()
//添加节点
export const addNode = new ApiThunkFactory('ipConfig/addNode', (node_name, fac_uscada_ip) => apiPost('IPConfig/nodeInfoInsert', {
    node_name,
    fac_uscada_ip
}),createAsyncThunk).withAuth(logout).build()
//删除节点
export const deleteNode = new ApiThunkFactory('ipConfig/deleteNode', (fac_alias) => apiGet('IPConfig/nodeInfoDelete', { fac_alias }),createAsyncThunk).withAuth(logout).build()

export default ipConfigSlice.reducer
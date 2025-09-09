/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/14
 */
import React, { useEffect, useState } from 'react'
import { connect } from 'react-redux'
import { Loading } from '../../components/Loading'
import NodeAdd from '../../components/NodeAdd'
import IpTable from '../../components/Tables/IpTable'
import { getNodes } from '../../redux/slices/ipConfigSlice'
import '../index.css'

const IpConfig = (props) => {
    const [showAddNode, setShow] = useState(false)
    const { nodes, loading, getNodes } = props

    useEffect(() => {
        getNodes()
    }, [getNodes])

    return (
        <div className="container">
            <span className="data-add-btn" onClick={() => setShow(true)}>
                添加节点
            </span>
            <IpTable dataSource={nodes} />
            <NodeAdd show={showAddNode}
                onSuccess={() => {
                    getNodes()
                    setShow(false)
                }}
                onCancel={() => setShow(false)} />
            <Loading show={loading} />
        </div>
    )
}

export default connect(
    state => ({
        nodes: state.ipConfig.nodes.data,
        addNodeSuccess: state.ipConfig.nodeAdd.success,
        loading: state.ipConfig.nodes.loading || state.ipConfig.nodeConfig.loading || state.ipConfig.nodeDelete.loading
    }),
    dispatch => ({
        getNodes: () => dispatch(getNodes())
    })
)(IpConfig)

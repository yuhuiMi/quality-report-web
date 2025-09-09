/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/16
 */

import React from 'react'
import {Table} from 'antd'
import './index.css'
import {Link} from 'react-router-dom'
import {tablePageSize} from '../../config/tableConfig'
 
export function SummaryTable(props) {
    let {tableData, showType = 'fac_name', showTime = 'year', onGotoFault} = props
    let ifLink = showType === 'wtg_name' && showTime === 'day'
    //hidden为1表示隐藏风机，2表示隐藏风场
    let columns = [
        {
            title: '序号',
            dataIndex: 'row_no',
            key: 'row_no',
            width: 100,
        },
        {
            title: '时间',
            dataIndex: 'time',
            key: 'time',
            width: 100,
        },
        {
            title: '风场名称',
            dataIndex: 'fac_name',
            key: 'fac_name',
            width: 100
        },
        {
            title: '风机名称',
            dataIndex: 'wtg_name',
            key: 'wtg_name',
            width: 100,
            hidden: 1,
        },
        {
            title: '风机型号',
            dataIndex: 'wtg_model_name',
            key: 'wtg_model_name',
            width: 100,
            hidden: 1,
        },
        {
            title: '数据质量（%）',
            dataIndex: 'normal_percent',
            key: 'normal_percent',
            sorter: true,
            sortDirections:['descend','ascend'],
            width: 100,
            render: (text, record) => renderColumn(text, record, '')
        },
        {
            title: '系统异常（%）',
            dataIndex: 'system_err_percent',
            key: 'system_err_percent',
            sorter: true,
            sortDirections:['descend','ascend'],
            width: 100,
            render: (text, record) => renderColumn(text, record, 'system_err_percent')
        },
        {
            title: '设备异常（%）',
            dataIndex: 'device_err_percent',
            key: 'device_err_percent',
            sorter: true,
            sortDirections:['descend','ascend'],
            width: 100,
            render: (text, record) => renderColumn(text, record, 'device_err_percent')
        },
        {
            title: '电量表读数跳变（%）',
            dataIndex: 'kwh2_err_percent',
            key: 'kwh2_err_percent',
            sorter: true,
            sortDirections:['descend','ascend'],
            width: 100,
            render: (text, record) => renderColumn(text, record, 'kwh2_err_percent')
        },
        {
            title: '电量总电度异常（%）',
            dataIndex: 'appproduction_err_percent',
            key: 'appproduction_err_percent',
            sorter: true,
            sortDirections:['descend','ascend'],
            width: 100,
            render: (text, record) => renderColumn(text, record, 'appproduction_err_percent')
        },
        {
            title: '风机状态异常（%）',
            dataIndex: 'state_err_percent',
            key: 'state_err_percent',
            sorter: true,
            sortDirections:['descend','ascend'],
            width: 100,
            render: (text, record) => renderColumn(text, record, 'state_err_percent')
        }
    ]
    if (showType === 'fac_name') {
        columns = columns.filter(item => !item.hidden || item.hidden === 2)
    } else {
        columns = columns.filter(item => !item.hidden || item.hidden === 1)
        if (showTime === 'day') {
            columns.push({
                title: '详情',
                dataIndex: 'wtg_alias',
                key: 'wtg_alias',
                width: 100,
                hidden: 1,
                render: (text, record) => {
                    return <span className="btn-in-row" onClick={() => props.onLookDetail(record)}>查看</span>
                }
            })
        }
    }
 
    function renderColumn(text, record, tag) {
        return ifLink ?
            <Link className="table-link" target="_blank" onClick={() => onGotoFault && onGotoFault(record,tag)}
                to={'fault_deal'}>{text}</Link> : text
    }
 
    return (
        <Table
            rowKey={(record) => record.row_no}
            className="table"
            scroll={{
                x: '80%',
                y: 700,
            }}
            pagination={{
                showSizeChanger: true,
                showQuickJumper: true,
                defaultPageSize: Number(tablePageSize[0]),
                style: {
                    color: '#30bdc1'
                },
                current: tableData.current_page,
                total: tableData.total,
                pageSizeOptions: tablePageSize,
                showTotal: (total, range) => `${range[0]}-${range[1]} 共 ${total} 项`
            }}
            rowClassName="row"
            bordered
            onChange={(pagination, filters, sorter) => {
                let {current, pageSize} = pagination
                props.onTableChanged && props.onTableChanged(current, pageSize, sorter)
            }}
            dataSource={tableData && tableData.rows} columns={columns} {...props}/>
    )
}
 
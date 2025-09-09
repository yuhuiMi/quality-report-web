/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/17
 */
import React from 'react'
import {Table} from 'antd'
import './index.css'
import {tablePageSize} from '../../config/tableConfig'


export function ManufacturerTable(props) {

    let columns = [
        {
            title: '排名',
            key: 'row_no',
            dataIndex: 'row_no',
            width: 100,
        },
        {
            title: '风机厂家',
            key: 'wtg_manufacturer',
            dataIndex: 'wtg_manufacturer',
            width: 100,
        },
        {
            title: '风机台数',
            key: 'wtg_num',
            dataIndex: 'wtg_num',
            width: 100,
        },
        {
            title: '数据质量（%）',
            key: 'normal_percent',
            dataIndex: 'normal_percent',
            width: 100,
        }
        , {
            title: '起始时间',
            key: 'start_time',
            dataIndex: 'start_time',
            width: 100,
        },
        {
            title: '结束时间',
            key: 'end_time',
            dataIndex: 'end_time',
            width: 100,
        }
    ]

    let {tableData} = props

    return (
        <Table columns={columns}
            rowKey={(record) => record.row_no}
            className="table"
            scroll={{
                x: '80%',
                y: 700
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
                showTotal: (total, range) => `${range[0]}-${range[1]} 共 ${total} 项`,
            }}
            onChange={(pagination, filters, sorter) => {
                let {current, pageSize} = pagination
                props.onTableChanged && props.onTableChanged(current, pageSize)
            }}
            rowClassName="row"
            bordered
            dataSource={tableData.rows} {...props}/>
    )
}

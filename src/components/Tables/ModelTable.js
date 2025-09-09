/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/17
 */

import React from 'react'
import {Table} from 'antd'
import './index.css'
import {tablePageSize} from '../../config/tableConfig'


function ModelTable(props) {
    let columns = [
        {
            title: '排名',
            dataIndex: 'row_no',
            key: 'row_no',
            width: 100
        },
        {
            title: '数据质量（%）',
            dataIndex: 'normal_percent',
            key: 'normal_percent',
            width: 100
        },
        {
            title: '风机型号',
            dataIndex: 'wtg_model_name',
            key: 'wtg_model_name',
            width: 100
        },
        {
            title: '厂家名称',
            dataIndex: 'wtg_manufacturer',
            key: 'wtg_manufacturer',
            width: 100
        },
        {
            title: '风机台数',
            dataIndex: 'wtg_num',
            key: 'wtg_num',
            width: 100
        }
    ]
    let {tableData} = props

    return (
        <Table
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
                current: tableData.current_page,
                total: tableData.total,
                style: {
                    color: '#30bdc1'
                },
                pageSizeOptions: tablePageSize,
                showTotal: (total, range) => `${range[0]}-${range[1]} 共 ${total} 项`
            }}
            rowClassName="row"
            bordered
            onChange={(pagination, filters, sorter) => {
                let {current, pageSize} = pagination
                props.onTableChanged && props.onTableChanged(current, pageSize)
            }}
            dataSource={tableData && tableData.rows} columns={columns} {...props}/>
    )
}

export default ModelTable

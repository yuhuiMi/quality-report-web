/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/18
 */
import React from 'react'
import {Table} from 'antd'
import './index.css'
import {tablePageSize} from '../../config/tableConfig'


export function FactoryTable(props) {
    let columns = [
        {
            title: '排名',
            dataIndex: 'row_no',
            key: 'row_no',
            width: 100
        },
        {
            title: '风场名称',
            dataIndex: 'fac_name',
            key: 'fac_name',
            width: 100,
        },
        {
            title: '数据质量（%）',
            dataIndex: 'normal_percent',
            key: 'normal_percent',
            width: 100,
        },
        {
            title: '风机台数',
            dataIndex: 'wtg_num',
            key: 'wtg_name',
            width: 100
        }
    ]
    let {tableData} = props
    let dataSource = []
    if (tableData && tableData.total) {
        let maxManuCount = Math.max(...tableData.rows.map(item => item.manu_detail && item.manu_detail.length))
        dataSource = tableData.rows.map(item => {
            let data = {
                ...item
            }
            for (let i = 0; i < data.manu_detail.length; i++) {
                data['manufacturer' + i] = data.manu_detail[i]
            }
            delete data.manu_detail
            return data
        })
        for (let i = 0; i < maxManuCount; i++) {
            columns.push({
                title: '厂家名称',
                dataIndex: 'manufacturer' + i,
                className: 'manufacturer',
                key: 'manufacturer' + i,
                colSpan: i === 0 ? maxManuCount : 0,
                render: function (value) {
                    if (value) {
                        return {
                            children: `${value.wtg_manufacturer || '未知'}数据质量：${value.normal_percent}`
                        }
                    }
                }
            })
        }
    }

    return (
        <Table {...props}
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
            // eslint-disable-next-line no-unused-vars
            onChange={(pagination, filters, sorter) => {
                let {current, pageSize} = pagination
                props.onTableChanged && props.onTableChanged(current, pageSize)
            }}
            rowClassName="row"
            columns={columns}
            dataSource={dataSource}
            bordered/>
    )
}

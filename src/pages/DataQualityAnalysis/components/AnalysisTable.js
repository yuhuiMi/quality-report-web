import { Table } from 'antd'
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { SCOPE_TYPE, TIME_UNIT } from '../../../common/constants'
import { useOnWindowResizeLayout } from '../../../common/hooks'
import { tablePageSize } from '../../../config/tableConfig'
import { fetchAnalysisReport } from '../../../redux/slices/analysisSlice'
import styles from './AnalysisTable.module.css'

export const getTableColumns = (scope, timeUnit) => [
    {
        title: '时间',
        dataIndex: 'time',
        key: 'time',
        width: 140,
        render: (text) => <span>{text + (timeUnit === TIME_UNIT.HOUR ? ':00' : '')}</span>
    },
    ...getDynColumns(scope),
    {
        title: '数据整体质量(%)',
        dataIndex: 'totalDq',
        key: 'totalDq',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '数据完整率(%)',
        dataIndex: 'totalIntegratedRate',
        key: 'totalIntegratedRate',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '数据缺失(%)',
        dataIndex: 'data_loss_percent',
        key: 'data_loss_percent',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '数据不变化(%)',
        dataIndex: 'data_dead_percent',
        key: 'data_dead_percent',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '数据准确率(%)',
        dataIndex: 'totalCorrectness',
        key: 'totalCorrectness',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '电表读数异常(%)',
        dataIndex: 'kwh2_err_percent',
        key: 'kwh2_err_percent',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '总电度异常(%)',
        dataIndex: 'appproduction_err_percent',
        key: 'appproduction_err_percent',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '风机状态异常(%)',
        dataIndex: 'state_err_percent',
        key: 'state_err_percent',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '数据有效率(%)',
        dataIndex: 'totalValidity',
        key: 'totalValidity',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
    {
        title: '数据越限异常(%)',
        dataIndex: 'data_over_percent',
        key: 'data_over_percent',
        sortOrder: null,
        sorter: true,
        width: 150,
    },
]

const getDynColumns = (scope) => {
    switch (scope) {
        case SCOPE_TYPE.DEVICE: {
            return []
        }
        case SCOPE_TYPE.FAC: {
            return [
                {
                    title: '风场名称',
                    dataIndex: 'fac_name',
                    key: 'fac_name',
                    width: 150,
                },
            ]
        }
        case SCOPE_TYPE.REGION: {
            return [
                {
                    title: '区域名称',
                    dataIndex: 'region_name',
                    key: 'region_name',
                    width: 150,
                },
            ]
        }
        default: {
            return []
        }
    }
}

const analysisTable = forwardRef(({ parameters }, ref) => {
    const dispatch = useDispatch()

    const [pageParams, setPageParams] = useState()

    useEffect(() => {
        setPageParams({
            pageNum: 1,
            pageSize: pageParams?.pageSize || parseInt(tablePageSize[0]),
            // pageSize: parseInt(tablePageSize[0]),
            initial: true
        })
    }, [parameters])

    const toApiOrder = (o) => {
        if (!o) return
        if (o === 'descend') return 'desc'
        if (o === 'ascend') return 'asc'
    }

    useEffect(() => {
        if (parameters && pageParams) {
            dispatch(fetchAnalysisReport({
                ...parameters,
                pageNum: pageParams.pageNum,
                pageSize: pageParams.pageSize,
                orderCols: pageParams?.sorter?.order ? `${pageParams.sorter.colKey} ${toApiOrder(pageParams.sorter.order)}` : undefined
            }))
        }
    }, [pageParams])

    const tableData = useSelector(state => {
        if (state.analysis && state.analysis.data) {
            return state.analysis.data
        }
        return {
            total: 0,
            total_pages: 1,
            current_page: 1,
            rows: []
        }
    })
    const dataSource = tableData.rows

    const columns = getTableColumns(parameters.scopeUnit, parameters.timeUnit)
    // 这里是有问题的，修改了对象参数
    if (pageParams?.sorter?.colKey && columns.findIndex(c => c.key === pageParams.sorter.colKey) >= 0) {
        columns[columns.findIndex(c => c.key === pageParams.sorter.colKey)].sortOrder = pageParams.sorter.order
    }
    
    useImperativeHandle(ref, () => ({ pageParams: pageParams }))

    const containerRef = useRef()
    const [scrollY, setScrollY] = useState(0)
    useOnWindowResizeLayout(() => {
        const containerEle = containerRef.current
        if (containerEle) {
            const h = containerRef.current.getBoundingClientRect().height
            setScrollY(h - 100)
        }
    }, [containerRef], true)

    return <div className={styles.container} ref={containerRef}>
        <Table 
            rowKey={(record) => record.row_no}
            scroll={{
                x: columns.reduce((p, n) => p + n, 0),
                y: scrollY
                // y: dataSource.length > 18 ? 300 : undefined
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
                let { current, pageSize } = pagination

                const needRelocateToFirstPage = pageSize !== pageParams.pageSize ||
                    sorter.columnKey !== pageParams.sorter?.colKey ||
                    sorter.order !== pageParams.sorter?.order

                setPageParams({
                    ...pageParams,
                    sorter: sorter && sorter.columnKey ? {
                        colKey: sorter.columnKey,
                        order: sorter.order
                    } : undefined,
                    pageNum: needRelocateToFirstPage ? 1 : current,
                    pageSize: pageSize
                })
            }}
            rowClassName="row"
            columns={columns}
            dataSource={dataSource}
            bordered />
    </div>
})

analysisTable.displayName = 'analysisTable'

export default analysisTable
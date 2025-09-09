import { message } from 'antd'
import moment from 'moment'
import React, { useCallback, useRef, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { SCOPE_TYPE, TIME_UNIT } from '../../common/constants'
import { useQuery } from '../../common/hooks'
import Export from '../../components/Button/Export'
import Query from '../../components/Button/Query'
import GroupSelect from '../../components/GroupSelect'
import TimePicker from '../../components/My97DatePickerConfigurable'
import Page from '../../components/Page'
import { updateCurrentAlias, currentAliasSelector, exportAnalysisReport } from '../../redux/slices/analysisSlice'
import { deviceTreeNodesSelector, deviceTreeSelector } from '../../redux/slices/deviceSlice'
import AnalysisTable, { getTableColumns } from './components/AnalysisTable'
import ObjectTree from './components/ObjectTree'
import styles from './index.module.css'

const DataQualityAnalysis = () => {

    const GROUP_KEY = {
        TIME: 'time',
        SCOPE: 'scope'
    }

    const query = useQuery()
    const dispatch = useDispatch()

    const deviceTree = useSelector(deviceTreeSelector)
    const deviceTreeNodes = useSelector(deviceTreeNodesSelector)

    const ifVisitedByHeadquarters = deviceTree && deviceTree.length > 1

    const getTimePickerCfgByUnit = (unit, st, et) => { //首页钻取时无 st 和 et
        let pickerDateFmt
        let defaultSt
        let defaultEt
        if (!st || !et) {//首页钻取
            pickerDateFmt = 'yyyy-MM-dd'
            const baseDate = moment().minute(0).second(0)
            if (unit === TIME_UNIT.MONTH) {
                baseDate.hour(0)
                defaultEt = baseDate
                defaultSt = baseDate.clone().month(0).date(1)
            } else if (unit === TIME_UNIT.DAY) {
                baseDate.hour(0)
                defaultEt = baseDate
                defaultSt = baseDate.clone().date(1)
            } else {
                pickerDateFmt = 'yyyy-MM-dd HH:00'
                defaultEt = baseDate
                defaultSt = baseDate.clone().hour(0)
            }
        } else {
            if (unit === TIME_UNIT.YEAR || unit === TIME_UNIT.MONTH || unit === TIME_UNIT.DAY) {
                pickerDateFmt = 'yyyy-MM-dd'
                defaultEt = moment({ year: et.year(), month: et.month(), date: et.date() })
                defaultSt = moment({ year: st.year(), month: st.month(), date: st.date() })
            } else {
                pickerDateFmt = 'yyyy-MM-dd HH:00'
                defaultEt = et
                defaultSt = st
            }
        }

        return {
            pickerDateFmt, defaultSt, defaultEt
        }
    }

    const [timeData, setTimeData] = useState(() => {
        const unit = query.analysis.time ? query.analysis.time : TIME_UNIT.DAY
        const cfg = getTimePickerCfgByUnit(unit)
        return {
            ...cfg,
            timeUnit: unit
        }
    })
    const { pickerDateFmt, defaultSt, defaultEt, timeUnit } = timeData

    const [scopeUnit, setScopeUnit] = useState(query.analysis.scope && ifVisitedByHeadquarters ?
        query.analysis.scope : SCOPE_TYPE.REGION)
    const alias = useSelector(currentAliasSelector).filter(v => {
        return !!(deviceTreeNodes[v] && deviceTreeNodes[v].scope === SCOPE_TYPE.FAC);
    })
    
    const calcNewTimeData = (newUnit) => {
        const [st, et] = timeRef.current.getDate()
        return {
            ...getTimePickerCfgByUnit(newUnit, moment(st), moment(et)),
            timeUnit: newUnit
        }
    }

    const handleSelectGroup = useCallback((selected, oldValues) => {
        const newScope = selected[GROUP_KEY.SCOPE]
        const oldScope = oldValues[GROUP_KEY.SCOPE]
        if (newScope !== oldScope) {
            setScopeUnit(newScope)
            //dispatch(updateCurrentAlias(calcNewAlias(alias, newScope, oldScope)))
        }

        const timeData = calcNewTimeData(selected[GROUP_KEY.TIME])
        setTimeData(timeData)
    }, [GROUP_KEY.SCOPE, GROUP_KEY.TIME, alias, dispatch])

    const handleObjectCheck = useCallback((v) => {
        dispatch(updateCurrentAlias(v))
    }, [dispatch])

    const timeRef = useRef()

    /**
     * 实际查询使用的filters
     */
    const [executedFilters, setExecuted] = useState({
        timeUnit: timeUnit,
        scopeUnit: scopeUnit,
        alias: alias,
        st: moment(defaultSt).format(pickerDateFmt.replace('dd', 'DD')),
        et: moment(defaultEt).format(pickerDateFmt.replace('dd', 'DD'))
    })

    const validateFilter = () => {
        const [st, et] = timeRef.current.getDate()
        if (!st) { message.error('请选择开始时间'); return }
        if (!et) { message.error('请选择结束时间'); return }
        if (!timeUnit) { message.error('请选择聚合时间'); return }
        if (!scopeUnit) { message.error('请选择聚合对象'); return }
        return true
    }
    const doQuery = () => {
        if (!validateFilter()) { return }
        const [st, et] = timeRef.current.getDate()

        setTimeData({
            ...timeData,
            defaultEt: moment(et),
            defaultSt: moment(st)
        })

        setExecuted({
            timeUnit: timeUnit,
            scopeUnit: scopeUnit,
            alias: alias,
            //alias: JSON.parse(JSON.stringify(alias)),
            st: moment(st).format(pickerDateFmt.replace('dd', 'DD')),
            et: moment(et).format(pickerDateFmt.replace('dd', 'DD'))
        })
    }

    const queryRes = useSelector(state => {
        return state.analysis;
    })

    const doExport = () => {
        if(queryRes.data.total === 0) {
            message.error('无数据');
            return;
        };
        if (!validateFilter()) { return }
        const [st, et] = timeRef.current.getDate()

        const columns = getTableColumns(scopeUnit, timeUnit)

        const field_cols = columns.map(c => c.dataIndex).join(',')
        const header_cols = columns.map(c => c.title).join(',')

        if (tableRef.current) {
            dispatch(exportAnalysisReport({
                orderCols: queryRes.orderCols,
                field_cols: field_cols,
                header_cols: header_cols,
                st: moment(st).format(pickerDateFmt.replace('dd', 'DD')),
                et: moment(et).format(pickerDateFmt.replace('dd', 'DD')),
                alias: alias,
                timeUnit: timeUnit,
                scopeUnit: scopeUnit,
            }))
        }
    }

    const tableRef = useRef()
    return <Page>
        <div className={styles.filterGroup}>
            <div className={styles.group}>
                <GroupSelect optGroup={[
                    {
                        key: GROUP_KEY.TIME,
                        text: '时间',
                        opt: [
                            { key: TIME_UNIT.HOUR, text: '小时' },
                            { key: TIME_UNIT.DAY, text: '日' },
                            { key: TIME_UNIT.MONTH, text: '月' },
                            { key: TIME_UNIT.YEAR, text: '年' },
                        ]
                    },
                    {
                        key: GROUP_KEY.SCOPE,
                        text: '对象',
                        opt: [
                            { key: SCOPE_TYPE.REGION, text: '区域' },
                            { key: SCOPE_TYPE.FAC, text: '场站' },
                            // { key: SCOPE_TYPE.DEVICE, text: '设备' },
                        ].concat(ifVisitedByHeadquarters ? [{ key: SCOPE_TYPE.TOTAL, text: '总部' }] : [])
                    }
                ]} title="请选择聚合" onSelect={handleSelectGroup} defaultOpt={{ [GROUP_KEY.TIME]: timeUnit, [GROUP_KEY.SCOPE]: scopeUnit }} />
            </div>
            <div className={styles.tree}>
                <ObjectTree 
                    type={scopeUnit} 
                    onCheck={handleObjectCheck} 
                    defaultKeys={alias} 
                />
            </div>
            <div>
                <TimePicker ref={timeRef} isRange config={[{
                    dateFmt: pickerDateFmt,
                    realTimeFmt: 'HH'
                }, {
                    dateFmt: pickerDateFmt,
                    realTimeFmt: 'HH'
                }]} defaultV={[timeData.defaultSt, timeData.defaultEt]} isLong={!timeUnit || timeUnit === TIME_UNIT.HOUR} />
            </div>
            <Query className={styles.firstBtn} onClick={doQuery} />
            <Export onClick={() => doExport()} />
        </div>
        <div className={styles.table}>
            <AnalysisTable 
                ref={tableRef}
                parameters={executedFilters}
            />
        </div>
    </Page>
}

export default DataQualityAnalysis
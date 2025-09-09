/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/16
 */

import React, {useState, useEffect} from 'react'
import {DatePicker, Icon} from 'antd'
import moment from 'moment'
import './index.css'

const {RangePicker} = DatePicker

export function TimeSelect(props) {

    const {onRangeChanged} = props

    const [dateRange, setDateRange] = useState([moment().format('YYYY-MM-DD'), moment().format('YYYY-MM-DD')])

    function onChange(dates, dataStrings) {
        setDateRange(dataStrings)
    }

    useEffect(() => {
        onRangeChanged && onRangeChanged(dateRange)
    }, [dateRange, onRangeChanged])


    return (
        <RangePicker
            className="time-select"
            showTime={false}
            format="YYYY-MM-DD"
            defaultValue={[moment(new Date(), 'YYYY-MM-DD'), moment(new Date(), 'YYYY-MM-DD')]}
            onChange={onChange}
            disabledDate={current => current > moment(Date.now())}
            allowClear={false}
            separator={'至'}
            suffixIcon={<Icon type={'calendar'} style={{color: '#fff'}}/>}
        />
    )
}

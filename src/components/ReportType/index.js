/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/15
 */
import React, {useState, useEffect} from 'react'
import {Icon} from 'antd'
import './index.css'

export function ReportType(props) {

    const COMPONENT_ID = 'report_type'

    const [current, setReport] = useState(props.titles[0])
    const [showReport, setShowReport] = useState(false)
    const [rect, setRect] = useState({x: 0, y: 0, width: 0, height: 0})
    const {titles, onReportChanged} = props

    function onClick(e) {
        setShowReport(!showReport)
        setRect(e.currentTarget.getBoundingClientRect())
    }

    function onReportClick(title, index) {
        setReport(title)
        setShowReport(false)
        onReportChanged && onReportChanged(title, index)
    }

    function hideReport(e) {
        if (e.target.id !== COMPONENT_ID) {
            setShowReport(false)
        }
        return true
    }

    useEffect(() => {
        document.addEventListener('click', hideReport)
        return () => document.removeEventListener('click', hideReport)
    }, [showReport])


    return (
        <div className="report-drop-down-wrap">
            <span className="report-drop-down-label"
                id={COMPONENT_ID}
                onClick={onClick}>
                {current}<Icon type={'caret-down'}/>
            </span>
            <div className="report-drop-down" style={{
                top: rect.height,
                left: 0,
                width: rect.width,
                display: showReport ? 'block' : 'none'
            }}>
                {
                    titles.map((title, index) => <div key={index}
                        style={{
                            backgroundColor: current === title ? '#28c6de' : 'inherit'
                        }}
                        onClick={() => onReportClick(title, index)}
                        className="report-drop-down-item">{title}</div>)
                }
            </div>
        </div>
    )
}

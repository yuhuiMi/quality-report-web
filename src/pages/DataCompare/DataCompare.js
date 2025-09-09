/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/11/08
 */

import React, { Component } from 'react'
import '../index.css'
import { SearchSelect } from '../../components/SearchSelect/index.js'
import Single97DatePicker from '../../components/Single97DatePicker/My97DatePicker'
import { CompareCurve } from '../../components/CompareCurve'
import { connect } from 'react-redux'
import { getBayTree, getHistoryData, getPointTree, getRealTimeData } from '../../redux/slices/dataCompareSlice'
import { resetPage } from '../../redux/slices/commonSlice'
import { Loading } from '../../components/Loading'
import { message } from 'antd'
import moment from 'moment'
import iconList from '../../asset/images/icon_list.png'

const dict = {
    'fac_type_0': '升压站',
    'fac_type_1': '火电厂',
    'fac_type_2': '水电厂',
    'fac_type_3': '风场',
    'fac_type_4': '虚拟厂站',
    'fac_type_5': '光伏电站',
    'yx': '遥信',
    'yc': '遥测',
    'dd': '电量'
}
class DataCompare extends Component {


    constructor(props) {
        super(props)
        this.state = {
            pointPlaceholder: '请选择测点',
            pointName: '',
            pointAlias: '',
            isYX: false,
            date: new Date(),
        }
    }


  getPanelWidth = (data) => {
      let margin = 20
      let length = data.length
      if (length > 4) {
          return `calc(calc(100% - 4 * ${margin}px) / 3)`
      }
      if (length % 2 === 0) {
          return `calc(calc(100% - 3 * ${margin}px) / 2)`
      }
      return `calc(calc(100% - ${length + 1} * ${margin}px) / ${length})`
  };

  componentDidMount() {
      document.title = '数据对比'
      this.props.resetPage()
      this.props.getBayTree()
  }

  genBayTreeData = () => {
      let { bayTreeData } = this.props
      let keys = Object.keys(bayTreeData)
      if (!keys || keys.length === 0) {
          return []
      }
      return keys.map(item => ({
          key: item,
          title: dict[item],
          value: item,
          disabled: true,
          children: bayTreeData[item].map(it => (
              {
                  disabled: true,
                  key: it.fac_alias,
                  value: it.fac_alias,
                  title: it.fac_name,
                  children: it.bays.map(i => ({ key: i.bay_alias, value: i.bay_alias, title: i.bay_name }))
              }))
      }))
  };

  genPointData() {
      let { pointTreeData } = this.props
      let keys = Object.keys(pointTreeData)
      if (!keys || keys.length === 0) {
          return []
      }
      return keys.map(item => ({
          key: item,
          title: dict[item],
          value: item,
          disabled: true,
          children: pointTreeData[item].map(it => ({
              key: it.point_alias,
              value: it.point_alias,
              title: it.point_name,
              type: item
          }))
      }))
  }

  onSelectedBay = async (bay_alias) => {
      this.setState({
          pointPlaceholder: ''
      }, () => this.setState({
          pointPlaceholder: '请选择测点'
      }))
      await this.props.getPointTree(bay_alias)
      this.genPointData()
  };

  onSelectedPoint = (pointAlias, pointName, pointType) => {
      this.setState({
          pointName,
          pointAlias,
          isYX: pointType === 'yx'
      }, this.queryHistory)
      this.props.getRealTimeData(pointAlias)
  };

  queryHistory = async () => {
      let date = document.getElementById('d4314').value
      this.setState({ date })
      let { pointAlias } = this.state
      if (!pointAlias) {
          message.error('请先选择测点')
          return
      }
      try {
          await this.props.getHistoryData(pointAlias, date)
      } catch (e) {
          let { historyCode, historyMessage } = this.props
          //当返回code为0020时, 表示没有配置站端及集控的USCADA服务IP, 会提示用户先去配置IP;
          if (historyCode === '0020') {
              setTimeout(() => {
                  alert(historyMessage)
                  window.location.hash = '#/ip_config'
              }, 100)
          }
      }
  };


  render() {
      let { realtimePoint, loading, historyData, historySuccess } = this.props
      let { pointPlaceholder, pointName, isYX } = this.state
      return (
          <div className="container">
              <h2 className='data-panel-h2'>实时数据</h2>
              <span>
                  <SearchSelect
            id={'bay_select'}
            dataSource={this.genBayTreeData()}
            onSelected={this.onSelectedBay}
            className="select-tree-select" placeholder={'请选择设备'} notFoundContent={'未找到设备'}
            searchPlaceholder="请输入设备名" />
                  <SearchSelect
            id={'point_select'}
            dataSource={this.genPointData()}
            onSelected={this.onSelectedPoint}
            className="select-tree-select data-point-select"
            placeholder={pointPlaceholder}
            notFoundContent={'未找到测点'}
            searchPlaceholder="请输入测点名" />
              </span>
              <div className="data-panel-wrap">
                  {realtimePoint && realtimePoint.map((item, index) => <div key={index} className="data-panel-item" style={{
                      width: this.getPanelWidth(realtimePoint),
                  }}>
                      <div className="data-panel">
                          <div className="data-panel-title">
                              {item.node_name}（{item.fac_uscada_ip}）
                          </div>
                          <span
                className="data-span-item">服务器时间: <span>{moment(item.config && item.config.server_datetime).format('YYYY-MM-DD HH:mm:ss')}</span></span>
                          <span className="data-span-item">{pointName}: <span>{item.realtime && item.realtime.value}</span></span>
                          {item.realtime && item.realtime.total_production !== undefined &&
                <span
                  className="data-span-item">总电度: <span>{item.realtime && item.realtime.total_production}</span></span>}
                          <span
                className="data-span-item">状态: <span>{item.realtime && item.realtime.status !== String(-1) ? '有效' : '无效'}</span></span>
                          <div className="data-content-wrap">
                              <div className="data-content-param">
                                  <div className="data-content-param-title">
                    接入参数:
                                  </div>
                                  <ul>
                                      {item.config && item.config.accept_param && Object.keys(item.config && item.config.accept_param).map(it =>
                                          <li slot={item.config && item.config.accept_param[it].name}
                        key={item.config && item.config.accept_param[it].order}>
                                              <img alt={item.config && item.config.accept_param[it].name}
                          src={iconList}
                          className="data-list-icon" />
                                              <span>{item.config && item.config.accept_param[it].name}: </span><span
                          className="data-content-value-span">{item.config && item.config.accept_param[it].value}</span>
                                          </li>
                                      ).filter(o => o && !!o.props.slot).sort((s1, s2) => s1.key - s2.key)}
                                  </ul>
                              </div>
                              {item.config && item.config.forward_param_list && item.config.forward_param_list.map((it, i) => (
                                  <div key={i} className="data-content-param">
                                      <div className="data-content-param-title">
                      转发参数{item.config.forward_param_list.length > 1 ? i + 1 : ''}:
                                      </div>
                                      <ul>
                                          {it && Object.keys(it).map(o => <li slot={it[o] && it[o].name}
                        key={it[o].order}>
                                              <img alt={it[o].name} src={iconList}
                          className="data-list-icon" /><span>{it[o].name}: </span><span
                            className="data-content-value-span">{it[o].value}</span>
                                          </li>).filter(x => x && !!x.props.slot).sort((s1, s2) => s1.key - s2.key)}
                                      </ul>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>)}
              </div>
              <div className='data-panel-divider' />
              <div>
                  <h2 className='data-panel-h2'>历史数据</h2>
                  <Single97DatePicker />
                  <span className="search-btn" onClick={this.queryHistory}>历史查询</span>
              </div>
              <div className="data-highcharts-wrap">
                  <CompareCurve isYX={isYX} date={moment(this.state.date).format('YYYY-MM-DD')}
            point={historySuccess ? pointName : '示例'} data={historyData} />
              </div>
              <Loading show={loading} />
          </div>
      )
  }
}

export default connect(
    state => ({
        bayTreeData: state.dataCompare.bayTree.data,
        pointTreeData: state.dataCompare.pointTree.data,
        realtimePoint: state.dataCompare.realtimePoint.data,
        loading: state.dataCompare.realtimePoint.loading || state.dataCompare.historyPoint.loading,
        historyData: state.dataCompare.historyPoint.data,
        historySuccess: state.dataCompare.historyPoint.success,
        historyCode: state.dataCompare.historyPoint.code,
        historyMessage: state.dataCompare.historyPoint.message,
    }),
    dispatch => ({
        getBayTree: () => dispatch(getBayTree()),
        getPointTree: (bay_alias) => dispatch(getPointTree(bay_alias)),
        getRealTimeData: (point_alias) => dispatch(getRealTimeData(point_alias)),
        getHistoryData: (point, date) => dispatch(getHistoryData({ point, date })),
        resetPage: () => dispatch(resetPage())
    })
)(DataCompare)

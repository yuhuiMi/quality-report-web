/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/11
 */
import React, {Component} from 'react'
import '../index.css'
import {WTGSelect} from '../../components/WTGSelect'
import {connect} from 'react-redux'
import {message} from 'antd'
import {countSolved, getException} from '../../redux/slices/faultDealSlice'
import { getTree } from '../../redux/slices/commonSlice'
import My97DatePicker from '../../components/My97DatePicker'
import {ExceptionType} from '../../components/ExceptionType'
import {tablePageSize} from '../../config/tableConfig'
import FaultTable from '../../components/Tables/FaultTable'
import {Loading} from '../../components/Loading'
import {faultTypes} from '../../config/tabConfig'
import {FaultUtils} from '../../common/faultUtils'

let faultPage = 1
let faultPageSize = Number(tablePageSize[0])
class FaultDeal extends Component {

    constructor(props) {
        super(props)
        let wtg_alias = FaultUtils.getSelectedFault().wtg_alias
        this.state = {
            wtg_alias: wtg_alias ? `'${wtg_alias}'` : '',
            fault_type: FaultUtils.getSelectedFault().fault_id || '',
            order_cols: 'err_task_id asc,question_id asc',
            err_question_id: '',
            device_name: '',
            solution: ''
        }
    }

    componentDidMount() {
        document.title = '故障处理'
        //若风机别名存在，则认为是从质量报表页面表格数据中点击而来的
        if (this.state.wtg_alias) {
            this.query()
        }
    }


  onWtgChecked = (wtg_alias) => {
      this.setState({
          wtg_alias
      })
  };

  onExceptionChanged = (fault) => {
      this.setState({
          fault_type: fault.id
      })
  };

  query = () => {
      let {wtg_alias, fault_type, order_cols, err_question_id, device_name, solution} = this.state
      if (!wtg_alias) {
          message.error('请先选择风机')
          return
      }
      let start_time = document.getElementById('d4311').value
      let end_time = document.getElementById('d4312').value
      this.props.getException(start_time, end_time, wtg_alias, fault_type, faultPage, faultPageSize, order_cols, err_question_id, device_name, solution)
      this.props.countSolved(start_time, end_time, wtg_alias, fault_type)
  };

  onTableChanged = (page, pageSize, order_cols, err_question_id, device_name, solution) => {
      faultPage = page
      faultPageSize = pageSize
      this.setState({
          order_cols,
          err_question_id,
          device_name,
          solution: solution === '是' ? '1' : (solution === '否' ? '0' : ''),
      }, this.query)
  };



  render() {
      let {solvedCount, faultData} = this.props
      return (
          <div className="container">
              <div className="fault-header">
                  <WTGSelect wtgData={this.props.treeData}
                      defaultWtgAlias={FaultUtils.getSelectedFault().wtg_alias}
                      defaultWtgName={FaultUtils.getSelectedFault().wtg_name}
                      onWtgChecked={this.onWtgChecked}/>
                  <My97DatePicker
                      defaultTime={FaultUtils.getSelectedFault().time}
                  />
                  <ExceptionType
                      defaultChecked={FaultUtils.getSelectedFault().fault_id}
                      types={faultTypes} onExceptionChanged={this.onExceptionChanged}/>
                  <span className="search-btn" onClick={this.query}>查询</span>
                  {
                      (solvedCount.soluted_count || solvedCount.soluted_count === 0) && faultData.total ?
                          <div className="fault-summary">
                              <span>累计问题:  {faultData.total}</span>
              &nbsp;&nbsp;&nbsp;&nbsp;
                              <span>问题闭环率:  {(solvedCount.soluted_count / faultData.total * 100).toFixed(2)}%</span>
                          </div> : ''
                  }
              </div>
              <FaultTable tableData={this.props.faultData}
                  onSubmit={this.query}
                  onTableChanged={this.onTableChanged}/>
              <Loading show={this.props.loading}/>
          </div>
      )
  }
}

export default connect(
    state => ({
        treeData: state.common.tree.data,
        faultData: state.faultDeal.tableData,
        loading: state.faultDeal.loading,
        solvedCount: state.faultDeal.solvedCount.data
    }),
    dispatch => ({
        getTree: () => dispatch(getTree()),
        getException: (start_time, end_time, wtg_alias, err_type, page_num, page_size, order_col, err_question_id, device_name, solution) => dispatch(getException(start_time, end_time, wtg_alias, err_type, page_num, page_size, order_col, err_question_id, device_name, solution)),
        countSolved: (start_time, end_time, wtg_alias, err_type) => dispatch(countSolved(start_time, end_time, wtg_alias, err_type))
    })
)(FaultDeal)

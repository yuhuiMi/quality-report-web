/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/12
 */
import React, {Component} from 'react';
import {message, Spin, Tabs} from "antd";
import {connect} from 'react-redux';
import moment from 'moment';
import {faultPositions} from "../../config/tabConfig";
import {createSolution, getExSolution, getQuestionSolution, submitSolution} from "../../redux/slices/faultDealSlice";
import "./index.css";

const {TabPane} = Tabs;

class FaultTabs extends Component {

  constructor(props) {
    let {record, getExSolution} = props;
    super(props);
    this.state = {
      solutionSelectValue: record.fc_id,
      newSolution: false,
      fault_node: record.fault_node,
      solutionDes: "",
      solutionId: "",
      author: ""
    };
    getExSolution(record.err_type, record.fc_id);
  }

  submitOrCreateSolution = async () => {
    let {solutionSelectValue, fault_node, solutionId, solutionDes, newSolution, author} = this.state;
    let {record} = this.props;
    let {question_id, err_type} = record;
    if (!newSolution && !solutionId) {
      message.error("请先选择一种解决方案");
      return;
    }
    if (newSolution) {
      if (!solutionDes) {
        message.error("请先填写解决方案");
        return;
      }
      if (!author) {
        message.error("请输入您的称呼");
        return;
      }
    }
    if (!newSolution) {
      await this.props.submitSolution(question_id, err_type, fault_node, solutionSelectValue, newSolution ? "" : solutionId);
      this.props.onSubmit();
    }
    if (newSolution) {
      await this.props.createSolution(err_type, solutionSelectValue, solutionDes, author);
      this.setState({
        newSolution: false,
        solutionDes: "",
        author: ""
      });
    }
    message.success("提交成功");
    this.props.getExSolution(record.err_type, record.fc_id);
  };

  componentWillReceiveProps(nextProps, nextContext) {
    let {record, getExSolution} = nextProps;
    if (record) {
      if (this.props.record && this.props.record.question_id && record.question_id) {
        if (this.props.record.question_id !== record.question_id) {
          this.setState({
            fault_node: record.fault_node
          })
        }
      }
      if (this.props.record && this.props.record.fc_id && record.fc_id) {
        if (this.props.record.fc_id !== record.fc_id) {
          this.setState({
            solutionSelectValue: record.fc_id
          }, () => getExSolution(record.err_type, record.fc_id))
        }
      }
      if (this.props.record && record.solution_id) {
        if (this.props.record.solution_id !== record.solution_id) {
          this.props.getQuestionSolution(record.solution_id)
        }
      }
    }
  }


  render() {
    let {questionDetailData, loading, exSolutionData, questionSolutionData, record, faultDescriptions} = this.props;
    let {solutionSelectValue, newSolution, fault_node, solutionDes} = this.state;
    return record && record.question_id ? <Tabs type="card" className="fault-tabs">
      <TabPane tab="故障详细日志" key="0">
          <pre>
          {questionDetailData.question_detail}
          </pre>
      </TabPane>
      <TabPane tab="故障处理中心" key="2">
        <div className="tab-last-container">
          <div className="tab-last-row">
                <span className="tab-last-row-item">
                <span className="tab-last-tip">故障类型:</span>
                <span className="">{record.err_type_cn}</span>
              </span>
            <span className="tab-last-row-item">
                <span className="tab-last-tip">故障节点:</span>
                <select className="tab-last-select" onChange={event => this.setState({
                  fault_node: event.target.value
                })} value={fault_node}>
                  {faultPositions.map(position => <option key={position.id}
                                                          value={position.id}>{position.name}</option>)}
                </select>
              </span>
            <span className="tab-last-row-item">
                <span className="tab-last-tip">故障描述:</span>
                <select
                  value={solutionSelectValue}
                  onChange={event => {
                    let fc_id = event.target.value;
                    this.setState({
                      solutionSelectValue: fc_id
                    });
                    this.props.getExSolution(record.err_type, fc_id);
                  }}
                  className="tab-last-select">
                    {faultDescriptions.map(item => <option
                      key={item.fc_id}
                      value={item.fc_id}>{item.fc_desc}</option>)}
                  </select>
              </span>
          </div>
          <div className="last-tab-panel">
            <div>
              <form onChange={event => {
                let value = Number(event.nativeEvent.target.value);
                this.setState({
                  newSolution: value,
                  solutionId: ""
                })
              }}>
                <label>
                  <input id="last-tab-radio" name="solution" type="radio" checked={!newSolution}
                         value="0"/>
                  选择已有解决方案
                </label>
                <br/>
                <label>
                  <input className="last-tab-radio" id="solution_new" name="solution" type="radio"
                         checked={newSolution} value="1"/>
                  创建新的解决方案
                </label>
              </form>
            </div>
            {
              !newSolution ? <div className="last-tab-panel-right">
                {loading ? <Spin className="last-tab-spin"/> : <div>
                  {
                    exSolutionData.rows &&
                    <form onChange={event => this.setState({solutionId: event.nativeEvent.target.value})}>
                      {
                        exSolutionData.rows.map((item, index) => {
                          return <div key={item.solution_id}>
                              <span style={{
                                display: 'flex'
                              }}>
                                <input name="tab-solution" className="last-tab-solution-radio" id={item.solution_id}
                                       value={item.solution_id}
                                       type="radio"/>
                              <label htmlFor={item.solution_id} className="last-tab-solution-label">
                                <div className="solution-sub">解决方案{index + 1}:  <span
                                  className="solution-author">贡献者: {item.creator_name}&nbsp;&nbsp;引用数: {item.hit_num}&nbsp;&nbsp;{moment(item.create_time).format("YYYY-MM-DD")}</span></div>
                                {item.solution_desc}
                              </label>
                              </span>
                          </div>
                        })
                      }
                    </form>
                  }
                </div>}
              </div> : <div className="last-tab-panel-right">
                  <textarea maxLength={250}
                            className={"last-tab-panel-textarea"}
                            placeholder="请输入新的解决方案(最多250个字符)"
                            onChange={event => this.setState({
                              solutionDes: event.target.value
                            })} autoFocus/>
                <div className="text-statistic">{solutionDes.length}/250</div>
                <div className={"last-tab-panel-author-div"}>
                  <label className="last-tab-panel-label">
                    贡献者名称:<input className="last-tab-panel-input"
                                 onChange={event => this.setState({author: event.target.value})}
                                 type={"text"}/>
                  </label>
                </div>
              </div>
            }
          </div>
          <span className="tab-last-submit" onClick={this.submitOrCreateSolution}>提交</span>
        </div>
      </TabPane>
      <TabPane tab="故障处理结果" key="1">
          <pre>
          {record.solution_id ? questionSolutionData.solution_desc : "问题暂未解决"}
          </pre>
      </TabPane>
    </Tabs> : null;
  }
}

export default connect(
  state => ({
    questionDetailData: state.faultDeal.questionDetail.data,
    questionSolutionData: state.faultDeal.questionSolution.data,
    exSolutionData: state.faultDeal.questionExSolution.data,
    faultDescriptions: state.faultDeal.faultCode.data,
    loading: state.faultDeal.questionExSolution.loading
  }),
  dispatch => ({
    getExSolution: (err_type, fc_id, page_num = "", page_size = "") => dispatch(getExSolution(err_type, fc_id, page_num, page_size)),
    submitSolution: (question_id, solution_id, err_type, fault_node, fc_id) => dispatch(submitSolution(question_id, solution_id, err_type, fault_node, fc_id)),
    getQuestionSolution: (solution_id) => dispatch(getQuestionSolution(solution_id)),
    createSolution: (err_type, fc_id, solution_desc, author) => dispatch(createSolution(err_type, fc_id, solution_desc, author))
  })
)(FaultTabs);

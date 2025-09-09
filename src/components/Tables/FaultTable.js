/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/12
 */
import React, { Component } from "react";
import { message, Table, Input, Button, Icon } from "antd";
import { tablePageSize } from "../../config/tableConfig";
import FaultTabs from "../FaultTabs";
import { connect } from 'react-redux';
import { downloadLog, getFaultCode, getQuestionDetail, getQuestionSolution, resetSolution } from "../../redux/slices/faultDealSlice";
import { Loading } from "../Loading";
import { COMPRESS } from "../../common/constants";
import { FaultUtils } from "../../common/faultUtils";
import Highlighter from 'react-highlight-words';

let recordLoadings = [];
let timers = {};
let intervalMap = {};

class FaultTable extends Component {

  constructor(props) {
    super(props);
    this.state = {
      selectedRecord: {},
      solutionResetIndex: -1,
      recordLoadings: [],
      searchText: '',
    };
    FaultUtils.clearRecordLoadingCode();
  }

  componentDidMount() {
    this.props.getFaultCode();
  }

  getData = (record) => {
    record && record.question_id && this.props.getQuestionDetail(record.question_id);
    record && record.solution_id && this.props.getQuestionSolution(record.solution_id);
  };

  renderColumns = () => {
    let { solutionResetIndex } = this.state;
    return [{
      title: '数据质量ID',
      dataIndex: 'err_question_id',
      key: 'err_question_id',
      width: 100,
      render: (text, record) => `${record.err_task_id}-${record.question_id}`,
      sorter: true,
      sortDirections: ['descend', 'ascend'],
      ...this.getColumnSearchProps('err_question_id', '数据质量ID')
    }, {
      title: '风场',
      dataIndex: 'fac_name',
      key: 'fac_name',
      width: 100
    }, {
      title: '设备名称',
      dataIndex: 'wtg_name',
      key: 'wtg_name',
      width: 100,
      render: (text, record) => {
        return record.wtg_name || record.fac_name
      },
      ...this.getColumnSearchProps('wtg_name', '设备名称')
    }, {
      title: '起始时间',
      dataIndex: 'start_time',
      key: 'start_time',
      width: 100
    }, {
      title: '结束时间',
      dataIndex: 'end_time',
      key: 'end_time',
      width: 100
    }, {
      title: '故障类型',
      dataIndex: 'err_type_cn',
      key: 'err_type_cn',
      width: 100,
    }, {
      title: '故障原因描述',
      dataIndex: 'fc_desc',
      key: 'fc_desc',
      width: 150,
      className: 'fault-exception-desc-column',
    }, {
      title: '故障预判节点',
      dataIndex: 'fault_node_cn',
      key: 'fault_node_cn',
      width: 100,
    }, {
      title: '故障日志下载',
      dataIndex: 'question_id',
      key: 'question_id',
      width: 100,
      render: (text, record) => {
        return <span slot="btn"
          onClick={event => this.isRecordLoading(record.question_id) ? null : this.downloadLog(record.question_id)}
          className={this.isRecordLoading(record.question_id) ? "btn-in-row-disable" : "btn-in-row"}>{this.isRecordLoading(record.question_id) ? "压缩中..." : "下载"}</span>
      }
    }, {
      title: '是否解决',
      dataIndex: 'solution_id',
      key: 'solution_id',
      width: 100,
      ...this.getColumnSearchProps('solution_id', '"是"或者"否"'),
      render: (text, record) => {
        return text ?
          <span slot="btn" className="btn-in-row"
            onMouseEnter={event => this.setState({ solutionResetIndex: record.row_no })}
            onMouseLeave={event => this.setState({ solutionResetIndex: -1 })}
            onClick={event => this.resetSolution(record.question_id)}
          >{Number(solutionResetIndex) === Number(record.row_no) ? "设为否" : "是"}</span> : "否"
      }
    }];
  };

  resetSolution = async (question_id) => {
    if (!window.confirm("是否要将解决方案设为否？")) return;
    await this.props.resetSolution(question_id);
    await this.props.onSubmit();
    let { selectedRecord } = this.state;
    this.setState({ selectedRecord })
  };

  async downloadLog(question_id) {
    recordLoadings.push(question_id);
    this.setRecordLoadings();
    await this.props.downloadLog(question_id);
    let { location } = window;
    let { logDownload } = this.props;
    if (logDownload.success) {
      this.stopInterval(question_id);
      window.open('http://' + location.host + '/DataQualityReport/download/gz/' + logDownload.data.archive_name);
    } else {
      if (logDownload.code !== COMPRESS.NEW && logDownload.code !== COMPRESS.PENDING) {
        this.stopInterval(question_id);
        message.error(logDownload.message);
        return;
      }
      FaultUtils.saveRecordLoadingCode(question_id, logDownload.code);
      if (FaultUtils.hasRecordException(question_id)) {
        this.stopInterval(question_id);
        message.error("服务器空间不足，压缩任务失败!");
        return;
      }
      if (typeof intervalMap['interval_' + question_id] === "undefined") {
        intervalMap['interval_' + question_id] = 0;
      } else {
        intervalMap['interval_' + question_id]++;
      }
      //延迟轮询，轮询的时间间隔是2的指数次幂
      timers['timer_' + question_id] = setTimeout(() => this.downloadLog(question_id), Math.pow(2, intervalMap['interval_' + question_id]) * 1000);
    }
  }

  getColumnSearchProps = (dataIndex, title) => ({
    filterDropdown: ({ setSelectedKeys, selectedKeys, confirm, clearFilters }) => (
      <div style={{ padding: 8 }}>
        <Input
          ref={node => {
            this.searchInput = node;
          }}
          placeholder={`请输入${title}`}
          value={selectedKeys[0]}
          onChange={e => setSelectedKeys(e.target.value ? [e.target.value] : [])}
          onPressEnter={() => this.handleSearch(selectedKeys, confirm)}
          style={{ width: 188, marginBottom: 8, display: 'block' }}
        />
        <Button
          type="primary"
          onClick={() => this.handleSearch(selectedKeys, confirm)}
          icon="search"
          size="small"
          style={{ width: 90, marginRight: 8 }}
        >
          搜索
        </Button>
        <Button onClick={() => this.handleReset(clearFilters)} size="small" style={{ width: 90 }}>
          重置
        </Button>
      </div>
    ),
    filterIcon: filtered => (
      <Icon type="search" style={{ color: filtered ? '#1890ff' : undefined }} />
    ),
    onFilterDropdownVisibleChange: visible => {
      if (visible) {
        setTimeout(() => this.searchInput.select());
      }
    },
    render: (text, record) => {
      let { searchText } = this.state;
      return <Highlighter
        highlightStyle={{ backgroundColor: '#ffc069', padding: 0 }}
        searchWords={[searchText]}
        autoEscape
        textToHighlight={this.handleText(record, dataIndex)}
      />
    },
  });

  //对某些列做特殊处理
  handleText = (record, dataIndex) => {
    let text = record[dataIndex];
    switch (dataIndex) {
      case "wtg_name":
        if (!record[dataIndex]) {
          text = record["fac_name"];
        }
        break;
      case "solution_id":
        text = record[dataIndex] ? "是" : "否";
        break;
      default:
        return text;
    }
    return text;
  };

  handleSearch = (selectedKeys, confirm) => {
    confirm();
    this.setState({ searchText: selectedKeys[0], selectedRecord: {} });
  };

  handleReset = clearFilters => {
    clearFilters();
    this.setState({ searchText: '', selectedRecord: {} });
  };


  stopInterval(question_id) {
    delete intervalMap['interval_' + question_id];
    clearTimeout(timers['timer_' + question_id]);
    recordLoadings.splice(recordLoadings.indexOf(question_id));
    this.setRecordLoadings();
  }

  setRecordLoadings() {
    this.setState({
      recordLoadings: recordLoadings
    });
  }


  isRecordLoading(question_id) {
    return this.state.recordLoadings.indexOf(question_id) !== -1
  }

  componentWillUnmount() {
    intervalMap = {};
    FaultUtils.clearRecordLoadingCode();
    for (let timer_key of Object.keys(timers)) {
      clearTimeout(timers[timer_key]);
    }
  }

  render() {
    let { tableData = {} } = this.props;
    let { selectedRecord } = this.state;
    return (
      <div>
        <Table rowKey={(record) => record.row_no}
          className="table"
          scroll={{
            y: 400,
            x: '80%',
          }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            defaultPageSize: Number(tablePageSize[0]),
            total: tableData.total,
            position: "top",
            style: {
              color: "#30bdc1"
            },
            pageSizeOptions: tablePageSize,
            current: tableData.current_page,
            showTotal: (total, range) => `${range[0]}-${range[1]} 共 ${total} 项`
          }}
          onRow={(record, index) => {
            return {
              onClick: event => {
                //若点击“下载”或者“是否解决”单元格，则不进行事件传递
                if (event.target.slot === "btn") {
                  return;
                }
                if (selectedRecord.row_no !== record.row_no) {
                  this.setState({
                    selectedRecord: record
                  }, () => this.getData(record))
                }
              },
              onMouseEnter: event => {
                return "设为否"
              }
            }
          }}
          rowClassName={(record, index) => selectedRecord.row_no === record.row_no ? "fault-select-row" : ""}
          bordered
          onChange={(pagination, filters, sorter, extra) => {
            let order_col = "err_task_id asc,question_id asc";
            if (sorter.order === "descend") {
              order_col = "err_task_id desc,question_id desc"
            }
            let { err_question_id = [""], wtg_name = [""], solution_id = [""] } = filters;
            let { current, pageSize } = pagination;
            this.props.onTableChanged && this.props.onTableChanged(current, pageSize, order_col, err_question_id[0], wtg_name[0], solution_id[0]);
          }}
          dataSource={tableData && tableData.rows}
          columns={this.renderColumns()}
          loading={false} />
        {selectedRecord.row_no && <FaultTabs onSubmit={() => {
          this.props.onSubmit();
        }} record={tableData.rows.find(item => item.question_id === selectedRecord.question_id)} />}
        <Loading show={this.props.loading} />
      </div>
    )
  }
}

export default connect(
  state => ({
    loading: state.faultDeal.questionDetail.loading || state.faultDeal.questionSolution.loading,
    logDownload: state.faultDeal.logDownload,
  }),
  dispatch => ({
    getQuestionDetail: (question_id) => dispatch(getQuestionDetail(question_id)),
    getQuestionSolution: (solution_id) => dispatch(getQuestionSolution(solution_id)),
    getFaultCode: () => dispatch(getFaultCode()),
    downloadLog: (question_id) => dispatch(downloadLog(question_id)),
    resetSolution: (question_id) => dispatch(resetSolution(question_id))
  })
)(FaultTable)

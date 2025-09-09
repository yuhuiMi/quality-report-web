/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/14
 */

import React, {Component} from 'react';
import {Table, Popconfirm, Form, Icon, message, Input} from 'antd';
import {connect} from 'react-redux';
import "./index.css";
import {configNode, deleteNode, getNodes} from "../../redux/slices/ipConfigSlice";
import {IP_REGEXP, NODE_REGEXP} from "../../common/commonUtils";

const EditableContext = React.createContext();

const EditableRow = ({form, index, ...props}) => (
  <EditableContext.Provider value={form}>
    <tr {...props} />
  </EditableContext.Provider>
);

const EditableFormRow = Form.create()(EditableRow);

class EditableCell extends React.Component {
  state = {
    editing: false,
  };

  toggleEdit = () => {
    const editing = !this.state.editing;
    this.setState({editing}, () => {
      if (editing) {
        this.input.focus();
      }
    });
  };

  save = e => {
    const {record, handleSave} = this.props;
    this.form.validateFields((error, values) => {
      if (error && error[e.currentTarget.id]) {
        return;
      }
      this.toggleEdit();
      handleSave({...record, ...values});
    });
  };

  renderCell = form => {
    this.form = form;
    const {dataIndex, record, title} = this.props;
    const {editing} = this.state;
    return editing ? (
      <Form.Item style={{margin: 0}}>
        {form.getFieldDecorator(dataIndex, {
          rules: [
            {
              required: true,
              message: `${title}不能为空`,
            },
            {
              pattern: dataIndex === "node_name" ? NODE_REGEXP : IP_REGEXP,
              message: `${title}格式不合法`,
            },
            {
              max: 64,
              message: `${title}字符过长`
            },
          ],
          initialValue: record[dataIndex],
        })(<Input onPressEnter={this.save} className="editable-input" ref={node => (this.input = node)}
                  onBlur={this.save}/>)}
      </Form.Item>
    ) : (
      <div
        className="editable-cell-value-wrap"
        style={{paddingRight: 24}}
        onDoubleClick={this.toggleEdit}
      >
        {record[dataIndex] ? record[dataIndex] : `双击此处配置${title}`}
      </div>
    );
  };

  render() {
    const {
      editable,
      dataIndex,
      title,
      record,
      index,
      handleSave,
      children,
      ...restProps
    } = this.props;
    return (
      <td {...restProps}>
        {editable ? (
          <EditableContext.Consumer>{this.renderCell}</EditableContext.Consumer>
        ) : (
          children
        )}
      </td>
    );
  }
}

class IpTable extends Component {
  constructor(props) {
    super(props);
    this.columns = [
      {
        title: '节点名称',
        dataIndex: 'node_name',
        key: 'node_name',
        editable: true,
      },
      {
        title: '节点IP',
        dataIndex: 'fac_uscada_ip',
        key: 'fac_uscada_ip',
        editable: true,
      },
      {
        title: '场站名称',
        dataIndex: 'fac_name',
        key: 'fac_name',
        render: (text, record) => <span title={record.s_fac_name}>{text}</span>
      },
      {
        title: '操作',
        dataIndex: 'fac_type',
        key: 'fac_type',
        render: (text, record) =>
          this.state.dataSource.length >= 1 && Number(text) === -1 ? (
            <Popconfirm title="确定删除?"
                        okType={"danger"}
                        icon={<Icon type="question-circle-o" style={{color: 'red'}}/>}
                        onConfirm={() => this.handleDelete(record.fac_alias)}>
              <span className="btn-in-row">删除</span>
            </Popconfirm>
          ) : <span className="btn-in-row-disable">无法删除</span>,
      },
    ];
    this.state = {
      dataSource: props.dataSource
    };
  }

  componentWillReceiveProps(nextProps, nextContext) {
    if (nextProps.dataSource.length !== this.props.dataSource.length) {
      this.setState({
        dataSource: nextProps.dataSource
      })
    }
  }

  handleDelete = async alias => {
    await this.props.deleteNode(alias);
    if (this.props.deleteSuccess) {
      message.success("删除成功");
      const dataSource = [...this.state.dataSource];
      this.setState({dataSource: dataSource.filter(item => item.fac_alias !== alias)});
    }
  };

  handleSave = async row => {
    const newData = [...this.state.dataSource];
    const index = newData.findIndex(item => row.fac_alias === item.fac_alias);
    const item = newData[index];
    newData.splice(index, 1, {
      ...item,
      ...row,
    });
    await this.props.configNode(row.fac_alias, row.fac_uscada_ip, row.node_name, row.fac_type);
    if (this.props.configSuccess) {
      message.success("修改成功");
      this.setState({dataSource: newData});
      this.props.getNodes();
    }
  };

  render() {
    const {dataSource} = this.state;
    const components = {
      body: {
        row: EditableFormRow,
        cell: EditableCell,
      },
    };
    const columns = this.columns.map(col => {
      if (!col.editable) {
        return col;
      }
      return {
        ...col,
        onCell: record => ({
          record,
          editable: col.editable,
          dataIndex: col.dataIndex,
          title: col.title,
          handleSave: this.handleSave,
        }),
      };
    });
    return (
      <Table
        className="table"
        style={{
          overflowX: "auto"
        }}
        scroll={{
          x: '80%',
        }}
        rowKey={"fac_alias"}
        components={components}
        rowClassName='editable-row'
        bordered
        dataSource={dataSource}
        columns={columns}
      />
    );
  }
}

export default connect(state => ({
  configSuccess: state.ipConfig.nodeConfig.success,
  deleteSuccess: state.ipConfig.nodeDelete.success
}), dispatch => ({
  getNodes: () => dispatch(getNodes()),
  configNode: (alias, ip, name, fac_type) => dispatch(configNode(alias, ip, name, fac_type)),
  deleteNode: (alias) => dispatch(deleteNode(alias))
}))(IpTable);

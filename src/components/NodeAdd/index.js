/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/15
 */
import React, {Component} from "react";
import {Modal, Input, Form, message} from "antd";
import {connect} from 'react-redux';
import {addNode} from "../../redux/slices/ipConfigSlice";
import "./index.css"
import {IP_REGEXP, NODE_REGEXP} from "../../common/commonUtils";


class NodeAdd extends Component {

  constructor(props) {
    super(props);
    this.state = {
      nodeName: "",
      nodeIP: "",
    };
  }

  hasErrors(fieldsError) {
    let {nodeName, nodeIP} = this.state;
    if (!nodeName || !nodeIP) {
      return true;
    }
    return Object.keys(fieldsError).some(field => fieldsError[field]);
  }

  addNode = async (event) => {
    let {nodeName, nodeIP} = this.state;
    await this.props.addNode(nodeName, nodeIP);
    if (this.props.success) {
      message.success("添加成功");
      this.props.onSuccess();
    }
  };

  render() {
    let {loading, show, success} = this.props;
    let {getFieldDecorator, getFieldsError} = this.props.form;
    return (
      <Modal
        className="node-modal-container"
        title={"添加节点"} visible={show}
        destroyOnClose={success}
        maskClosable={false}
        okButtonProps={{
          disabled: this.hasErrors(getFieldsError()),
          loading
        }}
        onOk={this.addNode}
        {...this.props}>
        <div>
          <Form>
            <Form.Item>
              {getFieldDecorator('节点名称', {
                rules: [
                  {required: true, message: '节点名称不能为空!'},
                  {pattern: NODE_REGEXP, message: "节点名称格式不合法"}
                ],
              })(<Input className="node-input" addonBefore={"节点名称"}
                        onChange={event => this.setState({nodeName: event.target.value})}
                        placeholder={"请输入节点名称"}/>)}
            </Form.Item>
            <Form.Item>
              {
                getFieldDecorator('节点IP', {
                  rules: [
                    {required: true, message: '节点IP不能为空!'},
                    {pattern: IP_REGEXP, message: "节点IP格式不合法"}
                  ],
                })(<Input className="node-input" addonBefore={"节点IP"}
                          onChange={event => this.setState({nodeIP: event.target.value})}
                          placeholder={"请输入节点IP"}/>)
              }
            </Form.Item>
          </Form>
        </div>
      </Modal>
    )
  }
}

const WrappedNodeAddForm = Form.create({name: 'node_add'})(NodeAdd);

export default connect(
  state => ({
    loading: state.ipConfig.nodeAdd.loading,
    success: state.ipConfig.nodeAdd.success
  }),
  dispatch => ({
    addNode: (name, ip) => (dispatch(addNode(name, ip)))
  })
)(WrappedNodeAddForm)

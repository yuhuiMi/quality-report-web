/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/8
 */
import 'rc-tree-select/assets/index.css';
import React from 'react';
import TreeSelect from 'rc-tree-select';
import './index.css';


export class SearchSelect extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      selected: props.placeholder,
      searchValue: "",
    };
  }

  componentWillReceiveProps(nextProps, nextContext) {
    let {props} = this;
    if (!props.placeholder && nextProps.placeholder !== props.placeholder) {
      this.setState({
        selected: nextProps.placeholder
      })
    }
  }

  isLeaf(value) {
    if (!value) {
      return false;
    }
    let queues = [...this.props.dataSource];
    while (queues.length) {
      const item = queues.shift();
      if (item.value === value) {
        return !item.children;
      }
      if (item.children) {
        queues = queues.concat(item.children);
      }
    }
    return false;
  }


  onChangeChildren = (...args) => {
    const {selected: preValue} = this.state;
    const value = args[0];
    const pre = value ? preValue : undefined;
    if (this.isLeaf(value)) {
      let node = (args[2] && args[2].triggerNode) || {};
      let {props = {}} = node;
      let {type} = props;
      this.props.onSelected(value, args[1][0], type);
    }
    this.setState({selected: this.isLeaf(value) ? value : pre});
  };

  filterTreeNode = (input, child) => {
    return String(child.props.title.toUpperCase()).indexOf(input.toUpperCase()) !== -1;
  };

  render() {
    const {selected, searchValue} = this.state;
    return (
      <TreeSelect
        className="select-tree-select"
        transitionName="rc-tree-select-dropdown-slide-up"
        choiceTransitionName="rc-tree-select-selection__choice-zoom"
        showSearch
        treeNodeFilterProp={"title"}
        treeLine
        searchValue={searchValue}
        onSearch={(searchValue) => this.setState({searchValue})}
        value={selected}
        treeData={this.props.dataSource}
        filterTreeNode={this.filterTreeNode}
        onChange={this.onChangeChildren}
        {...this.props}
      />
    );
  }
}

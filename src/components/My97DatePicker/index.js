/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/9
 */
import React, {Component} from 'react';
import './index.css';
import moment from 'moment';

/**
 *  本组件较为特殊，需进行dom操作，并且input的值也需要通过dom获取，因此当获取值时，
 *  通过document.getElementById获取开始和结束日期。
 *  并且日志工具LogUtil操作步骤也需要通过dom进行操作
 *  @see src/pages/DateQualityReport.js中的query方法
 *  @deprecated use src\components\My97DatePickerConfigurable instead
 */
class My97DatePicker extends Component {
  componentDidMount() {
    let {defaultTime} = this.props;
    let yesterday = (defaultTime ? moment(defaultTime) : moment().add('-1', 'day')).format('YYYY-MM-DD');
    let today = moment().format("YYYY-MM-DD");
    document.getElementById('datepicker').innerHTML =
      "<input class='my97-datepicker-input' value='" + (yesterday) + "' id=\"d4311\" class=\"Wdate\" type=\"text\" onclick=\"WdatePicker({maxDate:'#F{$dp.$D(\\'d4312\\')||\\'%y-%M-%d\\'}',onpicked: function(){d4312.click();logs.push({time:new Date().toLocaleString(),action:'切换日期范围',target:[this.value,document.getElementById('d4312').value]});sessionStorage.setItem('logs',JSON.stringify(logs))}})\"/>\n" +
      "<span class='my97-datepicker-text'> - </span>" +
      "<input class='my97-datepicker-input' value='" + (defaultTime || today) + "' id=\"d4312\" class=\"Wdate\" type=\"text\" onclick=\"WdatePicker({minDate:'#F{$dp.$D(\\'d4311\\')}',maxDate:'%y-%M-%d',onpicked:function(){logs.push({time:new Date().toLocaleString(),action:'切换日期范围',target:[document.getElementById('d4311').value,this.value]});sessionStorage.setItem('logs',JSON.stringify(logs))}})\"/>" +
      "<script type='text/javascript'>function addLogs(dateRange){logs.push(logs,dateRange);sessionStorage.setItem('logs',JSON.stringify(logs))}</script>"
  }

  render() {
    return (
      <div className="my97-datepicker" id="datepicker"/>
    );
  }
}

export default My97DatePicker;

/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/11
 */
import React, {Component} from 'react';
import moment from 'moment';
import './index.css';


class My97DatePicker extends Component {
  componentDidMount() {
    let today = moment().format("YYYY-MM-DD");
    document.getElementById('single-picker').innerHTML =
      "<input class='my97-datepicker-input' value='" + (today) + "' id=\"d4314\" class=\"Wdate\" type=\"text\" " +
      "onclick=\"WdatePicker({maxDate:'%y-%M-%d'})\"/>";
  }

  render() {
    return (
      <div className="single-datepicker" id="single-picker"/>
    );
  }
}

export default My97DatePicker;

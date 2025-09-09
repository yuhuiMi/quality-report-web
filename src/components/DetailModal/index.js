/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/8/15
 */
import React from 'react';
import {Modal} from "antd";
import HighCharts from 'highcharts';
import HighChartsReact from 'highcharts-react-official';
import Xrange from "highcharts/modules/xrange";
import moment from 'moment';
import DragM from "dragm";
import './index.css';
import {findDataByHour, friendlySeconds} from "../../common/dateUtils";

Xrange(HighCharts);

const columns = [
  {title: '名称', key: 'name'},
  {
    title: '系统异常',
    key: 'system_err'
  },
  {
    title: '设备异常',
    key: 'device_err'
  },
  {
    title: '电量表读数跳变',
    key: 'kwh2_err',
  },
  {
    title: '电量总电度异常',
    key: 'appproduction_err',
  },
  {
    title: '风机状态异常',
    key: 'state_err'
  }
];

export function DetailModal(props) {

  let {wtg, data} = props;
  let chartWrap = new Array(4);
  let zIndex = 999;

  function genChartWrap(column, data = [], index) {
    return <div ref={o => chartWrap[index] = o} className="wtg-content" key={column.key}>
      <div className="wtg-name">{index === 0 ? "" : index + column.title}</div>
      <div className="wtg-chart">
        <HighChartsReact highcharts={HighCharts}
                         callback={afterChart}
                         options={genOptions(column, data, index)}/>
      </div>
      <div className="wtg-exception">{index === 0 ? '异常点' : data.length}</div>
      <div className="wtg-rate">{index === 0 ? '异常比例' : wtg[column.key + "_percent"]}</div>
    </div>
  }

  function afterChart(chart) {
    chart.container.style.zIndex = --zIndex;
    chart.container.parentNode.style = "overflow:visible"
  }

  function genOptions(column, data, index) {
    if (wtg.time) {
      let min = moment.utc(wtg.time).valueOf();
      let max = moment.utc(wtg.time).add(1, 'd').valueOf();
      return {
        chart: {
          type: 'xrange',
          backgroundColor: 'transparent',
          height: 46,
          style: {
            overflow: 'visible'
          }
        },
        legend: {
          enabled: false
        },
        credits: {
          enabled: false
        },
        title: {
          style: {
            display: 'none'
          }
        },
        xAxis: {
          type: 'datetime',
          dateTimeLabelFormats: {
            hour: '%k'
          },
          offset: -8,
          min,
          max,
          tickPosition: 'inside',
          lineColor: index === 0 ? 'transparent' : '#ffffff',
          tickColor: index === 0 ? 'transparent' : '#ffffff',
          tickInterval: 3600 * 1000,
          minorGridLineWidth: 0,
          minorTickPosition: 'inside',
          minorTickLength: 4,
          minorTickInterval: 3600 * 1000 / 2,
          minorTickColor: index === 0 ? 'transparent' : '#ffffff',
          minorTickWidth: 1,
          labels: {
            y: 0,
            style: {
              color: '#ffffff',
              display: index === 0 ? 'block' : 'none'
            },
            rotation: 0,
            step: 1,
            formatter: function () {
              if (this.value <= this.chart.xAxis[0].min) {
                return 0;
              }
              if (this.value >= this.chart.xAxis[0].max) {
                return 24;
              }
              return this.axis.defaultLabelFormatter.call(this)
            }
          },
        },
        yAxis: {
          categories: [column.title],
          title: {
            text: ''
          },
          labels: {
            style: {
              display: 'none'
            }
          },
          gridLineColor: 'transparent'
        },
        tooltip: {
          followPointer: true,
          backgroundColor: "#0e515a",
          borderColor: "#849abe",
          style: {
            color: '#fff'
          },
          hideDelay: 0,
          padding: 4,
          formatter: function () {
            let str = this.yCategory;
            let filterTimes = this.series.data.filter(item => findDataByHour(moment.utc(this.x).hour(), item));
            for (let i = 0; i < filterTimes.length; i++) {
              let time = filterTimes[i];
              let st = moment.utc(time.x).format("HH:mm");
              let et = moment.utc(time.x2).format("HH:mm");
              //最小时间间隔为1分钟
              let duration = moment(time.x2).diff(moment(time.x), 's', true) || 60;
              str += `<br/>${i + 1}、${st}-${et}（持续时长:${friendlySeconds(duration)}）`
            }
            return str;
          },
        },
        series: [{
          pointWidth: 6,
          minPointLength: 5,
          marker: {
            enabled: true,
            width: 20,
            fillColor: 'red',
            symbol: 'square'
          },
          borderWidth: 0,
          borderRadius: 0,
          turboThreshold: 0,
          data: index === 0 ? [] : data.map(time => (
            {
              x: moment.utc(wtg.time + " " + time.s).valueOf(),
              x2: moment.utc(wtg.time + " " + time.e).valueOf(),
              y: 0,
              color: '#ff0000'
            }
          ))
        }]
      }
    }
  }


  return (
    <Modal id={'wtg-modal'} {...props}
           className="detail-modal-container"
           title={<ModalTitle title={props.title}/>}
           maskClosable={false}>
      <span className="subtitle">风机：{wtg.wtg_name} 时间： {wtg.time}</span>
      {columns.map((column, index) => genChartWrap(column, data[column.key], index))}
      <div className="footer"><span>数据质量</span><span>{wtg.normal_percent}</span></div>
    </Modal>
  );
}

class ModalTitle extends React.Component {
  updateTransform = transformStr => {
    this.modalDom.style.transform = transformStr;
  };

  componentDidMount() {
    this.modalDom = document.getElementsByClassName(
      "ant-modal-wrap" //modal的class是ant-modal-wrap
    )[0];
  }

  render() {
    const {title} = this.props;
    return (
      <DragM updateTransform={this.updateTransform}>
        <div>{title}</div>
      </DragM>
    );
  }
}

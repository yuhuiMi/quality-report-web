/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/11/11
 */
import React from 'react';
import Highcharts from "highcharts";
import HighchartsReact from 'highcharts-react-official';
import {convertUTCTime} from "../../common/commonUtils";
import moment from 'moment';
import "./index.css"

Highcharts.setOptions({
  lang: {
    resetZoom: "重置缩放"
  }
});

export function CompareCurve(props) {
	let {data, date, point, isYX} = props;
  let hasProduction = data && data.some(item => item && item.history && item.history.some(i => i && i.total_production));
  let series = data && data.map((item, index) => ({
    name: `${point}${hasProduction ? '-表读数' : ''}（${item && item.node_name}）`,
    type: isYX ? "line" : "spline",
    step: 'left',
    pointIntervalUnit: 'h',
    color: ['#44c047', '#ff0069', '#FF5711', '#29ffc5', '#3A1EFF'][data.length % 5 + index],
    marker: {
      enabled: false,
      hover: {
        width: 12,
        height: 12
      },
      symbol: "circle"
    },
    data: ((item && item.history && item.history.map(i => {
      return ({
        x: convertUTCTime(date, i.time),
        y: parseFloat(i.value)
      });//若是遥信点且只有0h有数据，说明遥信不变位，为一条直线，因此需要添加当前时间点的数据（今天），数值为0h的数据（不是今天）
    })) || []).concat(isYX && item.history ? [{
      x: convertUTCTime(date, moment(date).isSame(new Date(), 'd') ?
        new Date().getHours() + ":" + new Date().getMinutes() + ":" + new Date().getSeconds() : '24:00:00'),
      y: parseFloat(item.history.slice(-1)[0].value)
    }] : []),
  }));

  if (hasProduction) {
    series = series.concat(data.map((item, index) => (
      {
        name: `${point}-总电度（${item && item.node_name}）`,
        color: ['#dde039', '#bd0ea8', '#BD1106', '#bd8f95', '#0C7CBD'][data.length % 5 + index],
        type: "spline",
        marker: {
          enabled: false,
          hover: {
            width: 12,
            height: 12
          },
          symbol: "circle"
        },
        yAxis: 1,
        data: (item && item.history && item.history.map(i => ({
          x: convertUTCTime(date, i.time),
          y: parseFloat(i.total_production)
        }))) || [],
      }
    )));
  }

  const options = {
    lang:{
      resetZoom:"重置缩放"
    },
    chart: {
      backgroundColor: "transparent",
      className: "compare-curve-charts",
      spacing: [10, 30, 10, 10],
      zoomType: 'x'
    },
    plotOptions: {
      series: {
        turboThreshold: 0
      }
    },
    credits: {
      enabled: false
    },
    title: {
      style: {
        display: "none"
      }
    },
    legend: {
      itemStyle: {
        color: "#ffffff"
      },
      itemHoverStyle: {
        color: "#1b8ea0"
      },
      verticalAlign: 'top',
    },
    xAxis: {
      lineColor: "#888888",
      tickColor: "#888888",
      minTickInterval: 1000,
      labels: {
        style: {
          color: "#ffffff"
        }
      },
      type: 'datetime',
      floor: 0,
      pointInterval: 1000,
      showLastLabel: true,
      dateTimeLabelFormats: {
        millisecond: '%H:%M:%S.%L',
        second: '%H:%M:%S',
        minute: '%H:%M',
        hour: '%H:%M',
        day: '%H:%M',
      }
    },
    yAxis: [
      {
        title: {
          text: hasProduction ? '表读数' : '',
          style: {
            color: "#c9dc0f",
            fontSize:14,
          }
        },
        gridLineColor: "rgba(30,100,125,0.5)",
        labels: {
          style: {
            color: "#1b8ea0",
          }
        },
      },
      {
        title: {
          text: '总电量',
          style: {
            color: "#c9dc0f",
            fontSize:14,
          }
        },
        gridLineColor: "rgba(30,100,125,0.5)",
        labels: {
          formatter: function () {
            return this.value;
          },
          style: {
            color: "#1b8ea0",
          }
        },
        showEmpty: false,
        opposite: true,
      }
    ],
    tooltip: {
      crosshairs: true,
      color: "#ffffff",
      borderColor: "transparent",
      style: {
        color: "#ffffff"
      },
      valueDecimals:3,
      shared: true,
      backgroundColor: {
        linearGradient: [0, 0, 0, 50],
        stops: [
          [0, '#0a4d53'],
          [0.5, "#07292f"],
          [1, '#051d22']
        ]
      },
      dateTimeLabelFormats: {
        millisecond: '%H:%M:%S.%L',
        second: '%H:%M:%S',
        minute: '%H:%M',
        hour: '%H:%M',
        day: '%H:%M',
      }
    },
    series
  };

  return (
    <div>
      <HighchartsReact options={options} highcharts={Highcharts}/>
    </div>
  );
}

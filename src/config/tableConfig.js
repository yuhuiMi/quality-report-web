/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@envision-digital.com
 * @date 2019/9/4
 */
//报表类型
export let reportTypes = [
    '风机数据质量综合报表',
    '风机型号维度对比报表',
    '风机厂家维度对比报表',
    '风场维度报表'
]
//聚合类型
export let groupTypes = [
    {
        title: '聚合对象',
        items: [
            {
                name: '风场',
                key: 'fac_name'
            },
            {
                name: '风机',
                key: 'wtg_name'
            }
        ]
    },
    {
        title: '聚合时间',
        items: [
            {
                key: 'year',
                name: '年'
            },
            {
                key: 'month',
                name: '月'
            },
            {
                key: 'day',
                name: '日'
            }
        ]
    }
]
//表格每页个数
export let tablePageSize = ['30', '60', '90', '120']

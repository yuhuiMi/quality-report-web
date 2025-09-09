# 数据质量报表

## 开发说明
```cmd
// 安装依赖
yarn install

// 运行, 代理配置参考config-overrides.js文件
yarn start

// 构建
yarn build
```

## 技术栈
* [React](https://reactjs.org)
* [Redux](https://redux.js.org)
* [Ant-Design](https://ant.design)
* [React-spring](https://react-spring.io/)
* [Storybook](https://storybook.js.org/)

## 目录结构
<pre>
    design - 设计相关文件
    public -
        logo - logo相关静态资源，结合配置动态读取
        My97DatePicker - 一个第三方组件，可考虑逐步弃用
    src -
        actions - 原action目录，现已弃用，仅保留type声明兼容老代码
        asset - 静态资源
        common - 公共目录，包括网络、导出、日志工具、自定义hook声明、常量声明等
        components - 公共组件目录
        config - 配置型文件
        pages - 页面目录，所有的页面均在此目录下
        routes - 路由声明 
        redux - Redex 配置、Slice声明
        stories - storybook目录
        App.js - App初始化及配置逻辑，包括路由配置
</pre>
## 注意
1. 由于使用了Ant Design框架，该框架的样式不能灵活配置，若要修改组件样式，请重写其CSS。
2. [My97DatePicker](/src/components/My97DatePicker/index.js)组件较为特殊,需进行真实dom操作。


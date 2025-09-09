/**
 * @author xiaoshan.yang
 * @email xiaoshan.yang@taotu-partner.com
 * @date 2019/7/12
 */
import { Layout, Menu } from 'antd'
import { default as React, useEffect, useState } from 'react'
import moment from 'moment'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Outlet } from 'react-router-dom'
import { resetPage } from '../../redux/slices/commonSlice'
import { FaultUtils } from '../../common/faultUtils'
import { useCurrentPage, useQuery } from '../../common/hooks'
import { LogUtils } from '../../common/logUtils'
import { PAGES } from '../../config/pageConfig'
import { Loading } from '../Mask'
import styles from './index.module.css'

const { Header, Content, Sider } = Layout

function LeftNav({ isFull, toggleFullWindow }) {

    const currentPage = useCurrentPage()
    const [currentTime, setTime] = useState(moment())

    const exposePageIds = useSelector(state => {
        return state.common.config ? state.common.config.pageConfig.exposePageIds : []
    })
    const pages = exposePageIds.map(id => PAGES.find(item => item.id === id))

    const app = useSelector(state => state.common.config.app)

    const dispatch = useDispatch()

    useEffect(() => {
        document.title = currentPage.title
    }, [currentPage])

    useEffect(() => {
        const id = setInterval(() => setTime(moment()), 1000)
        return () => clearInterval(id)
    })

    return (
        <Sider trigger={null} className={styles.sider} collapsible collapsed={isFull} collapsedWidth={0} >
            <div className={isFull ? styles.sider__button_full : styles.sider__button} onClick={toggleFullWindow} />
            <div className={styles.sider__logo} style={{ backgroundImage: `url(${process.env.PUBLIC_URL}/logo/${app}/app_logo.png)` }} />
            <div className={styles.sider__title}>中广核新能源</div>
            <div className={styles.sider__clock}>
                {currentTime.format('YYYY-MM-DD HH:mm:ss')}<br />
                (UTC{currentTime.format('Z')})
            </div>
            <Menu theme={'dark'}
                mode={'vertical'}
                defaultSelectedKeys={[currentPage.id]}
                onSelect={({ item, key }) => {
                    //每当切换菜单时，进行数据、日志清空
                    dispatch(resetPage())
                    LogUtils.clearLog()
                    FaultUtils.clearSelectedFault()
                }}>
                {pages.map(page => <Menu.Item key={page.id}

                    className={styles.sider__menu__item}
                    title={page.title}
                    style={{ background: currentPage.id === page.id ? '#256670' : undefined }}>
                    <Link to={page.path}>
                        <img className={styles.menu__icon} alt={page.title} src={require('../../asset/images/' + page.icon)} />
                        <span>{page.title}</span>
                    </Link>
                </Menu.Item>)}
            </Menu>
            <div className={styles.sider__border} />
        </Sider>
    )
}

const AppLayout = () => {
    const onlyFullScreen = useQuery().scada.full
    const currentPage = useCurrentPage()
    const [isFull, setFull] = useState(currentPage && currentPage.fullWindow)
    const show = useSelector(state => Object.entries(state.common.loadingMap).length > 0)

    const toggleFullWindow = () => {
        setFull(!isFull)
        // 触发echart图表重新渲染
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'))
        }, 100)
    }

    return (
        <Layout className={styles.container}>
            {!onlyFullScreen && <LeftNav isFull={isFull} toggleFullWindow={toggleFullWindow} />}
            <Layout>
                {!onlyFullScreen && <Header className={isFull ? styles.header_hide : styles.header_show} />}
                <Content className={(isFull ? styles.content_full : styles.content) + " " + styles.box}>
                    <Loading show={show} />
                    <Outlet />
                </Content>
            </Layout>
        </Layout>
    )
}

export default AppLayout
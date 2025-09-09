import AnHui from '../asset/geo/AnHui.json'
import AoMen from '../asset/geo/AoMen.json'
import BeiJing from '../asset/geo/BeiJing.json'
import China from '../asset/geo/China.json'
import ChongQing from '../asset/geo/ChongQing.json'
import FuJian from '../asset/geo/FuJian.json'
import GanSu from '../asset/geo/GanSu.json'
import GuangDong from '../asset/geo/GuangDong.json'
import GuangXi from '../asset/geo/GuangXi.json'
import GuiZhou from '../asset/geo/GuiZhou.json'
import HaiNan from '../asset/geo/HaiNan.json'
import HeBei from '../asset/geo/HeBei.json'
import HeiLongJiang from '../asset/geo/HeiLongJiang.json'
import HeNan from '../asset/geo/HeNan.json'
import HuBei from '../asset/geo/HuBei.json'
import HuNan from '../asset/geo/HuNan.json'
import JiangSu from '../asset/geo/JiangSu.json'
import JiangXi from '../asset/geo/JiangXi.json'
import JiLin from '../asset/geo/JiLin.json'
import LiaoNing from '../asset/geo/LiaoNing.json'
import NeiMengGu from '../asset/geo/NeiMengGu.json'
import NingXia from '../asset/geo/NingXia.json'
import QingHai from '../asset/geo/QingHai.json'
import ShanDong from '../asset/geo/ShanDong.json'
import ShangHai from '../asset/geo/ShangHai.json'
import ShannXi from '../asset/geo/ShannXi.json'
import ShanXi from '../asset/geo/ShanXi.json'
import SiChuan from '../asset/geo/SiChuan.json'
import TaiWan from '../asset/geo/TaiWan.json'
import TianJin from '../asset/geo/TianJin.json'
import XiangGang from '../asset/geo/XiangGang.json'
import XinJiang from '../asset/geo/XinJiang.json'
import XiZang from '../asset/geo/XiZang.json'
import YunNan from '../asset/geo/YunNan.json'
import ZheJiang from '../asset/geo/ZheJiang.json'

export const GEO_KEY_CHINA = 'China'
const GEO_MAP = {
    'AnHui': AnHui,
    'AoMen': AoMen,
    'BeiJing': BeiJing,
    'China': China,
    'ChongQing': ChongQing,
    'FuJian': FuJian,
    'GanSu': GanSu,
    'GuangDong': GuangDong,
    'GuangXi': GuangXi,
    'GuiZhou': GuiZhou,
    'HaiNan': HaiNan,
    'HeBei': HeBei,
    'HeiLongJiang': HeiLongJiang,
    'HeNan': HeNan,
    'HuBei': HuBei,
    'HuNan': HuNan,
    'JiangSu': JiangSu,
    'JiangXi': JiangXi,
    'JiLin': JiLin,
    'LiaoNing': LiaoNing,
    'NeiMengGu': NeiMengGu,
    'NingXia': NingXia,
    'QingHai': QingHai,
    'ShanDong': ShanDong,
    'ShangHai': ShangHai,
    'ShannXi': ShannXi,
    'ShanXi': ShanXi,
    'SiChuan': SiChuan,
    'TaiWan': TaiWan,
    'TianJin': TianJin,
    'XiangGang': XiangGang,
    'XinJiang': XinJiang,
    'XiZang': XiZang,
    'YunNan': YunNan,
    'ZheJiang': ZheJiang
}

export const getGeoJson = (names) => {
    if (!(names instanceof Array) || names.length === 0) {
        return GEO_MAP[GEO_KEY_CHINA]
    }

    const result = names.reduce((pre, current) => {
        const geo = GEO_MAP[current]
        const result = { ...pre }
        geo && (result.features = result.features.concat(geo.features))
        return result
    }, {
        type: 'FeatureCollection',
        features: []
    })

    return result.features.length > 0 ? result : China
}
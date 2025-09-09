const MSG_TYPE = {
    AUTH: 'auth',
    AUTH_ERROR: 'authError'
}

/**
 * 仅导出具体的业务sender，限制所有postMessage逻辑必须在本文件中声明
 */
const msgSender = (window) => {
    return {
        send: (type, payload, origin) => {
            window.postMessage({ type: type, payload: payload }, origin)
        }
    }
}

export const authReqMsgSender = (window) => {
    return {
        send: (origin) => {
            msgSender(window).send(MSG_TYPE.AUTH, null, origin)
        }
    }
}

export const authErrorSender = (window) => {
    return {
        send: (origin) => {
            msgSender(window).send(MSG_TYPE.AUTH_ERROR, null, origin)
        }
    }
}

const msgListener = (cb, window) => {
    window.addEventListener('message', cb)
    return () => window.removeEventListener('message', cb)
}

export class AuthResPayload {
    constructor(key, value, node) {
        this.key = key
        this.value = value
        this.node = node
    }
}

/**
 * 
 * @param {function} (payload: {@link AuthResPayload}) => void
 * @param {string} fromOrigin 信息来源校验origin
 * @param {Window} window 接收信息的window
 * @returns listener 销毁函数
 */
export const authResListener = (cb, fromOrigin, window) => {
    return msgListener((event) => {
        const origin = event.origin
        const data = event.data

        if (fromOrigin.startsWith(origin) && data && data.type === MSG_TYPE.AUTH) {
            const payload = data.payload
            cb(new AuthResPayload(payload.key, payload.value, payload.node))
        }
    }, window)
}


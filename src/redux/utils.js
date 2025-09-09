export class ApiThunkFactory {
    constructor(type, cb, originThunkFac) {
        this.type = type
        this.cb = cb
        this.originThunkFac = originThunkFac
    }

    withLoading(loadingFac) {
        this.loadingFac = loadingFac
        return this
    }

    withAuth(logoutFac) {
        this.logoutFac = logoutFac
        return this
    }

    finalCb(cb) {
        this.final = cb
        return this
    }

    build() {
        const _cb = this.cb
        const _final = this.final

        const _type = this.type
        const _loading = this.loadingFac
        const _logout = this.logoutFac

        return this.originThunkFac(_type, (args, thunkApi) => {
            const loadingKey = _type + thunkApi.requestId
            if (_loading) {
                thunkApi.dispatch(_loading(loadingKey))
            }
            return _cb(args, thunkApi).catch(e => {
                if (_logout) {
                    if (e.response && e.response.status === 401) {
                        thunkApi.dispatch(_logout())
                        return Promise.reject('Unauthorized')
                    }
                }
                console.error('Unknown error!', e)
                return Promise.reject(e)
            }).finally(e => {
                if (_loading) {
                    _final && _final(e)
                    thunkApi.dispatch(_loading(loadingKey))
                }
            })
        })
    }

}
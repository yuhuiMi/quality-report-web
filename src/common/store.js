export const LOCAL_STORAGE_KEYS = {
    AUTH_KEY: 'authKey',
    AUTH_TOKEN: 'authToken'
}

/**
 * @param {string} k {@link LOCAL_STORAGE_KEYS}
 * @param {*} v 
 */
export const saveToLocalStorage = (k, v) => {
    localStorage.setItem(k, v)
}

/**
 * @param {string} k {@link LOCAL_STORAGE_KEYS}
 * @returns 
 */
export const getFromLocalStorage = (k) => {
    return localStorage.getItem(k)
}

export const removeFromLocalStorage = (k) => {
    localStorage.removeItem(k)
}
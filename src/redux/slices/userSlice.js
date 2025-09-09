import { createSlice } from '@reduxjs/toolkit'
import { LOCAL_STORAGE_KEYS, removeFromLocalStorage, saveToLocalStorage } from '../../common/store'

const initialState = {
    auth: null,
}

export const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        login: (state, { payload }) => {
            state.auth = payload
            saveToLocalStorage(LOCAL_STORAGE_KEYS.AUTH_KEY, payload.key)
            saveToLocalStorage(LOCAL_STORAGE_KEYS.AUTH_TOKEN, payload.value)
        },
        logout: (state) => {
            state.auth = null
            removeFromLocalStorage(LOCAL_STORAGE_KEYS.AUTH_KEY)
            removeFromLocalStorage(LOCAL_STORAGE_KEYS.AUTH_TOKEN)
        },
    }
})

export const { logout, login } = userSlice.actions

export default userSlice.reducer
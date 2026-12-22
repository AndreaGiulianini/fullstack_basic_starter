/* Core */
import { type Action, combineSlices, configureStore, type ThunkAction } from '@reduxjs/toolkit'

/* Instruments */
import { counterSlice } from './features/counter/counterSlice'

// Combined once, here: left to configureStore(), it would happen during the
// render, where Next.js does not allow the Math.random() it calls
const rootReducer = combineSlices(counterSlice)

// A factory, not a shared instance: on the server a module-level store would
// leak state from one request to another
export const makeStore = () => configureStore({ reducer: rootReducer })

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = AppStore['dispatch']
export type AppThunk<ReturnType = void> = ThunkAction<ReturnType, RootState, unknown, Action>

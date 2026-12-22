import { type Action, configureStore, type ThunkAction } from '@reduxjs/toolkit'
import { useDispatch as useReduxDispatch, useSelector as useReduxSelector } from 'react-redux'
import { reducer } from './rootReducer'

// A factory, not a shared instance: on the server a module-level store would
// leak state from one request to another
export const makeStore = () => configureStore({ reducer })

export type ReduxStore = ReturnType<typeof makeStore>
export type ReduxState = ReturnType<ReduxStore['getState']>
export type ReduxDispatch = ReduxStore['dispatch']

export const useDispatch = useReduxDispatch.withTypes<ReduxDispatch>()
export const useSelector = useReduxSelector.withTypes<ReduxState>()

export type ReduxThunkAction<ReturnType = void> = ThunkAction<ReturnType, ReduxState, unknown, Action>

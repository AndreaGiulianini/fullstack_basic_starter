/* Core */
import { useDispatch, useSelector } from 'react-redux'

/* Instruments */
import type { AppDispatch, RootState } from './store'

// Use these throughout the app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()

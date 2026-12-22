/* Core */
import { combineReducers } from '@reduxjs/toolkit'

/* Instruments */
import { counterSlice } from './slices'

// Combined once, here: left to configureStore(), it would happen during the
// render, where Next.js does not allow the Math.random() it calls
export const reducer = combineReducers({
  counter: counterSlice.reducer
})

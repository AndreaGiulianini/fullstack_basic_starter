export interface CounterState {
  count: number
  status: 'idle' | 'loading' | 'failed'
}

export const useCounterStore = defineStore('counter', {
  state: (): CounterState => ({
    count: 0,
    status: 'idle'
  }),

  getters: {
    isLoading: (state) => state.status === 'loading'
  },

  actions: {
    increment() {
      this.count += 1
    },

    decrement() {
      this.count -= 1
    },

    incrementByAmount(amount: number) {
      this.count += amount
    },

    async incrementAsync(amount: number) {
      this.status = 'loading'
      try {
        const response = await useNuxtApp().$api<IdentityCountResponse>('/api/identity-count', {
          method: 'POST',
          body: { amount }
        })
        this.count += response.amount
        this.status = 'idle'
      } catch {
        this.status = 'failed'
      }
    }
  }
})

import { MinusIcon, PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  decrement,
  increment,
  incrementAsync,
  incrementByAmount,
  incrementIfOdd,
  selectCount,
  selectStatus
} from '@/lib/features/counter/counterSlice'
import { useAppDispatch, useAppSelector } from '@/lib/hooks'

export function Counter() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const count = useAppSelector(selectCount)
  const status = useAppSelector(selectStatus)
  const [incrementAmount, setIncrementAmount] = useState(2)

  return (
    <div className='flex flex-col items-center gap-4'>
      <div className='flex items-center gap-4'>
        <Button size='icon' aria-label={t('Counter.decrement')} onClick={() => dispatch(decrement())}>
          <MinusIcon />
        </Button>

        <output className='font-mono text-7xl'>{count}</output>

        <Button size='icon' aria-label={t('Counter.increment')} onClick={() => dispatch(increment())}>
          <PlusIcon />
        </Button>
      </div>
      <div className='flex flex-wrap items-center justify-center gap-2'>
        <Input
          className='w-20 text-center'
          type='number'
          min={0}
          aria-label={t('Counter.amount')}
          value={incrementAmount}
          onChange={(e) => setIncrementAmount(Number(e.target.value) || 0)}
        />
        <Button onClick={() => dispatch(incrementByAmount(incrementAmount))}>{t('Counter.addAmount')}</Button>
        <Button disabled={status === 'loading'} onClick={() => dispatch(incrementAsync(incrementAmount))}>
          {t('Counter.addAsync')}
        </Button>
        <Button onClick={() => dispatch(incrementIfOdd(incrementAmount))}>{t('Counter.addIfOdd')}</Button>
      </div>
      {status === 'failed' && (
        <p role='alert' className='text-sm text-destructive'>
          {t('Counter.failed')}
        </p>
      )}
    </div>
  )
}

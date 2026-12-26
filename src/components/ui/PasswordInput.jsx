import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/utils/cn'

export function PasswordInput({ className, hasError, ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="input-group input-group--no-leading-icon">
      <input
        type={visible ? 'text' : 'password'}
        className={cn('input', hasError && 'has-error', className)}
        {...props}
      />
      <button
        type="button"
        className="input-group__action"
        aria-label={visible ? 'Hide password' : 'Show password'}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
      </button>
    </div>
  )
}

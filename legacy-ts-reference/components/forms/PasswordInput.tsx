import * as React from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Input, type InputProps } from '@/components/ui/input'

export const PasswordInput = React.forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  const [visible, setVisible] = React.useState(false)
  return (
    <div className="password-input-wrapper">
      <Input ref={ref} type={visible ? 'text' : 'password'} {...props} />
      <button
        type="button"
        className="input-trailing-button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff className="ui-button-icon" /> : <Eye className="ui-button-icon" />}
      </button>
    </div>
  )
})
PasswordInput.displayName = 'PasswordInput'

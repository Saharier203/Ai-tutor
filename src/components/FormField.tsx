import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

type FormFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'password' | 'date'
  placeholder?: string
  autoComplete?: string
  error?: string
  hint?: string
  required?: boolean
  min?: string
  max?: string
}

export default function FormField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  autoComplete,
  error,
  hint,
  required = false,
  min,
  max,
}: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const showHint = Boolean(hint && !error)
  const describedBy = [error ? errorId : null, showHint ? hintId : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div>
      <label htmlFor={id} className="block text-[14px] font-semibold text-[#181C1F]">
        {label}
        {required && <span className="ml-1 text-[#B83B58]">*</span>}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          min={min}
          max={max}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={`h-12 w-full rounded-lg border bg-white px-4 text-[15px] text-[#181C1F] outline-none transition-colors placeholder:text-[#8B969C] focus:border-[#08749D] ${
            isPassword ? 'pr-12' : ''
          } ${error ? 'border-[#C4435F]' : 'border-[#DCE3E8]'}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-md text-[#4F5B62] transition-colors hover:bg-[#F1F4F7]"
            aria-label={visible ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
          >
            {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {showHint && (
        <p id={hintId} className="mt-1.5 text-[12px] leading-5 text-[#4F5B62]">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-[12px] font-medium leading-5 text-[#B83B58]">
          {error}
        </p>
      )}
    </div>
  )
}

import { AlertCircle } from 'lucide-react'

type FormAlertProps = {
  message: string
}

export default function FormAlert({ message }: FormAlertProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-[#F0C7D0] bg-[#FDF2F4] px-3 py-2.5 text-[13px] leading-5 text-[#8E2F45]"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}

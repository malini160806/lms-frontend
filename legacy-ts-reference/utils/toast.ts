import { toast as toastify, type ToastOptions } from 'react-toastify'

const defaultOptions: ToastOptions = {
  position: 'top-right',
  autoClose: 3500,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
}

export const toast = {
  success: (message: string, options?: ToastOptions) => toastify.success(message, { ...defaultOptions, ...options }),
  error: (message: string, options?: ToastOptions) => toastify.error(message, { ...defaultOptions, ...options }),
  warning: (message: string, options?: ToastOptions) => toastify.warning(message, { ...defaultOptions, ...options }),
  info: (message: string, options?: ToastOptions) => toastify.info(message, { ...defaultOptions, ...options }),
  loading: (message: string) => toastify.loading(message, defaultOptions),
  promise: <T,>(
    promise: Promise<T>,
    messages: { pending: string; success: string; error: string },
  ) => toastify.promise(promise, messages, defaultOptions),
  dismiss: (id?: string | number) => toastify.dismiss(id),
  update: (id: string | number, options: ToastOptions & { render: string }) => toastify.update(id, options),
}

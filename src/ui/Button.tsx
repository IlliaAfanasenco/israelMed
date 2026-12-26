import type { ComponentProps } from 'react';
import { getButtonClasses, type ButtonVariant } from './button-styles';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant;
}

export function Button({ variant, className, type = 'button', ...buttonProps }: ButtonProps) {
  return <button type={type} className={getButtonClasses(variant, className)} {...buttonProps} />;
}

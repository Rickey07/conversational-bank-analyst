/**
 * @file Shared button with variant and size options.
 */

import type { ButtonHTMLAttributes } from 'react';
import { BUTTON_BASE, BUTTON_SIZES, BUTTON_VARIANTS } from '../../data/styles';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BUTTON_VARIANTS;
  size?: keyof typeof BUTTON_SIZES;
};

/** Styled <button>; defaults to type="button" so it never submits forms by accident. */
export const Button = ({ variant = 'primary', size = 'md', className = '', type = 'button', ...props }: ButtonProps) => (
  <button
    type={type}
    className={`${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
    {...props}
  />
);

import type { MouseEvent, ReactNode } from 'react';
import { PlusIcon } from '@/Components/icons';
import '@/styles/Common.css';

export interface NewButtonProps {
  onClick: () => void;
  loading?: boolean;
  children?: ReactNode;
}

export function NewButton({ onClick, loading = false, children = 'New' }: NewButtonProps) {
  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    onClick();
  };

  return (
    <button
      type="button"
      className="page-new-btn"
      onClick={handleClick}
      disabled={loading}
      title="Create new"
    >
      <PlusIcon size={16} />
      {children}
    </button>
  );
}

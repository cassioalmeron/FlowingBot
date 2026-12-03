import type { MouseEvent } from 'react';
import { EditIcon } from '@/Components/icons';
import '@/styles/Common.css';

export interface EditButtonProps {
  onClick: () => void;
  loading?: boolean;
}

export function EditButton({ onClick, loading = false }: EditButtonProps) {
  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    onClick();
  };

  return (
    <button
      type="button"
      className="action-btn edit"
      onClick={handleClick}
      disabled={loading}
      title="Edit"
      aria-label="Edit"
    >
      <EditIcon size={16} />
    </button>
  );
}

import { useState } from 'react';
import type { MouseEvent, ReactNode } from 'react';
import ConfirmationModal from '@/Components/ConfirmationModal';
import { TrashIcon } from '@/Components/icons';
import '@/styles/Common.css';

export interface DeleteButtonProps {
  onConfirm: () => void;
  loading?: boolean;
  confirmMessage?: ReactNode;
}

export function DeleteButton({
  onConfirm,
  loading = false,
  confirmMessage = 'Are you sure you want to delete this item?',
}: DeleteButtonProps) {
  const [open, setOpen] = useState(false);

  const handleClick = (e: MouseEvent) => {
    e.preventDefault();
    setOpen(true);
  };

  const handleConfirm = () => {
    setOpen(false);
    onConfirm();
  };

  return (
    <>
      <button
        type="button"
        className="action-btn delete"
        onClick={handleClick}
        disabled={loading}
        title="Delete"
        aria-label="Delete"
      >
        <TrashIcon size={16} />
      </button>
      <ConfirmationModal
        open={open}
        title="Delete"
        message={confirmMessage}
        confirmLabel="Delete"
        loading={loading}
        onConfirm={handleConfirm}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

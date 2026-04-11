import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { showToast } from '../../../Utils/toast';
import Spinner from '../../../Components/Spinner';
import ConfirmationModal from '../../../Components/ConfirmationModal';
import { PlusIcon, SearchIcon, TrashIcon } from '../../../Components/icons';
import './styles.css';

const CollectionsList: React.FC = () => {
  const navigate = useNavigate();
  const [collections, setCollections] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCollections = async () => {
    try {
      const data = await api.collections.getAll();
      setCollections(data);
    } catch (error) {
      showToast.error('Error loading collections');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCollections();
  }, []);

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.collections.delete(pendingDelete);
      showToast.success(`Collection "${pendingDelete}" deleted`);
      setCollections((prev) => prev.filter((c) => c !== pendingDelete));
      setPendingDelete(null);
    } catch (error) {
      showToast.error('Error deleting collection');
      console.error(error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="collections-list-container">
      <div className="collections-list-header">
        <div>
          <h2 className="collections-list-title">Collections</h2>
          <p className="collections-list-subtitle">
            Manage your document collections for semantic search
          </p>
        </div>
        <button
          type="button"
          className="collections-list-new-button"
          onClick={() => navigate('/collections/new')}
        >
          <PlusIcon size={18} />
          <span>New Collection</span>
        </button>
      </div>

      {loading ? (
        <div className="collections-list-loading">
          <Spinner />
        </div>
      ) : collections.length === 0 ? (
        <div className="collections-list-empty">
          <h3>No collections yet</h3>
          <p>Create your first collection to start querying documents.</p>
          <button
            type="button"
            className="collections-list-new-button"
            onClick={() => navigate('/collections/new')}
          >
            <PlusIcon size={18} />
            <span>New Collection</span>
          </button>
        </div>
      ) : (
        <ul className="collections-list-items">
          {collections.map((name) => (
            <li key={name} className="collections-list-item">
              <span className="collections-list-item-name">{name}</span>
              <div className="collections-list-item-actions">
                <button
                  type="button"
                  className="collections-list-action-button collections-list-query-button"
                  onClick={() =>
                    navigate(`/collections/${encodeURIComponent(name)}/query`)
                  }
                  aria-label={`Query collection ${name}`}
                >
                  <SearchIcon size={16} />
                  <span>Query</span>
                </button>
                <button
                  type="button"
                  className="collections-list-action-button collections-list-delete-button"
                  onClick={() => setPendingDelete(name)}
                  aria-label={`Delete collection ${name}`}
                >
                  <TrashIcon size={16} />
                  <span>Delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmationModal
        open={pendingDelete !== null}
        title="Delete collection?"
        message={
          <>
            This will permanently delete the collection{' '}
            <strong>{pendingDelete}</strong> and all its embeddings. This action
            cannot be undone.
          </>
        }
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
      />
    </div>
  );
};

export default CollectionsList;

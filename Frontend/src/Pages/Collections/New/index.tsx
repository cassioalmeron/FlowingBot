import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { api } from '../../../services/api';
import { showToast } from '../../../Utils/toast';
import { CloseIcon } from '../../../Components/icons';
import './styles.css';

const CollectionsNew: React.FC = () => {
  const navigate = useNavigate();
  const [collectionName, setCollectionName] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
  });

  const removeFile = (index: number) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.collections.create(collectionName, files);
      showToast.success(`Collection "${collectionName}" created`);
      navigate('/collections', { replace: true });
    } catch (error) {
      showToast.error('Failed to create collection');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="collections-new-container">
      <div className="collections-new-header">
        <h2 className="collections-new-title">New Collection</h2>
        <button
          type="button"
          className="collections-new-back-button"
          onClick={() => navigate('/collections')}
          disabled={loading}
        >
          Cancel
        </button>
      </div>

      <form className="collections-new-form" onSubmit={handleSubmit}>
        <div className="collections-new-input-group">
          <label className="collections-new-label" htmlFor="collectionName">
            Collection Name
          </label>
          <input
            id="collectionName"
            className="collections-new-input"
            type="text"
            value={collectionName}
            onChange={(e) => setCollectionName(e.target.value)}
            placeholder="Enter collection name"
            required
            disabled={loading}
          />
        </div>

        <div className="collections-new-input-group">
          <label className="collections-new-label">Files</label>
          <div
            {...getRootProps()}
            className={`collections-new-dropzone${isDragActive ? ' active' : ''}`}
          >
            <input {...getInputProps()} />
            <p className="collections-new-upload-message">
              {isDragActive
                ? 'Drop the files here...'
                : 'Drag and drop files here, or click to select files'}
            </p>
          </div>

          {files.length > 0 && (
            <ul className="collections-new-file-list">
              {files.map((file, index) => (
                <li key={`${file.name}-${index}`} className="collections-new-file-item">
                  <span>{file.name}</span>
                  <button
                    type="button"
                    className="collections-new-remove-file"
                    onClick={() => removeFile(index)}
                    disabled={loading}
                    aria-label={`Remove ${file.name}`}
                  >
                    <CloseIcon size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          className="collections-new-submit-button"
          type="submit"
          disabled={!collectionName || files.length === 0 || loading}
        >
          {loading ? 'Creating...' : 'Create Collection'}
        </button>
      </form>
    </div>
  );
};

export default CollectionsNew;

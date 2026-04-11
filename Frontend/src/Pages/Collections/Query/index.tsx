import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../../../services/api';
import { showToast } from '../../../Utils/toast';
import './styles.css';

const CollectionsQuery: React.FC = () => {
  const navigate = useNavigate();
  const { name } = useParams<{ name: string }>();
  const collectionName = name ?? '';

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!query.trim()) {
      showToast.warning('Please enter a query');
      return;
    }

    setLoading(true);
    try {
      const data = await api.collections.query(query, collectionName);
      setResults(data);
    } catch (error) {
      showToast.error('Error querying collection');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="collections-query-container">
      <div className="collections-query-header">
        <div>
          <h2 className="collections-query-title">
            Query: <span className="collections-query-name">{collectionName}</span>
          </h2>
          <p className="collections-query-subtitle">
            Run a semantic search against this collection
          </p>
        </div>
        <button
          type="button"
          className="collections-query-back-button"
          onClick={() => navigate('/collections')}
        >
          Back
        </button>
      </div>

      <form className="collections-query-form" onSubmit={handleQuery}>
        <div className="collections-query-input-group">
          <label className="collections-query-label" htmlFor="query-input">
            Query
          </label>
          <input
            id="query-input"
            className="collections-query-input"
            type="text"
            placeholder="Enter your query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
            autoFocus
          />
        </div>

        <button
          type="submit"
          className="collections-query-submit-button"
          disabled={loading || !query.trim()}
        >
          {loading ? 'Querying...' : 'Query'}
        </button>
      </form>

      {results !== null && (
        <div className="collections-query-results">
          <h3 className="collections-query-results-title">
            Results {results.length > 0 && `(${results.length})`}
          </h3>
          {results.length === 0 ? (
            <p className="collections-query-no-results">
              No results found for this query.
            </p>
          ) : (
            <ul className="collections-query-results-list">
              {results.map((result, index) => (
                <li key={index} className="collections-query-result-item">
                  {result}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default CollectionsQuery;

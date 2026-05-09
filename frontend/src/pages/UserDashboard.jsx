import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axios.js';

const UserDashboard = () => {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDataset, setSelectedDataset] = useState(null);

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get('/api/datasets/mine');
      setDatasets(response.data.datasets);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch datasets');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (dataset) => {
    setSelectedDataset(dataset);
  };

  const handleBack = () => {
    setSelectedDataset(null);
  };

  const styles = {
    container: {
      maxWidth: '1000px',
      margin: '0 auto',
      padding: '2rem',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
    title: {
      marginBottom: '2rem',
      color: '#333',
    },
    error: {
      color: '#e74c3c',
      padding: '0.75rem',
      backgroundColor: '#f8d7da',
      borderRadius: '4px',
      marginBottom: '1rem',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '1.5rem',
    },
    card: {
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '1.5rem',
      backgroundColor: '#f9f9f9',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
    },
    cardHover: {
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      transform: 'translateY(-2px)',
    },
    cardTitle: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      marginBottom: '0.5rem',
      color: '#333',
    },
    cardCategory: {
      fontSize: '0.9rem',
      color: '#666',
      marginBottom: '0.5rem',
    },
    cardDesc: {
      fontSize: '0.95rem',
      color: '#555',
      marginBottom: '1rem',
    },
    button: {
      padding: '0.5rem 1rem',
      backgroundColor: '#3498db',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '0.9rem',
    },
    detailContainer: {
      maxWidth: '800px',
      margin: '0 auto',
      padding: '2rem',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
    detailTitle: {
      fontSize: '2rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
      color: '#333',
    },
    detailField: {
      marginBottom: '1.5rem',
    },
    detailLabel: {
      fontWeight: 'bold',
      color: '#666',
      fontSize: '0.9rem',
    },
    detailValue: {
      marginTop: '0.5rem',
      color: '#333',
      fontSize: '1rem',
    },
    backBtn: {
      padding: '0.5rem 1rem',
      backgroundColor: '#95a5a6',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '0.9rem',
      marginBottom: '1rem',
    },
    emptyMessage: {
      textAlign: 'center',
      padding: '2rem',
      color: '#666',
    },
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading your datasets...</div>;
  }

  if (selectedDataset) {
    return (
      <div style={styles.detailContainer}>
        <button style={styles.backBtn} onClick={handleBack}>
          ← Back to Datasets
        </button>
        <h1 style={styles.detailTitle}>{selectedDataset.name}</h1>

        <div style={styles.detailField}>
          <div style={styles.detailLabel}>Category</div>
          <div style={styles.detailValue}>{selectedDataset.category || 'N/A'}</div>
        </div>

        <div style={styles.detailField}>
          <div style={styles.detailLabel}>Description</div>
          <div style={styles.detailValue}>{selectedDataset.description || 'No description'}</div>
        </div>

        <div style={styles.detailField}>
          <div style={styles.detailLabel}>Created At</div>
          <div style={styles.detailValue}>{new Date(selectedDataset.created_at).toLocaleDateString()}</div>
        </div>

        <div style={styles.detailField}>
          <div style={styles.detailLabel}>Dataset ID</div>
          <div style={styles.detailValue}>{selectedDataset.id}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>My Datasets</h1>

      {error && <div style={styles.error}>{error}</div>}

      {datasets.length === 0 ? (
        <div style={styles.emptyMessage}>
          <p>No datasets assigned to you yet.</p>
          <p>Please contact an administrator to get access to datasets.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {datasets.map((dataset) => (
            <div
              key={dataset.id}
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = styles.cardHover.boxShadow;
                e.currentTarget.style.transform = styles.cardHover.transform;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '';
                e.currentTarget.style.transform = '';
              }}
            >
              <div style={styles.cardTitle}>{dataset.name}</div>
              {dataset.category && <div style={styles.cardCategory}>Category: {dataset.category}</div>}
              <div style={styles.cardDesc}>{dataset.description || 'No description'}</div>
              <button style={styles.button} onClick={() => handleViewDetails(dataset)}>
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;

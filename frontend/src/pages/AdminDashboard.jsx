import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios.js';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create Dataset state
  const [datasetName, setDatasetName] = useState('');
  const [datasetDesc, setDatasetDesc] = useState('');
  const [datasetCategory, setDatasetCategory] = useState('');

  // Assign Access state
  const [users, setUsers] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedDatasetId, setSelectedDatasetId] = useState('');

  // View Mappings state
  const [mappings, setMappings] = useState([]);

  useEffect(() => {
    if (activeTab === 'assign' || activeTab === 'view') {
      fetchDataForAssign();
    }
  }, [activeTab]);

  const fetchDataForAssign = async () => {
    try {
      setError('');
      const [usersRes, datasetsRes, mappingsRes] = await Promise.all([
        axiosInstance.get('/api/access/users'),
        axiosInstance.get('/api/datasets'),
        axiosInstance.get('/api/access/all'),
      ]);
      setUsers(usersRes.data.users);
      setDatasets(datasetsRes.data.datasets);
      setMappings(mappingsRes.data.mappings);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch data');
    }
  };

  const handleCreateDataset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axiosInstance.post('/api/datasets', {
        name: datasetName,
        description: datasetDesc,
        category: datasetCategory,
      });
      setSuccess('Dataset created successfully!');
      setDatasetName('');
      setDatasetDesc('');
      setDatasetCategory('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create dataset');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignAccess = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axiosInstance.post('/api/access/assign', {
        userId: selectedUserId,
        datasetId: selectedDatasetId,
      });
      setSuccess('Access assigned successfully!');
      setSelectedUserId('');
      setSelectedDatasetId('');
      await fetchDataForAssign();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to assign access');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeAccess = async (userId, datasetId) => {
    if (!window.confirm('Are you sure you want to revoke this access?')) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await axiosInstance.delete('/api/access/revoke', {
        data: {
          userId,
          datasetId,
        },
      });
      setSuccess('Access revoked successfully!');
      await fetchDataForAssign();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to revoke access');
    } finally {
      setLoading(false);
    }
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
    tabs: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '2rem',
      borderBottom: '2px solid #ddd',
    },
    tab: {
      padding: '0.75rem 1.5rem',
      border: 'none',
      backgroundColor: 'transparent',
      cursor: 'pointer',
      fontSize: '1rem',
      fontWeight: 'bold',
      color: '#666',
      borderBottom: '2px solid transparent',
      marginBottom: '-2px',
    },
    tabActive: {
      color: '#3498db',
      borderBottomColor: '#3498db',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '1rem',
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
    },
    label: {
      marginBottom: '0.5rem',
      color: '#333',
      fontWeight: 'bold',
    },
    input: {
      padding: '0.75rem',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '1rem',
    },
    button: {
      padding: '0.75rem',
      backgroundColor: '#3498db',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '1rem',
      fontWeight: 'bold',
    },
    error: {
      color: '#e74c3c',
      padding: '0.75rem',
      backgroundColor: '#f8d7da',
      borderRadius: '4px',
      marginBottom: '1rem',
    },
    success: {
      color: '#27ae60',
      padding: '0.75rem',
      backgroundColor: '#d4edda',
      borderRadius: '4px',
      marginBottom: '1rem',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '1rem',
    },
    th: {
      padding: '0.75rem',
      textAlign: 'left',
      backgroundColor: '#f5f5f5',
      borderBottom: '2px solid #ddd',
      fontWeight: 'bold',
    },
    td: {
      padding: '0.75rem',
      borderBottom: '1px solid #ddd',
    },
    revokeBtn: {
      padding: '0.5rem 1rem',
      backgroundColor: '#e74c3c',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '0.9rem',
    },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Admin Dashboard</h1>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'create' ? styles.tabActive : {}),
          }}
          onClick={() => setActiveTab('create')}
        >
          Create Dataset
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'assign' ? styles.tabActive : {}),
          }}
          onClick={() => setActiveTab('assign')}
        >
          Assign Access
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'view' ? styles.tabActive : {}),
          }}
          onClick={() => setActiveTab('view')}
        >
          View Mappings
        </button>
      </div>

      {activeTab === 'create' && (
        <form style={styles.form} onSubmit={handleCreateDataset}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Dataset Name</label>
            <input
              style={styles.input}
              type="text"
              value={datasetName}
              onChange={(e) => setDatasetName(e.target.value)}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              style={{ ...styles.input, minHeight: '100px' }}
              value={datasetDesc}
              onChange={(e) => setDatasetDesc(e.target.value)}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Category</label>
            <input
              style={styles.input}
              type="text"
              value={datasetCategory}
              onChange={(e) => setDatasetCategory(e.target.value)}
            />
          </div>

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Creating...' : 'Create Dataset'}
          </button>
        </form>
      )}

      {activeTab === 'assign' && (
        <form style={styles.form} onSubmit={handleAssignAccess}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Select User</label>
            <select
              style={styles.input}
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
            >
              <option value="">-- Choose a user --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Select Dataset</label>
            <select
              style={styles.input}
              value={selectedDatasetId}
              onChange={(e) => setSelectedDatasetId(e.target.value)}
              required
            >
              <option value="">-- Choose a dataset --</option>
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? 'Assigning...' : 'Assign Access'}
          </button>
        </form>
      )}

      {activeTab === 'view' && (
        <div>
          <h2>Access Mappings</h2>
          {mappings.length === 0 ? (
            <p>No access mappings found.</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>User Name</th>
                  <th style={styles.th}>User Email</th>
                  <th style={styles.th}>Dataset Name</th>
                  <th style={styles.th}>Assigned At</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {mappings.map((mapping) => (
                  <tr key={mapping.id}>
                    <td style={styles.td}>{mapping.name}</td>
                    <td style={styles.td}>{mapping.email}</td>
                    <td style={styles.td}>{mapping.dataset_name}</td>
                    <td style={styles.td}>{new Date(mapping.assigned_at).toLocaleDateString()}</td>
                    <td style={styles.td}>
                      <button
                        style={styles.revokeBtn}
                        onClick={() => handleRevokeAccess(mapping.user_id, mapping.dataset_id)}
                        disabled={loading}
                      >
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

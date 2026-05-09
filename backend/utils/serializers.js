const toId = (value) => {
  if (!value) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (value._id) {
    return value._id.toString();
  }

  if (typeof value.toString === 'function') {
    return value.toString();
  }

  return null;
};

export const serializeUser = (user) => ({
  id: toId(user),
  name: user.name,
  email: user.email,
  role: user.role,
  created_at: user.createdAt || user.created_at || null,
});

export const serializeDataset = (dataset) => ({
  id: toId(dataset),
  name: dataset.name,
  description: dataset.description ?? null,
  category: dataset.category ?? null,
  created_by: toId(dataset.createdBy || dataset.created_by),
  created_at: dataset.createdAt || dataset.created_at || null,
});

export const serializeAccessMapping = (mapping) => ({
  id: toId(mapping),
  user_id: toId(mapping.userId || mapping.user_id),
  name: mapping.userId?.name || mapping.name || null,
  email: mapping.userId?.email || mapping.email || null,
  dataset_id: toId(mapping.datasetId || mapping.dataset_id),
  dataset_name: mapping.datasetId?.name || mapping.dataset_name || null,
  assigned_at: mapping.assignedAt || mapping.assigned_at || null,
});
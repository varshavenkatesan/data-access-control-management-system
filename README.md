# Data Access Control Management System

## Project Overview

A full-stack application that enables administrators to manage dataset access permissions for users. The system implements role-based access control (RBAC) with JWT authentication, allowing ADMINs to create datasets and assign permissions to USERs, while USERs can only view and access datasets explicitly assigned to them. All data persists in MongoDB Atlas, with backend APIs enforcing access rules at every endpoint.

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB Atlas (Mongoose ODM)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Environment**: dotenv

### Frontend
- **Library**: React 18.2.0
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Styling**: CSS-in-JS (inline styles)

### DevOps & Cloud
- **Database Hosting**: MongoDB Atlas (M0 free tier)
- **Backend Deployment**: (To be specified)
- **Frontend Deployment**: (To be specified)

## User Roles & Permissions

### USER Role
- ✅ Register and log in
- ✅ View only assigned datasets
- ✅ Access dataset details (read-only)
- ✅ Cannot create, assign, or revoke datasets
- ❌ Denied (403) access to unassigned datasets

### ADMIN Role
- ✅ Register and log in
- ✅ Create new datasets
- ✅ Assign datasets to users
- ✅ Revoke dataset access
- ✅ View all datasets and access mappings
- ✅ List all users

## Database Schema

The backend uses MongoDB Atlas with Mongoose models.

### User Collection
```json
{
  "_id": ObjectId,
  "name": String,
  "email": String (unique, lowercase),
  "passwordHash": String,
  "role": String (enum: ['ADMIN', 'USER']),
  "createdAt": Date (default: now)
}
```

### Dataset Collection
```json
{
  "_id": ObjectId,
  "name": String,
  "description": String,
  "category": String,
  "createdBy": ObjectId (ref: User),
  "createdAt": Date (default: now)
}
```

### AccessMapping Collection
```json
{
  "_id": ObjectId,
  "userId": ObjectId (ref: User),
  "datasetId": ObjectId (ref: Dataset),
  "assignedAt": Date (default: now),
  "index": { userId: 1, datasetId: 1, unique: true }
}
```

**Note**: Unique compound index on `{ userId, datasetId }` prevents duplicate assignments.

## API Endpoints

### Authentication

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/auth/register` | None | Any | Register a new user |
| POST | `/api/auth/login` | None | Any | Login and receive JWT |

### Datasets

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/datasets` | JWT | ADMIN | Create a new dataset |
| GET | `/api/datasets` | JWT | ADMIN | List all datasets |
| GET | `/api/datasets/mine` | JWT | USER | List assigned datasets for current user |
| GET | `/api/datasets/:id` | JWT | USER/ADMIN | Get dataset detail (USER must have access) |

### Access Mappings

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| POST | `/api/access/assign` | JWT | ADMIN | Assign dataset to user |
| DELETE | `/api/access/revoke` | JWT | ADMIN | Revoke dataset from user |
| GET | `/api/access/all` | JWT | ADMIN | List all access mappings |
| GET | `/api/access/users` | JWT | ADMIN | List all users |

### Health

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| GET | `/health` | None | Any | Health check |

## Critical Business Rule

⚠️ **Access Control Enforcement**: Users must only access datasets explicitly assigned to them. Any attempt by a USER to access an unassigned dataset returns **HTTP 403 Forbidden**. This rule is enforced at the backend API level, independent of frontend UI.

**Verified**: User attempting to access unassigned dataset returns status 403.

## Running Locally

### Prerequisites
- Node.js 18+ and npm
- MongoDB Atlas account (free tier available)

### Backend Setup
```bash
cd backend
npm install
# Create .env file with:
# MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/dbname
# JWT_SECRET=your_secret_key
# JWT_EXPIRES_IN=7d
# PORT=5000
npm start
# Server runs on http://localhost:5000
```

### Frontend Setup
```bash
cd frontend
npm install
# .env already configured for http://localhost:5000
npm run dev
# Dev server runs on http://localhost:5173
```

### Test Credentials
- **Admin**: proof.admin@test.com | Pass@123
- **User 1**: proof.user1@test.com | Pass@123
- **User 2**: proof.user2@test.com | Pass@123

### Demo Flow
1. Open http://localhost:5173
2. Login as admin and create datasets
3. Assign datasets to users
4. Logout and login as user to verify access rules
5. Attempt to access unassigned dataset (returns 403)

## Deployment Links

- **Frontend Live**: https://data-access-control-management-system-ae796k9m0.vercel.app
- **Backend Live**: https://data-access-control-management-system-mkuy.onrender.com
- **GitHub Repository**: https://github.com/varshavenkatesan/data-access-control-management-system

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
JWT_SECRET=<your_secret_key>
JWT_EXPIRES_IN=7d
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000
```

## Features Implemented

✅ User registration and login with JWT authentication  
✅ Role-based access control (ADMIN, USER)  
✅ Dataset creation and management  
✅ Fine-grained access assignment (user → dataset)  
✅ 403 enforcement for unauthorized dataset access  
✅ MongoDB persistence with Mongoose ODM  
✅ Protected routes on both frontend and backend  
✅ Unique compound index to prevent duplicate assignments  
✅ Full CRUD operations for datasets and access mappings  

## Assignment Requirements Met

✅ **Objective**: Data Access Control Management System implemented  
✅ **User Roles**: USER and ADMIN roles with distinct permissions  
✅ **Functional Requirements**: All auth, dataset, and access features complete  
✅ **Critical Business Rule**: 403 enforcement on unassigned dataset access verified  
✅ **Technical Constraints**: MongoDB persistence, JWT auth, environment variables  
✅ **Frontend Requirements**: Login/register pages, role-based dashboards, access control UI  
✅ **API Protection**: All endpoints protected with JWT and role validation  

## Notes

- Passwords are hashed with bcryptjs (salt rounds: 10)
- JWT tokens expire after 7 days (configurable via JWT_EXPIRES_IN)
- All API responses use consistent JSON format
- Error responses include descriptive messages for debugging
- Axios interceptor on frontend automatically redirects to login on 401 response
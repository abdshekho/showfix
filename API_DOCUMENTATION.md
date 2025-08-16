# ShowFix API Documentation

## Overview
This is the backend API for the ShowFix three-application system:
1. Customer Application
2. Technician Application  
3. Gas Station Application

## Base URL
```
http://localhost:3000
```

## Authentication
Most endpoints require JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

## API Endpoints

### Authentication

#### Send OTP
```http
POST /auth/send-otp
Content-Type: application/json

{
  "phone": "+1234567890"
}
```

#### Verify OTP
```http
POST /auth/verify-otp
Content-Type: application/json

{
  "phone": "+1234567890",
  "otp": "123456"
}
```

#### Register Customer
```http
POST /auth/register/customer
Content-Type: application/json

{
  "phone": "+1234567890",
  "firstName": "John",
  "lastName": "Doe",
  "residenceArea": "Downtown",
  "currentLocationArea": "City Center",
  "location": [-74.006, 40.7128]
}
```

#### Register Technician
```http
POST /auth/register/technician
Content-Type: application/json

{
  "phone": "+1234567890",
  "firstName": "Mike",
  "lastName": "Smith",
  "idCopy": "id_document_url",
  "referralSource": "Google",
  "services": ["plumbing", "electrical"],
  "residenceArea": "Uptown",
  "serviceAreas": ["Downtown", "Midtown"]
}
```

#### Admin Login
```http
POST /auth/admin/login
Content-Type: application/json

{
  "email": "admin@showfix.com",
  "password": "admin123"
}
```

### Orders

#### Create Order
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "service": "plumbing",
  "description": "Leaky faucet needs repair",
  "image": "problem_image_url",
  "location": [-74.006, 40.7128],
  "address": "123 Main St",
  "isAutoAssigned": true
}
```

#### Get Orders
```http
GET /orders
Authorization: Bearer <token>
```

#### Assign Order (Manual)
```http
PUT /orders/{orderId}/assign/{technicianId}
Authorization: Bearer <token>
```

#### Update Order Status
```http
PUT /orders/{orderId}/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "on_the_way",
  "completionImage": "completion_image_url",
  "cancellationReason": "Emergency call"
}
```

#### Rate Order
```http
PUT /orders/{orderId}/rate
Authorization: Bearer <token>
Content-Type: application/json

{
  "rating": 5
}
```

### Users

#### Get Profile
```http
GET /users/profile
Authorization: Bearer <token>
```

#### Update Location
```http
PUT /users/location
Authorization: Bearer <token>
Content-Type: application/json

{
  "location": [-74.006, 40.7128]
}
```

#### Get Nearby Technicians
```http
GET /users/technicians/nearby?service=plumbing&lat=40.7128&lng=-74.006&radius=5000
Authorization: Bearer <token>
```

#### Get Nearby Gas Stations
```http
GET /users/gas-stations/nearby?lat=40.7128&lng=-74.006&radius=5000
Authorization: Bearer <token>
```

#### Get Leaderboard
```http
GET /users/leaderboard
Authorization: Bearer <token>
```

### Transactions

#### Recharge Balance (by Technician ID)
```http
POST /transactions/recharge/{technicianId}
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 50000
}
```

#### Recharge Balance (by Phone)
```http
POST /transactions/recharge-by-phone
Authorization: Bearer <token>
Content-Type: application/json

{
  "phone": "+1234567890",
  "amount": 50000
}
```

#### Get Transaction History
```http
GET /transactions/history
Authorization: Bearer <token>
```

### Admin Dashboard

#### Get Dashboard Stats
```http
GET /admin/dashboard/stats
Authorization: Bearer <admin_token>
```

#### Get All Orders
```http
GET /admin/orders
Authorization: Bearer <admin_token>
```

#### Get All Users
```http
GET /admin/users?type=technician
Authorization: Bearer <admin_token>
```

#### Suspend User
```http
PUT /admin/users/{userId}/suspend
Authorization: Bearer <admin_token>
```

#### Activate User
```http
PUT /admin/users/{userId}/activate
Authorization: Bearer <admin_token>
```

#### Verify Technician
```http
PUT /admin/technicians/{userId}/verify
Authorization: Bearer <admin_token>
```

#### Get Transaction Reports
```http
GET /admin/reports/transactions
Authorization: Bearer <admin_token>
```

#### Get Orders by Status
```http
GET /admin/reports/orders-by-status
Authorization: Bearer <admin_token>
```

## Order Status Flow
1. `new` - Created by customer
2. `assigned` - Technician assigned
3. `on_the_way` - Technician en route
4. `arrived` - Technician at location
5. `in_progress` - Work started
6. `pending_completion` - Work finished, awaiting customer confirmation
7. `completed` - Service completed and rated
8. `cancelled_by_customer` - Customer cancelled
9. `cancelled_by_worker` - Technician cancelled

## User Types
- `customer` - End users requesting services
- `technician` - Individual service providers
- `company` - Service companies with multiple technicians
- `gas_station` - Balance recharge points
- `admin` - System administrators

## Setup Instructions

1. Install dependencies:
```bash
npm install
```

2. Start MongoDB locally or update MONGODB_URI in .env

3. Run seed script to create admin user:
```bash
npm run seed
```

4. Start the application:
```bash
npm run start:dev
```

## Default Admin Credentials
- Email: admin@showfix.com
- Password: admin123
# API Documentation

## Base URL

```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Endpoints

### Authentication Endpoints

#### Register User
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}

Response: 201 Created
{
  "user": { ... },
  "token": "jwt_token"
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "admin@erp.com",
  "password": "admin123"
}

Response: 200 OK
{
  "user": { ... },
  "token": "jwt_token"
}
```

#### Verify Token
```
GET /auth/verify
Authorization: Bearer <token>

Response: 200 OK
{
  "user": { ... },
  "valid": true
}
```

### Customer Endpoints

#### Get All Customers
```
GET /customers?page=1&limit=10&search=john

Query Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 10)
- search: Search term

Response: 200 OK
{
  "data": [ ... ],
  "pagination": { ... }
}
```

#### Get Customer by ID
```
GET /customers/:id

Response: 200 OK
{
  "id": "...",
  "name": "John Doe",
  "email": "john@example.com",
  ...
}
```

#### Create Customer
```
POST /customers
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1-555-0100",
  "address": "123 Main St",
  "city": "New York",
  "creditLimit": 10000
}

Response: 201 Created
{ ... customer data ... }
```

#### Update Customer
```
PUT /customers/:id
Content-Type: application/json
Authorization: Bearer <token>

{ ... fields to update ... }

Response: 200 OK
{ ... updated customer ... }
```

#### Delete Customer
```
DELETE /customers/:id
Authorization: Bearer <token>

Response: 200 OK
{ "message": "Customer deleted successfully" }
```

### Product Endpoints

#### Get All Products
```
GET /products?page=1&limit=20&search=&categoryId=

Query Parameters:
- page: Page number (default: 1)
- limit: Items per page (default: 20)
- search: Search term
- categoryId: Filter by category

Response: 200 OK
{ "data": [ ... ], "pagination": { ... } }
```

#### Get Product by ID
```
GET /products/:id

Response: 200 OK
{ ... product with warehouse stocks ... }
```

#### Create Product
```
POST /products
Authorization: Bearer <token>

{
  "sku": "SKU001",
  "barcode": "123456",
  "name": "Product Name",
  "description": "Description",
  "categoryId": "cat-id",
  "brandId": "brand-id",
  "unitId": "unit-id",
  "costPrice": 100,
  "sellingPrice": 200,
  "minimumStock": 10
}

Response: 201 Created
```

### Sales Endpoints

#### Get All Sales Invoices
```
GET /sales?page=1&limit=10&status=&customerId=

Query Parameters:
- page: Page number
- limit: Items per page
- status: Filter by status (DRAFT, PAID, etc.)
- customerId: Filter by customer

Response: 200 OK
{ "data": [ ... ], "pagination": { ... } }
```

#### Create Sales Invoice
```
POST /sales
Authorization: Bearer <token>

{
  "customerId": "cust-id",
  "items": [
    {
      "productId": "prod-id",
      "quantity": 5
    }
  ],
  "discountAmount": 0,
  "notes": "Optional notes"
}

Response: 201 Created
{ ... invoice data ... }
```

#### Record Payment
```
POST /sales/:invoiceId/payment
Authorization: Bearer <token>

{
  "amount": 1000,
  "paymentMethod": "CASH",
  "reference": "REF001"
}

Response: 201 Created
```

### Purchase Endpoints

#### Get All Purchase Orders
```
GET /purchases?page=1&limit=10&status=&supplierId=

Response: 200 OK
```

#### Create Purchase Order
```
POST /purchases
Authorization: Bearer <token>

{
  "supplierId": "supp-id",
  "items": [
    {
      "productId": "prod-id",
      "quantity": 10
    }
  ],
  "discountAmount": 0,
  "notes": "Optional notes"
}

Response: 201 Created
```

### Accounting Endpoints

#### Get Accounting Dashboard
```
GET /accounting/dashboard
Authorization: Bearer <token>

Response: 200 OK
{
  "totalRevenue": 50000,
  "totalExpenses": 15000,
  "totalAssets": 100000,
  "netIncome": 35000
}
```

#### Get Chart of Accounts
```
GET /accounting/accounts
Authorization: Bearer <token>

Response: 200 OK
[ { "code": "1000", "name": "Cash", "type": "ASSET" }, ... ]
```

#### Create Journal Entry
```
POST /accounting/journal
Authorization: Bearer <token>

{
  "entryDate": "2024-05-24",
  "reference": "JE001",
  "description": "Journal entry description",
  "lines": [
    { "accountId": "...", "debit": 1000, "credit": 0 },
    { "accountId": "...", "debit": 0, "credit": 1000 }
  ]
}

Response: 201 Created
```

### Dashboard Endpoints

#### Get Dashboard Data
```
GET /dashboard
Authorization: Bearer <token>

Response: 200 OK
{
  "todaySales": { "count": 5, "total": 10000 },
  "todayPurchases": { "total": 5000 },
  "topProducts": [ ... ],
  "recentInvoices": [ ... ],
  "lowStockAlerts": [ ... ],
  "warehousesSummary": [ ... ]
}
```

### Reports Endpoints

#### Get Sales Report
```
GET /reports/sales?startDate=2024-05-01&endDate=2024-05-31
Authorization: Bearer <token>

Response: 200 OK
{
  "invoices": [ ... ],
  "dailyTotals": [ ... ]
}
```

#### Get Inventory Report
```
GET /reports/inventory
Authorization: Bearer <token>

Response: 200 OK
{
  "totalProducts": 50,
  "totalValue": 25000,
  "lowStockProducts": [ ... ]
}
```

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request data"
}
```

### 401 Unauthorized
```json
{
  "error": "Access token required"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 409 Conflict
```json
{
  "error": "Unique constraint violation"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

## Status Codes

- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing/invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource doesn't exist
- `409 Conflict` - Constraint violation
- `500 Internal Server Error` - Server error

## Rate Limiting

Currently no rate limiting implemented. Recommended for production:
- Implement rate limiting middleware
- Use Redis for session/rate limit storage
- Set limits based on user tier

## Pagination

All list endpoints support pagination:

```
?page=1&limit=10
```

Response includes:
```json
{
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```

---

For more information, see the main README.md

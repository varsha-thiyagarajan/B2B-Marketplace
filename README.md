# B2B Marketplace

A full-stack B2B marketplace platform that connects buyers and sellers through a secure and user-friendly digital marketplace. The platform supports product management, inventory tracking, seller profiles, shopping cart, and order management.

## 🚀 Live Application

- **Frontend:** https://ai-b2-b-marketplace.vercel.app/
- **Backend API:** https://ai-b2b-marketplace.onrender.com
- **GitHub Repository:** https://github.com/varsha-thiyagarajan/AI-B2B-Marketplace

## 📌 Project Overview

The B2B Marketplace provides a centralized platform where businesses can discover products, manage listings, and conduct transactions.

The platform includes:

- Secure JWT-based authentication and authorization.
- Role-based access for Buyers, Sellers, and Administrators.
- Product discovery and search.
- Product creation, updating, and deletion.
- Inventory and product management.
- Seller profiles and business information.
- Shopping cart management.
- Order management.
- AWS S3 cloud storage for product images.
- Secure product image access through presigned URLs.
- Role-specific dashboards.

## 🎯 Key Features

### Buyer
- Register and securely log in.
- Browse and search products.
- View product details and seller information.
- Add and remove products from the shopping cart.
- Manage orders.

### Seller
- Register and access the seller dashboard.
- Create, update, and delete product listings.
- Manage product inventory.
- Upload and manage product images.
- Manage seller profile information.

### Administrator
- Access administrator-specific functionality.
- Manage marketplace operations through role-based access.

### Security
- JWT-based authentication.
- BCrypt password hashing.
- Role-based authorization using Spring Security.
- Resource ownership validation.
- Protected REST API endpoints.

## 🛠️ Technology Stack

### Backend
- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Spring Security
- Hibernate
- JWT
- Maven

### Frontend
- Next.js
- React.js
- TypeScript
- CSS

### Database
- PostgreSQL
- Neon PostgreSQL (Cloud Database)

### Cloud & Deployment
- AWS S3 – Product image storage
- Docker – Backend containerization
- Render – Backend deployment
- Vercel – Frontend deployment

## 🏗️ System Architecture

```text
                 ┌──────────────────────┐
                 │       Next.js        │
                 │      Frontend        │
                 │   (Vercel Hosting)   │
                 └──────────┬───────────┘
                            │
                         REST API
                            │
                            ▼
                 ┌──────────────────────┐
                 │     Spring Boot      │
                 │       Backend        │
                 │   (Render Hosting)   │
                 └──────────┬───────────┘
                            │
              ┌─────────────┼─────────────┐
              │             │             │
              ▼             ▼             ▼
       ┌────────────┐ ┌────────────┐ ┌────────────┐
       │ PostgreSQL │ │  Spring    │ │  AWS S3    │
       │   (Neon)   │ │  Security  │ │  Images    │
       └────────────┘ └─────┬──────┘ └────────────┘
                            │
                            ▼
                     ┌──────────────┐
                     │ JWT          │
                     │ Authentication│
                     └──────────────┘
```

## 📂 Project Structure

```text
AI-B2B-Marketplace/
│
├── Dockerfile
├── pom.xml
├── .dockerignore
│
└── src/
    └── main/
        ├── java/
        │   └── ... Spring Boot source files
        │
        ├── resources/
        │   └── application.properties
        │
        └── frontend/
            └── frontend/
                ├── app/
                ├── components/
                ├── public/
                ├── package.json
                └── ...
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project locally:

- Java 17 or later
- Maven
- Node.js and npm
- PostgreSQL database
- AWS account and S3 bucket (for product image functionality)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/varsha-thiyagarajan/AI-B2B-Marketplace.git

cd AI-B2B-Marketplace
```

### 2. Configure the Backend

Configure the following environment variables before starting the backend:

```text
DB_URL=jdbc:postgresql://localhost:5432/MarketPlace
DB_USERNAME=postgres
DB_PASSWORD=your_database_password

JWT_SECRET=your_secure_jwt_secret

CORS_ALLOWED_ORIGINS=http://localhost:3000

AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
```

Replace the example database credentials and AWS credentials with your own values. Never commit secrets to GitHub.

Make sure the PostgreSQL database exists before starting the application.

### 3. Run the Backend

From the repository root, execute:

```bash
mvn spring-boot:run
```

The backend will start at:

```text
http://localhost:8080
```

### 4. Configure the Frontend

Navigate to the frontend directory:

```bash
cd src/main/frontend/frontend
```

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 5. Install Frontend Dependencies

```bash
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:3000
```

## ☁️ Deployment

The application is deployed using the following cloud services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| Product Images | AWS S3 |
| Backend Containerization | Docker |

### Live URLs

- Frontend: https://ai-b2-b-marketplace.vercel.app/
- Backend: https://ai-b2b-marketplace.onrender.com

## 🔒 Environment Variables

Keep all sensitive configuration values in environment variables. Do not upload `.env`, `.env.local`, database passwords, JWT secrets, or AWS credentials to the repository.

For production, configure the backend environment variables in Render and the frontend API URL in Vercel.

---

**Developed as a Full-Stack B2B Marketplace Project**


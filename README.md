# Savoria - Restaurant Management System

Full-stack restaurant management web application built with Django REST Framework (backend) and React + Tailwind CSS (frontend).

## Features

- **Menu System**: Categories, items with images, availability toggle, search & filter
- **Cart & Ordering**: Add to cart, quantity management, coupon discounts, order tracking
- **Table Booking**: Date/time selection, auto-assign tables, prevent double bookings
- **Gallery**: Categorized images with lightbox preview
- **Reviews**: Star ratings with admin approval system
- **Coupons**: Percentage/fixed discounts with expiry and usage limits
- **Inventory**: Stock tracking with low-stock alerts
- **Authentication**: JWT-based login/register with role-based access
- **Admin Panel**: Full Django admin for all models

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Backend   | Django 6.0 + Django REST Framework  |
| Frontend  | React (Vite) + Tailwind CSS v4      |
| Auth      | JWT (Simple JWT)                    |
| Database  | SQLite (dev) / PostgreSQL (prod)    |

## Project Structure

```
restaurant-management/
├── config/              # Django project settings
├── accounts/            # User model, auth APIs
├── menu/                # Categories & menu items
├── orders/              # Cart & order management
├── bookings/            # Table booking system
├── gallery/             # Image gallery
├── reviews/             # Rating & reviews
├── coupons/             # Discount coupons
├── inventory/           # Stock management
├── frontend/            # React application
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── context/     # Auth & Cart context
│       ├── pages/       # Page components
│       └── services/    # API service layer
└── media/               # Uploaded files
```

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 18+
- PostgreSQL (optional, SQLite works for development)

### Backend Setup

```bash
cd restaurant-management

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers Pillow django-filter

# Run migrations
python manage.py migrate

# Create superuser (for admin panel)
python manage.py createsuperuser

# Start backend server
python manage.py runserver
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/api/
- **Admin Panel**: http://localhost:8000/admin/

## API Endpoints

| Endpoint                  | Method | Description              |
|---------------------------|--------|--------------------------|
| `/api/auth/register/`     | POST   | Register new user        |
| `/api/auth/login/`        | POST   | Login (get JWT tokens)   |
| `/api/auth/profile/`      | GET/PATCH | User profile          |
| `/api/menu/categories/`   | GET    | List categories          |
| `/api/menu/items/`        | GET    | List menu items          |
| `/api/cart/`              | GET    | View cart                |
| `/api/cart/add/`          | POST   | Add item to cart         |
| `/api/cart/item/<id>/`    | PATCH/DELETE | Update/remove item |
| `/api/orders/`            | GET    | List orders              |
| `/api/orders/place/`      | POST   | Place order              |
| `/api/bookings/`          | GET    | List bookings            |
| `/api/bookings/create/`   | POST   | Create booking           |
| `/api/gallery/`           | GET    | List gallery images      |
| `/api/reviews/`           | GET/POST | List/create reviews    |
| `/api/coupons/validate/`  | POST   | Validate coupon code     |
| `/api/inventory/`         | GET    | List inventory (staff)   |

## Environment Variables

Copy `.env.example` to configure:

```bash
cp .env.example .env
```

## Deployment

- **Backend**: Deploy to Railway, Render, or AWS (set `DEBUG=False`, configure PostgreSQL)
- **Frontend**: Deploy to Vercel or Netlify (set API base URL in environment)
- Run `python manage.py collectstatic` for production static files


## Working 

 Here's my analysis comparing the SRS (DineOut) requirements against the current project:

  Missing Features

  1. Expanded User Roles (SRS 2.3)

  Current project only has admin, staff, customer. SRS requires:
  - Head Chef / Kitchen Manager — assigns dishes to chefs, marks dishes cooked, approves cancellations
  - Chef — views their dish queue
  - Hall Manager — gets notifications, manages bills, views table status

  2. Chef Order Queue / Kitchen Display (SRS 4.3)

  Completely missing. SRS requires:
  - Dishes in an order are classified by category and assigned to chefs based on specialty
  - Central kitchen screen showing each chef's queue
  - Chef specialty tracking

  3. Mark Dish as Cooked (SRS 4.6)

  Completely missing. SRS requires:
  - Individual dish-level status tracking (ordered → cooking → cooked)
  - Head chef marks each dish as cooked
  - When all dishes in an order are cooked → notify hall manager "Order of Table No X is ready"

  4. Edit Order (SRS 4.4)

  Mostly missing. Currently customers can only cancel. SRS requires:
  - Customer can change quantity, add/remove dishes from a placed order before serving
  - Dish removal requires head chef approval

  5. Cancel Order with Approval (SRS 4.5)

  Partially missing. Cancel exists but SRS requires:
  - All dishes in a cancelled order must be presented to head chef for approval
  - Only approved dishes are actually dropped

  6. Customer Help (SRS 4.2)

  Completely missing. SRS requires:
  - Help button for customer to call a waiter
  - Two options: "Call a waiter to manage order" / "Call a waiter for help"
  - Sends notification to hall manager with table number

  7. Request Bill / Payment Tracking (SRS 4.7)

  Completely missing. SRS requires:
  - Customer can request bill
  - Bill is generated showing order details and total
  - Hall manager sees pending bills with order no, table no, total amount
  - Hall manager can mark bill as paid

  8. Customer Feedback (MCQ-style) (SRS 4.8)

  Partially exists. Current project has star ratings + free text. SRS requires:
  - Multiple-choice questions (Satisfactory / Unsatisfactory)
  - Shown after food is served / bill is requested

  9. Staff Member Management (SRS 4.9)

  Missing from the API. SRS requires:
  - Admin can add/edit/delete staff members (chefs, waiters, managers)
  - Staff have specialty, name, address, etc.
  - Currently only manageable via Django admin panel, no dedicated API endpoints

  10. Notification System (SRS throughout)

  Completely missing. SRS requires notifications for:
  - Order ready → Hall Manager
  - Help request → Hall Manager
  - Bill request → Hall Manager
  - Order cancellation/edit approval → Head Chef
  - Dish added to queue → Chef

  ---
  Summary Table

  ┌─────────────────────────────┬────────────┬────────────────────────────────────────┐
  │         SRS Feature         │   Status   │                 Notes                  │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Place Order                 │ ✅ Exists  │ Cart + order flow works                │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Add/Edit/Delete Menu Items  │ ✅ Exists  │ MenuItemViewSet with admin perms       │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Customer Help               │ ❌ Missing │ No help/waiter-call system             │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Chef Order Queue            │ ❌ Missing │ No chef assignment or kitchen display  │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Edit Order (post-placement) │ ❌ Missing │ No post-placement editing              │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Cancel Order w/ Approval    │ ⚠️  Partial │ Cancel exists, no chef approval        │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Mark Dish as Cooked         │ ❌ Missing │ No dish-level status tracking          │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Request Bill / Payment      │ ❌ Missing │ No bill generation or payment tracking │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ MCQ Feedback                │ ⚠️  Partial │ Star ratings exist, not MCQ format     │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Staff Management API        │ ❌ Missing │ No API, only Django admin              │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Expanded Roles              │ ❌ Missing │ Need head_chef, chef, hall_manager     │
  ├─────────────────────────────┼────────────┼────────────────────────────────────────┤
  │ Notification System         │ ❌ Missing │ No real-time notifications             │
  └─────────────────────────────┴────────────┴────────────────────────────────────────┘








 Login Credentials                                                                                                            
                                                                                                                               
  Admin — admin / admin123                                                                                                     
                                                                                                                               
  - /admin-dashboard — Revenue stats, order management                                                                         
  - /staff-management — Add/edit/delete staff (7 staff members pre-loaded)                                                     
  - /kitchen — Full kitchen view                                                                                               
  - /hall-manager — Bills, help requests                                                                                       
                                                                                                                               
  Head Chef — chef_arjun / chef123                                                                                           

  - /kitchen — 4 active orders with dishes, assign chefs dropdown, "Mark Cooked" buttons, approve cancel/edit requests         
  - Notification bell shows 2 notifications (cancel request, new order)
                                                                                                                               
  Chef — chef_sita / chef123                                                                                                   
                                                                                                                               
  - /kitchen — "My Queue" tab shows dishes assigned to her (Starters specialty)                                                
                                                                                                                             
  Hall Manager — manager_deepak / manager123                                                                                   
   
  - /hall-manager — 1 pending bill to mark paid, 2 pending help requests, 4 notifications (order ready, help requests, bill    
  request)                                                                                                                   
  - Notification bell shows unread count                                                                                       
                                                                                                                             
  Customer — rahul_sharma / pass1234

  - /orders — See past orders with Cancel Order, Edit Order, Request Bill, Give Feedback buttons                               
  - /feedback?order=1 — MCQ feedback form (7 questions)
                                                                                                                               
  Other Customers                                                                                                            
                                                                                                                               
  - priya_patel / pass1234                                  
  - amit_singh / pass1234 (has items in cart)
  - neha_gupta / pass1234 (has pending orders)                                                                                 
  - vikram_joshi / pass1234 (has items in cart)
                                                                                                                               
  Coupon Codes                                              
                                                                                                                               
  WELCOME20, FLAT100, SAVORIA50, BIRYANI15, FESTIVE25  
  
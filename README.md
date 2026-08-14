# Tech Farm - Agricultural E-commerce and Information Platform

Tech Farm is a comprehensive full-stack web application designed to serve as an e-commerce and informational hub for agricultural products. It features a user-facing storefront and a powerful admin panel for complete management of products, users, orders, and content.

## Features

### For Users

*   **Secure User Authentication:** Safe and secure login and registration system.
*   **Password Recovery:** Recover forgotten passwords via email.
*   **Product Browsing:** Explore a wide range of products including agricultural goods, fruits, vegetables, gardening supplies, fertilizers, and equipment.
*   **Smart Search:** Easily find products and information with a powerful search bar.
*   **Shopping Cart:** Add and manage products in a persistent shopping cart.
*   **Seamless Checkout:** A smooth and intuitive checkout process with order history and receipts.
*   **Profile Management:** Users can manage their personal profile, shipping addresses, and view past orders.
*   **Reviews and Support:** Submit product reviews and contact the support team through a dedicated form.
*   **Information Hub:** Access valuable content like government schemes, subsidies, and information on plant diseases.

### For Admins (Admin Panel)

*   **Analytics Dashboard:** An at-a-glance overview of key metrics like total products, revenue, sales data, and recent activities.
*   **User Management:** View details of all registered users in one place.
*   **Product & Content Management:** A full suite of CRUD (Create, Read, Update, Delete) functionalities for:
    *   Products & Equipment (with inventory management).
    *   Agriculture, Fruits, Vegetables, and Gardening items.
    *   Fertilizers.
    *   Government Schemes & Subsidies (with PDF uploads).
    *   Plant Diseases.
*   **Order Management:** View detailed payment and order history from all users.
*   **Customer Interaction:** View and manage customer reviews and support queries.
*   **Secure Admin Login:** A separate, secure login for administrative access.

## Tech Stack

*   **Frontend (Admin & User):**
    *   **React.js:** A JavaScript library for building user interfaces.
    *   **React Router:** For declarative routing in the React applications.
    *   **Axios:** For making promise-based HTTP requests to the backend API.
*   **Backend:**
    *   **Node.js:** A JavaScript runtime built on Chrome's V8 JavaScript engine.
    *   **Express.js:** A minimal and flexible Node.js web application framework.
*   **Database:**
    *   **MongoDB:** A cross-platform document-oriented NoSQL database.
    *   **Mongoose:** An Object Data Modeling (ODM) library for MongoDB and Node.js.
*   **Key Libraries:**
    *   `multer`: Middleware for handling `multipart/form-data`, used for file uploads.
    *   `nodemailer`: For sending emails (e.g., password recovery).
    *   `cors`: For enabling Cross-Origin Resource Sharing.
    *   `body-parser`: Middleware for parsing incoming request bodies.

## Project Structure

The project is organized into three main directories, separating the concerns of each part of the application:

```
.
├── admin/      # React application for the admin panel
├── server/     # Node.js/Express backend server and API
└── user/       # React application for the user-facing site
```

## Getting Started

Follow these instructions to get the project up and running on your local machine for development and testing purposes.

### Prerequisites

*   **Node.js:** (v14.x or later recommended). You can download it here.
*   **npm** or **yarn:** Package managers for Node.js.
*   **MongoDB:** Make sure your MongoDB server instance is running. You can download it here.

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/FinalYearProject-TECH-FARM-main.git
    cd FinalYearProject-TECH-FARM-main
    ```

2.  **Install Backend Dependencies:**
    ```bash
    cd server
    npm install
    ```

3.  **Install Admin Panel Dependencies:**
    ```bash
    cd ../admin
    npm install
    ```

4.  **Install User App Dependencies:**
    ```bash
    cd ../user
    npm install
    ```

5.  **Database Configuration:**
    The backend connects to a MongoDB instance. The connection string is currently hardcoded in `server/main.js` to `mongodb://127.0.0.1:27017/final_year_tech_farm`. You can modify this string if your database is running on a different host or port.

### Running the Application

You will need to run three separate processes in three different terminals from the project's root directory.

1.  **Start the Backend Server:**
    ```bash
    cd server
    node main.js
    ```
    The server will start and listen on `http://localhost:1137`.

2.  **Start the Admin Panel:**
    ```bash
    cd admin
    npm start
    ```
    The admin panel will open in your browser, typically at `http://localhost:3000`.

3.  **Start the User Application:**
    ```bash
    cd user
    npm start
    ```
    The user-facing application will open in your browser, typically at `http://localhost:3001`.

### Accessing the Application

*   **Admin Panel:** Navigate to the URL for the admin panel (e.g., `http://localhost:3000`).
    *   **Admin Email:** `admin1@123.com`
    *   **Admin Password:** `Admin@123`
*   **User Site:** Navigate to the URL for the user application (e.g., `http://localhost:3001`). You can register a new user or use an existing one.

import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';

// Layout and Dashboard
import DashboardLayout from './pages/DashboardLayout';
import Dashboard from './pages/Dashboard';
import ManageUsers from './pages/ManageUsers';
// Management Pages
import { default as ManageAgriculture } from './pages/manage_agriculture';
import { default as ManageFruit } from './pages/manage_fruit';
import { default as ManageVegetable } from './pages/manage_vegetable';
import { default as ManageGardening } from './pages/manage_gardening';
import { default as ManageFertilizer } from './pages/manage_fertilizer';
import { default as ManageDisease } from './pages/manage_disease';
import { default as ManageProduct } from './pages/manage_product';
import { default as ManageEquipment } from './pages/manage_equipment';
import { default as ManageScheme } from './pages/manage_scheme';
import { default as ManageSubside } from './pages/manage_subside';

// Other Pages
import Profile from './pages/profile';
import Payment from './pages/payment';
import Review from './pages/review';
import Support from './pages/support';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';



function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Protected routes wrapped by DashboardLayout */}
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Management Routes */}
            <Route path='/Manage_agriculture' element={<ManageAgriculture />} />
            <Route path='/Manage_fruit' element={<ManageFruit />} />
            <Route path='/Manage_vegetable' element={<ManageVegetable />} />
            <Route path='/Manage_gardening' element={<ManageGardening />} />
            <Route path='/Manage_fertilizer' element={<ManageFertilizer />} />
            <Route path='/Manage_disease' element={<ManageDisease />} />
            <Route path='/Manage_product' element={<ManageProduct />} />
            <Route path='/Manage_equipment' element={<ManageEquipment />} />
            <Route path='/Manage_scheme' element={<ManageScheme />} />
            <Route path='/Manage_subside' element={<ManageSubside />} />
            <Route path="/Manage_users" element={<ManageUsers />} />      
            {/* Other Routes */}
            <Route path='/Profile' element={<Profile />} />
            <Route path='/Payment' element={<Payment />} />
            <Route path='/Review' element={<Review />} />
            <Route path='/Support' element={<Support />} />
          </Route>
        </Routes>
      </Router>
    </div>
  );
}
export default App;

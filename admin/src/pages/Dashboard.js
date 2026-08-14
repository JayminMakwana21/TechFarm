import React, { useState, useEffect } from 'react';
import Axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './style/Dashboard.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    vegetables: 0,
    agriculture: 0,
    revenue: 0,
    fruits: 0,
    gardening: 0,
    fertilizer: 0,
    equipment: 0,
    schemes: 0,
    diseases: 0,
    subsides: 0,
  });

  const [lowStockItems, setLowStockItems] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [salesData, setSalesData] = useState({
    labels: [],
    datasets: []
  });
  const [categoryData, setCategoryData] = useState({
    labels: [],
    datasets: []
  });

  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
    fetchSalesData();
    fetchLowStockItems();
  }, []);

  useEffect(() => {
    // This effect will run when `stats` state is updated, ensuring the category chart has correct data.
    if (stats.products > 0 || stats.vegetables > 0 || stats.agriculture > 0 || stats.fruits > 0 || stats.gardening > 0 || stats.fertilizer > 0 || stats.equipment > 0 || stats.schemes > 0 || stats.diseases > 0 || stats.subsides > 0) {
        fetchCategoryData();
    }
  }, [stats]);

  const fetchStats = async () => {
    try {
      const [
        products, vegetables, agriculture, fruits, gardening, fertilizer, 
        equipment, schemes, diseases, subsides, payments
      ] = await Promise.all([
        Axios.get('http://localhost:1137/api/product_fetch'),
        Axios.get('http://localhost:1137/api/vegetable_fetch'),
        Axios.get('http://localhost:1137/api/agriculture_fetch'),
        Axios.get('http://localhost:1137/api/fruit_fetch'),
        Axios.get('http://localhost:1137/api/gardening_fetch'),
        Axios.get('http://localhost:1137/api/fertilizer_fetch'),
        Axios.get('http://localhost:1137/api/equipment_fetch'),
        Axios.get('http://localhost:1137/api/scheme_fetch'),
        Axios.get('http://localhost:1137/api/disease_fetch'),
        Axios.get('http://localhost:1137/api/subside_fetch'),
        Axios.get('http://localhost:1137/api/payment_info')
      ]);

      const totalRevenue = payments.data.reduce((total, payment) => {
        return total + (parseFloat(payment.price_of_product) || 0);
      }, 0);

      setStats({
        products: products.data.length,
        vegetables: vegetables.data.length,
        agriculture: agriculture.data.length,
        fruits: fruits.data.length,
        gardening: gardening.data.length,
        fertilizer: fertilizer.data.length,
        equipment: equipment.data.length,
        schemes: schemes.data.length,
        diseases: diseases.data.length,
        subsides: subsides.data.length,
        revenue: totalRevenue
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const formatTimeAgo = (date) => {
    if (!date) return '';
    const now = new Date();
    const seconds = Math.floor((now - new Date(date)) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";

    return Math.floor(seconds) + " seconds ago";
  };

  const fetchRecentActivity = async () => {
    try {
      const endpoints = [
        { url: 'http://localhost:1137/api/product_fetch', type: 'Product' },
        { url: 'http://localhost:1137/api/vegetable_fetch', type: 'Vegetable' },
        { url: 'http://localhost:1137/api/agriculture_fetch', type: 'Agriculture Item' },
        { url: 'http://localhost:1137/api/fruit_fetch', type: 'Fruit' },
        { url: 'http://localhost:1137/api/gardening_fetch', type: 'Gardening Item' },
        { url: 'http://localhost:1137/api/fertilizer_fetch', type: 'Fertilizer' },
        { url: 'http://localhost:1137/api/equipment_fetch', type: 'Equipment' },
        { url: 'http://localhost:1137/api/scheme_fetch', type: 'Scheme' },
        { url: 'http://localhost:1137/api/disease_fetch', type: 'Disease Info' },
        { url: 'http://localhost:1137/api/subside_fetch', type: 'Subside' },
      ];

      const responses = await Promise.all(endpoints.map(e => Axios.get(e.url)));
      
      let allItems = [];
      responses.forEach((res, index) => {
        const items = res.data.map(item => ({ ...item, categoryType: endpoints[index].type }));
        allItems = [...allItems, ...items];
      });

      const parseDate = (dateString) => {
        if (!dateString || typeof dateString !== 'string') return null;
        const parts = dateString.split('/');
        if (parts.length !== 3) return null;
        return new Date(parts[2], parts[1] - 1, parts[0]);
      };

      const sortedItems = allItems
        .map(item => ({ ...item, parsedDate: parseDate(item.post_upload_date) }))
        .filter(item => item.parsedDate)
        .sort((a, b) => b.parsedDate - a.parsedDate);

      const recentActivities = sortedItems.slice(0, 5).map(item => ({
        _id: item._id,
        type: 'upload',
        description: `New ${item.categoryType.toLowerCase()} "${item.post_title}" was added.`,
        time: formatTimeAgo(item.parsedDate),
      }));

      setRecentActivity(recentActivities);
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      setRecentActivity([]);
    }
  };

  const fetchLowStockItems = async () => {
    try {
      const [productsRes, equipmentRes] = await Promise.all([
        Axios.get('http://localhost:1137/api/product_fetch'),
        Axios.get('http://localhost:1137/api/equipment_fetch')
      ]);

      const lowStockThreshold = 10;

      const lowProducts = productsRes.data
        .filter(p => p.post_quantity < lowStockThreshold)
        .map(p => ({ ...p, type: 'Product' }));

      const lowEquipment = equipmentRes.data
        .filter(e => e.post_quantity < lowStockThreshold)
        .map(e => ({ ...e, type: 'Equipment' }));

      setLowStockItems([...lowProducts, ...lowEquipment]);
    } catch (error) {
      console.error('Error fetching low stock items:', error);
    }
  };

  const fetchSalesData = async () => {
    try {
      const response = await Axios.get('http://localhost:1137/api/payment_info');
      const payments = response.data;

      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const salesByMonth = {};

      payments.forEach(payment => {
        const dateParts = payment.purchase_date.split('/');
        if (dateParts.length !== 3) return;

        const month = parseInt(dateParts[1], 10) - 1;
        const year = parseInt(dateParts[2], 10);

        if (isNaN(month) || isNaN(year)) return;

        const key = `${year}-${month}`;
        const price = parseFloat(payment.price_of_product) || 0;

        if (salesByMonth[key]) {
          salesByMonth[key] += price;
        } else {
          salesByMonth[key] = price;
        }
      });

      const today = new Date();
      const chartLabels = [];
      const chartData = [];

      for (let i = 5; i >= 0; i--) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const year = date.getFullYear();
        const month = date.getMonth();
        const key = `${year}-${month}`;
        
        chartLabels.push(`${monthNames[month]} '${String(year).slice(-2)}`);
        chartData.push(salesByMonth[key] || 0);
      }

      setSalesData({
        labels: chartLabels,
        datasets: [{
          label: 'Sales Revenue',
          data: chartData,
          borderColor: '#3182ce',
          backgroundColor: 'rgba(49, 130, 206, 0.1)',
          fill: true,
          tension: 0.4
        }]
      });
    } catch (error) {
      console.error('Error fetching or processing sales data:', error);
      // Optional: You could set empty data or a message here if the API fails
    }
  };

  const fetchCategoryData = async () => {
    try {
      setCategoryData({
        labels: [
          'Products', 'Vegetables', 'Agriculture', 'Fruits', 'Gardening', 
          'Fertilizers', 'Equipment', 'Schemes', 'Diseases', 'Subsides'
        ],
        datasets: [{
          label: 'Items by Category',
          data: [
            stats.products, stats.vegetables, stats.agriculture, stats.fruits,
            stats.gardening, stats.fertilizer, stats.equipment, stats.schemes,
            stats.diseases, stats.subsides
          ],
          backgroundColor: [
            'rgba(54, 162, 235, 0.6)', // Blue
            'rgba(75, 192, 192, 0.6)', // Green
            'rgba(255, 159, 64, 0.6)', // Orange
            'rgba(255, 99, 132, 0.6)',  // Red
            'rgba(153, 102, 255, 0.6)',// Purple
            'rgba(255, 206, 86, 0.6)',  // Yellow
            'rgba(75, 85, 99, 0.6)',    // Gray
            'rgba(239, 68, 68, 0.6)',   // Red-500
            'rgba(34, 197, 94, 0.6)',  // Green-500
            'rgba(168, 85, 247, 0.6)'  // Purple-500
          ],
          borderWidth: 1
        }]
      });
    } catch (error) {
      console.error('Error fetching category data:', error);
    }
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(value);
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'upload':
        return '⬆️';
      case 'edit':
        return '✏️';
      case 'delete':
        return '🗑️';
      default:
        return '📝';
    }
  };

  return (
    <div className="dashboard-container">
      <div className="stats-grid">
        <div className="stat-card products-stat">
          <div className="stat-header">
            <h3 className="stat-title">Total Products</h3>
            <div className="stat-icon">📦</div>
          </div>
          <p className="stat-value">{stats.products}</p>
          <div className="stat-change positive-change">
            <span>↑</span>
            <span>12% from last month</span>
          </div>
        </div>

        <div className="stat-card vegetables-stat">
          <div className="stat-header">
            <h3 className="stat-title">Total Vegetables</h3>
            <div className="stat-icon">🥕</div>
          </div>
          <p className="stat-value">{stats.vegetables}</p>
          <div className="stat-change positive-change">
            <span>↑</span>
            <span>8% from last month</span>
          </div>
        </div>

        <div className="stat-card agriculture-stat">
          <div className="stat-header">
            <h3 className="stat-title">Agriculture Items</h3>
            <div className="stat-icon">🌾</div>
          </div>
          <p className="stat-value">{stats.agriculture}</p>
          <div className="stat-change positive-change">
            <span>↑</span>
            <span>15% from last month</span>
          </div>
        </div>

        <div className="stat-card revenue-stat">
          <div className="stat-header">
            <h3 className="stat-title">Total Revenue</h3>
            <div className="stat-icon">₹</div>
          </div>
          <p className="stat-value">{formatCurrency(stats.revenue)}</p>
          <div className="stat-change positive-change">
            <span>↑</span>
            <span>20% from last month</span>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Sales Overview</h3>
          </div>
          <Line 
            data={salesData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top',
                },
                title: {
                  display: false
                }
              }
            }}
          />
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Items by Category</h3>
          </div>
          <Bar 
            data={categoryData}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top',
                },
                title: {
                  display: false
                }
              }
            }}
          />
        </div>
      </div>

      <div className="additional-widgets-grid">
        <div className="widget-card low-stock-card">
          <div className="widget-header">
            <h3 className="widget-title">Low Stock Alerts</h3>
            <span className="widget-icon">⚠️</span>
          </div>
          <div className="low-stock-list">
            {lowStockItems.length > 0 ? (
              lowStockItems.map(item => (
                <div key={item._id} className="low-stock-item">
                  <span className="item-name">{item.post_title} ({item.type})</span>
                  <span className="item-quantity">
                    Only {item.post_quantity} left
                  </span>
                </div>
              ))
            ) : (
              <div className="no-alerts">
                <p>👍 All items are well-stocked.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="recent-activity">
        <div className="activity-header">
          <h3 className="activity-title">Recent Activity</h3>
        </div>
        <div className="activity-list">
          {recentActivity.length > 0 ? ( recentActivity.map((activity, index) => (
              <div key={activity._id || index} className={`activity-item ${activity.type}-activity`}>
                <div className="activity-icon">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="activity-content">
                  <p className="activity-text">{activity.description}</p>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))) : (
            <div className="no-activity">
              <p>No recent activity to display.</p>
            </div>
          )
        }
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

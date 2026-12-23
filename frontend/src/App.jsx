import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from 'axios';
import './App.css';
import DashboardLayout from "./components/DashboardLayout";
import DashboardOverview from "./pages/dashboard/DashboardOverview"; // Your default route overview
import CreateExpense from "./pages/dashboard/CreateExpense";
import Budget from "./pages/dashboard/Budget";
import Profile from "./pages/dashboard/Profile";
import Billing from "./pages/dashboard/Billing";
import Settings from "./pages/dashboard/Settings";
import Help from "./pages/dashboard/Help";
import AllExpenses from "./pages/dashboard/AllExpenses";
import Login from "./pages/Login";
import Register from "./pages/Register";


function ProtectedRoute() {
  const token = localStorage.getItem("authToken");

  // If no token exists, immediately kick the user back to Login
  if (!token) {
    return <Navigate to="/" replace />;
  }
  // Otherwise, allow them to view the dashboard routes
  return <Outlet />;
 }

function App() {
  const [savedBudget , setSavedBudget] = useState(0);
  const [allExpense, setAllExpense] = useState([]);
  const [notification, setNotification] = useState("");
  const [inputData, setInputData] = useState({
    description: "",
    amount: "", 
    category: "",
    date: new Date()
  });
  const [currentUser, setCurrentUser] = useState(()=>{
    return JSON.parse(localStorage.getItem("currentUser"));
  })


  function handleChange(e) {
    const { name, value } = e.target;
    setInputData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  }

  function showToast(message) {
    setNotification(message);
    setTimeout(() => setNotification(""), 3000);
  }

  function handleDateChange(selectedDate) {
    setInputData((prevData) => ({
      ...prevData,
      date: selectedDate
    }));
  }

  async function getAllExpenses(userIdFromArgument) {
    let targetId = userIdFromArgument;
    if (!targetId) {
      const savedUser = localStorage.getItem("currentUser");
      if (savedUser) {
        const userObject = JSON.parse(savedUser);
        targetId = userObject.id || userObject.user_id;
      }
    }
    if (!targetId) return;
    
    try {
      const response = await axios.get(`http://localhost:3000/api/expenses/user/${targetId}`);
      setAllExpense(response.data);
    } catch(error) {
      console.error("Failed to load Expenses from database", error);
    }
  }
  

  function handleAddNewExpense(savedExpense) {
    setAllExpense((prevExpense) => [savedExpense, ...prevExpense]);
  }

  function handleUpdateExpenseList(updatedExpense) {
    setAllExpense((prevExpense) => 
      prevExpense.map((item) => item.id === updatedExpense.id ? updatedExpense : item)
    );
  }

  async function deleteExpense(id) {
    const userConfirmed = window.confirm("Are you sure you want to delete this expense?");
    if(!userConfirmed) return;

    try {
      await axios.delete(`http://localhost:3000/api/expenses/${id}`);
      setAllExpense((prevExpense) => prevExpense.filter((item) => item.id !== id));
      setTimeout(() => alert("Item deleted successfully"), 100); 
    } catch(error) {
      console.error(error.message);
      alert("Failed to delete the item. Please try again.");
    } 
  }

  // Pack up state and handler operations into a clean bundle for useOutletContext()
  const contextData = {
    allExpense,
    inputData,
    setInputData,
    handleChange,
    handleDateChange,
    handleAddNewExpense,
    handleUpdateExpenseList,
    showToast,
    deleteExpense,
    getAllExpenses,
    setAllExpense,
    savedBudget,
    setSavedBudget,
    currentUser,
    setCurrentUser
  };

  return (

    <BrowserRouter>
      <Routes>
        {/* Public Auth Pages */}
        <Route path="/" element={<Login setCurrentUser={setCurrentUser} />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route 
            path="/dashboard" 
            element={<DashboardLayout notification={notification} contextData={contextData} />}
          >
            {/* Index Route handles the default root endpoint: /dashboard */}
            <Route index element={<DashboardOverview />} />
            
            {/* Form Routing endpoints: /dashboard/create-expense */}
            <Route path="budget" element={<Budget />} />
            <Route path="profile" element={<Profile />} />
            <Route path="billing" element={<Billing />} />
            <Route path="settings" element={<Settings />} />
            <Route path="help" element={<Help />} />
            <Route path="all-expenses" element={<AllExpenses />} />
            <Route path="create-expense" element={<CreateExpense />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;









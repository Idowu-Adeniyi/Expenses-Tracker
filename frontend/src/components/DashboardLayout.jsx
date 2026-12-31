import React from "react";
import {useEffect, useState} from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { getMonthlySpentSoFar } from "/src/utils/calculateStats.js";
import { formatCurrency } from "/src/utils/formatCurrency.js";
import Header from "./Header";
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import HelpOutlinedIcon from '@mui/icons-material/HelpOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import AddCardOutlinedIcon from '@mui/icons-material/AddCardOutlined';
import ManageHistoryOutlinedIcon from '@mui/icons-material/ManageHistoryOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';

function DashboardLayout({ notification, contextData }) {
  const [errorMessage, setErrorMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
  const savedToken = localStorage.getItem("authToken");
  const savedUser = localStorage.getItem("currentUser");

  if (savedToken && savedUser) {
    const userObject = JSON.parse(savedUser);
    const id = userObject.id || userObject.user_id;
    console.log("User object:", userObject, "Extracted ID:", id); 
    contextData.getAllExpenses(id); 
  }

  //GET Saved Budget from the database on pageLoad
  async function fetchBudget(){
    const userObject = JSON.parse(savedUser);
    const userId = userObject.id;
    try {
      const response = await fetch(`http://localhost:3000/api/users/${userId}/budget`);

      const data = await response.json();

      if(!response.ok){
        throw new Error(data.message || "Failed to get budget");
      }
     
      contextData.setSavedBudget(Number(data.monthly_budget));
      console.log(data.monthly_budget)

    }catch(error){
      console.error(error.message);
    }
  }

fetchBudget()

}, []);


  const navigate = useNavigate();
  function handleNewExpenseClick() {
    contextData.setInputData({
      description: "",
      amount: "",
      category: "",
      date: new Date()
    });
  }

    function handleLogout(){
      localStorage.removeItem("authToken");
      localStorage.removeItem("currentUser");
      contextData.setAllExpense([]);
      contextData.setSavedBudget(0);
      contextData.setCurrentUser(null);
      navigate("/",{ replace: true });
    }

    const budget = Number(contextData.savedBudget) || 0;
    const spentSoFar = getMonthlySpentSoFar(contextData.allExpense);
    const remainingBudget = budget - spentSoFar;

    const remainingPercent =
      budget > 0
        ? Math.max(0, Math.min(100, Math.round((remainingBudget / budget) * 100)))
        : 0;


        
    const percentageUsed = budget > 0 ? Math.round((spentSoFar / budget) * 100) : 0;
    const isOverBudget = budget > 0 && spentSoFar > budget;
    const isNearBudget = budget > 0 && !isOverBudget && percentageUsed >= 90;
    const hasAlert = isOverBudget || isNearBudget;

    

  return (
    <div className="app-wrapper">
      <Header onLogout={handleLogout} allExpense={contextData.allExpense} savedBudget={contextData.savedBudget} currentUser={contextData.currentUser} searchQuery={searchQuery}  setSearchQuery={setSearchQuery}/>
      <section className="dashboard-top-panel">
    
        {/* Right or Bottom: Your Navigation Links */}
        <nav className="action-links">
          <div className="overview-allexpense">
            <NavLink to="/dashboard" end>
              Overview
            </NavLink>
            <NavLink to="/dashboard/all-expenses">
              All Expenses
            </NavLink>
            |
            <div className="budget-meter">
              <span className="budget-text">Remaining Budget: </span>
              <progress value={remainingPercent} max={100} className="budget-progress"> 
              </progress> <span className="budget-percent">{remainingPercent}%</span>
            </div>
          </div>
          <NavLink to="/dashboard/create-expense" onClick={handleNewExpenseClick} className="new-expense-btn">
            <AddOutlinedIcon/> New Expense
          </NavLink>
        </nav>
      </section>
      <div className="aside-main-wrapper">
            <aside>
                <NavLink to="/dashboard" end className="nav-icon" title="Dashboard" >
                  <DashboardOutlinedIcon className="icon" /> Dashboard
                </NavLink>
                <NavLink to="/dashboard/budget" className="nav-icon budget-link" title="Budget">
                  <ManageHistoryOutlinedIcon className="icon"/> Budget
                  {hasAlert && <span className="warning-alert">Alert!</span>}
                </NavLink>
                <NavLink to="/dashboard/profile" className="nav-icon" title="Profile">
                  <ManageAccountsOutlinedIcon className="icon"/> Profile Settings
                </NavLink>
                <NavLink to="/dashboard/billing" className="nav-icon" title="Payment">
                  <AddCardOutlinedIcon className="icon"/> Billing
                </NavLink>
                
                <div className="aside-footer">
                  <hr/>
                <NavLink to="/dashboard/settings" className="nav-icon" title="Settings">
                  <SettingsOutlinedIcon className="icon"/> Account Settings
                </NavLink>
                <NavLink to="/dashboard/help" className="nav-icon" title="Help">
                  <HelpOutlinedIcon className="icon"/> Help
                </NavLink>
               
                <button type="button" className="nav-icon logout-btn" onClick={handleLogout} title="Logout">
                  <LogoutOutlinedIcon className="icon"/> Logout
                </button>
                </div>
            </aside>
            <main className="dashboard-content">
                <Outlet context={{...contextData, searchQuery, setSearchQuery, spentSoFar, remainingBudget, remainingPercent}} />
            </main>
      </div>

      {notification && (
        <div className="toast-notification">
          {notification}
        </div>
      )}
    </div>
  );
}

export default DashboardLayout;

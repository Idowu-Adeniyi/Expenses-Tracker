import React from "react";
import { useOutletContext, Link } from "react-router-dom";
import {getTotalExpenses, getTopSpendingCategory, getSpendingSummary, getMonthlySpentSoFar} from "/src/utils/calculateStats.js";
import {formatCurrency} from "/src/utils/formatCurrency.js";
import ExpenseTable from "./ExpenseTable";
import MonetizationOnOutlinedIcon from '@mui/icons-material/MonetizationOnOutlined';
import SafetyCheckOutlinedIcon from '@mui/icons-material/SafetyCheckOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import StarRateOutlinedIcon from '@mui/icons-material/StarRateOutlined';


function DashboardOverview() {
  const { allExpense, savedBudget, remainingBudget, remainingPercent } = useOutletContext();
  const totalExpenses = getTotalExpenses(allExpense);
  const spentSoFar = getMonthlySpentSoFar(allExpense);
  
  const topSpending = getTopSpendingCategory(allExpense);
  const summary = getSpendingSummary(allExpense);

  const percentageUsed = savedBudget > 0 ? Math.round((spentSoFar / savedBudget) * 100) : 0;


  const user = localStorage.getItem("currentUser");
  const loggedInUser = JSON.parse(user)
  console.log(loggedInUser.username);

  return (
    <div className="overview-container">
      <h2 className="dashboard-heading-text">Dashboard Overview</h2>
      <p>Welcome back <strong>{loggedInUser.username}</strong>! Select an option or view your recent activity here.</p>
     <div className="analytic-card-container">

         <div className="analytic-card card-1">
           <p className="analytic-text"><MonetizationOnOutlinedIcon className="analytic-icon"/> Total Expenses</p>
           <p className="analytic-value">{formatCurrency(totalExpenses)}</p>
         </div>

         <div className="analytic-card card-2">
           <p className="analytic-text"><SafetyCheckOutlinedIcon className="analytic-icon" />Remaining Budget</p>
           <p className="analytic-value">{formatCurrency(remainingBudget)}</p>
           <p className="top-cat-spend-text">Percentage Used: <span className="top-cat-spend">{percentageUsed}%</span></p>
         </div>
         
          <div className="analytic-card card-4">
           <p className="analytic-text"><StarRateOutlinedIcon className="analytic-icon" />Top Spending Category</p>
           <p className="analytic-value">{topSpending.topCategory}</p>
           <p className="top-cat-spend-text">{topSpending.topCategory}: <span className="top-cat-spend">{formatCurrency(topSpending.highestAmount)}</span></p>
         </div>
         <div className="analytic-card card-3">
             <p className="analytic-text"><TrendingUpOutlinedIcon className="analytic-icon" />Spending Summary</p>
           <div className="analytic-text-container">
           <p className="top-cat-spend-text">Today: <span className="top-cat-spend">{formatCurrency(summary.todayTotal)}</span></p>
           <p className="top-cat-spend-text">This Week: <span className="top-cat-spend">{formatCurrency(summary.weekTotal)}</span></p>
           <p className="top-cat-spend-text">This Month: <span className="top-cat-spend">{formatCurrency(summary.monthTotal)}</span></p>
           </div>
         </div>
     </div>
     <div className="recent-expenses-section list-items">
        <ExpenseTable 
          expenses={allExpense.slice(0, 4)} 
          title="Recent Expenses"
          titleText = "" 
          showActions={false} 
        />
      </div>
      <div className="view-all-expenses">
        <Link to="/dashboard/all-expenses">View All Expenses →</Link>
      </div>
    </div>
  );
}

export default DashboardOverview;

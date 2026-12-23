import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { formatCurrency } from "/src/utils/formatCurrency.js";
import { getMonthlySpentSoFar } from "/src/utils/calculateStats.js";
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import AssistantOutlinedIcon from '@mui/icons-material/AssistantOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";


function Header({currentUser, onLogout, allExpense = [], savedBudget = 0 }) {
  const [showMenu, setShowMenu] = useState(false);
  const [showNotificationMssg, setShowNotificationMssg] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const user = localStorage.getItem("currentUser");
  const loggedInUser = JSON.parse(user);

  const spentSoFar = getMonthlySpentSoFar(allExpense);
  const percentageUsed = savedBudget > 0 ? Math.round((spentSoFar / savedBudget) * 100) : 0;

  const isOverBudget = savedBudget > 0 && spentSoFar > savedBudget;
  const isNearBudget = savedBudget > 0 && !isOverBudget && percentageUsed >= 90;
  const overBudgetAmount = spentSoFar - savedBudget;
  const hasAlert = isOverBudget || isNearBudget;

  const navigate = useNavigate();

  function handleProfileMenu() {
    setErrorMessage("");
    setShowNotificationMssg(false);
    setShowMenu(!showMenu);
  }

  function handleNotificationMssg() {
    setShowMenu(false);
    setShowNotificationMssg(!showNotificationMssg);
  }

  return (
    <div className="header-container">
      <header className="header-bar">
        <div className="left-content dashboard-container">
          <h2 className="logo-dashboard">
            Expen$e<span className="logo-text logo-text-dashboard">Tracker</span>
          </h2>
        </div>
      </header>

      <div className="search-container">
        <SearchOutlinedIcon className="search-icon" />
        <input placeholder="Search..." className="search" />
      </div>

      {errorMessage && <p style={{ color: "red" }}>{errorMessage}</p>}

      {showNotificationMssg && (
        <div className="notification-wrapper">
          {isOverBudget ? (
            <p style={{ color: "red", fontWeight: "bold", margin: 0 }}>
              ⚠️ You are over budget by {formatCurrency(overBudgetAmount)}
            </p>
          ) : isNearBudget ? (
            <p style={{ color: "#e65100", fontWeight: "bold", margin: 0 }}>
               You are getting close to your budget ({percentageUsed}% used).
            </p>
          ) : (
            <p style={{ color: "#333", margin: 0 }}>
              You're on track! No budget alerts.
            </p>
          )}
        </div>
      )}

      <div className="header-btn">
        <NotificationsOutlinedIcon
          className="header-icon bell-icon"
          onClick={handleNotificationMssg}
        />

        {hasAlert && <span className="notification-alert"></span>}

        <AssistantOutlinedIcon className="header-icon" />

        <div className="avatar-container">
          <button type="button" className="avatar-profile" onClick={handleProfileMenu}> 
            {currentUser?.avatar_url ? ( 
              <img src={currentUser.avatar_url} alt="Profile" />
               ) : currentUser?.first_name ? ( 
            <span>{currentUser?.first_name?.charAt(0)} {currentUser?.last_name?.charAt(0)}</span> 
               ) : (
                <PersonOutlineOutlinedIcon />
            )}
             </button>

          {showMenu ? (
            <div className="profile-menu">
              <strong>{loggedInUser?.username}</strong>
              <hr />
              <NavLink
                to="/dashboard/profile"
                className="nav-icon"
                title="Profile"
                onClick={() => setShowMenu(false)}
              >
                <ManageAccountsOutlinedIcon className="icon" /> Profile
              </NavLink>
              <button
                type="button"
                className="nav-icon logout-btn-showMenu"
                onClick={onLogout}
                title="Logout"
              >
                <LogoutOutlinedIcon className="icon" /> Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default Header;


import React, { useState } from "react";
import { NavLink, useNavigate, Link, useLocation } from "react-router-dom";
import { formatCurrency } from "/src/utils/formatCurrency.js";
import { getMonthlySpentSoFar } from "/src/utils/calculateStats.js";
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import AssistantOutlinedIcon from '@mui/icons-material/AssistantOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";


function Header({currentUser, onLogout, allExpense = [], savedBudget = 0, searchQuery, setSearchQuery }) {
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
  const filteredExpenses = allExpense.filter((item)=>{
    const query = searchQuery.toLowerCase().trim();
    //if the search box is empty show everything
    if(!query) return true;
    // Chek if any of these fields match what the user typed 
    const matchesDescription = item.description?.toLowerCase().includes(query);
    const matchesAmount = item.amount?.toString().includes(query);
    const matchesCategory = item.category?.toLowerCase().includes(query);
    const matchesDate = item.date?.includes(query);

    return matchesDescription || matchesCategory || matchesAmount || matchesDate;
  });

  //Grab only the first 3 matches of the query for header preview
    const previewResults = filteredExpenses.slice(0, 3);
    const location = useLocation();
    const isOnAllExpensesPage = location.pathname === "/dashboard/all-expenses";

   function handleOnchange(e){
    setSearchQuery(e.target.value);
    console.log(searchQuery)
  }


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
          <Link to="/dashboard" style={{textDecoration:"none"}}>
            <h2 className="logo-dashboard">
                Expen$e<span className="logo-text logo-text-dashboard">Tracker</span>
            </h2>
          </Link>
        </div>
      </header>

      <div className="search-container" style={{ position: "relative" }}>
      <SearchOutlinedIcon className="search-icon" />
      <input
        placeholder="Search expenses..."
        className="search"
        name="searchBox"
        value={searchQuery}
        onChange={handleOnchange}
      />

      {searchQuery.trim() !== "" && !isOnAllExpensesPage && (
        <div className="search-dropdown">
          {previewResults.length > 0 ? (
            <>
              <ul>
                {previewResults.map((item) => (
                  <li key={item.id}>
                    <span>{item.description} ({item.category})</span>
                    <strong>${item.amount}</strong>
                  </li>
                ))}
              </ul>

              <Link to="/dashboard/all-expenses">
                View all results ({filteredExpenses.length})
              </Link>
            </>
          ) : (
            <p>No results found</p>
          )}
        </div>
      )}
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
              You're on track! No budget alert.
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


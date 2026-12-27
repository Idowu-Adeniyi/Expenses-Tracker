import React from "react";
import ExpenseTable from "./ExpenseTable";
import { useOutletContext } from "react-router-dom";
import {getTotalExpenses} from "/src/utils/calculateStats.js";
import {formatCurrency} from "/src/utils/formatCurrency.js";
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';

function AllExpenses() {
  const { allExpense, searchQuery, setSearchQuery } = useOutletContext();

   const filteredExpenses = allExpense.filter((item) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;

    return (
      item.description?.toLowerCase().includes(query) ||
      item.category?.toLowerCase().includes(query) ||
      item.amount?.toString().includes(query) ||
      item.date?.includes(query)
    );
  });

  const totalExpenses = getTotalExpenses(filteredExpenses);
  // const totalExpenses = getTotalExpenses(allExpense);

  return (
    <div className="list-items">
       {/* Search bar on the All Expenses page */}
      <div className="search-container-all" >
        <SearchOutlinedIcon className="search-icon" />
        <input
          type="text"
          placeholder="Search expenses..."
          className="search-all"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
     </div>
      <ExpenseTable expenses={filteredExpenses} title="All Expenses" showActions={true} />
      <div className="total-expense-footer">
        <p>
          Total Expenses:<strong>{formatCurrency(totalExpenses)}</strong>
        </p>
      </div>
    </div>
  );
}

export default AllExpenses;



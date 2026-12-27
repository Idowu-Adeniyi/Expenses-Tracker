import React from "react";
import {useState} from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import axios from "axios";
import {formatCurrency} from "/src/utils/formatCurrency.js";
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

// function ExpenseTable({ expenses = [], title = "All Expenses", showActions = true }) {
function ExpenseTable({ expenses = [],titleText = "View, filter by description, date, amount, category and manage all transactions.", title = "All Expenses", showActions = true }) {
  const { deleteExpense, setInputData } = useOutletContext();
  const navigate = useNavigate();

  async function triggerEditRoute(id) {
    try {
      const response = await axios.get(`http://localhost:3000/api/expenses/${id}`);
      const fetchedExpense = response.data;
      const cleanDate = fetchedExpense.date ? fetchedExpense.date.split("T")[0] : null;
      fetchedExpense.date = cleanDate ? new Date(`${cleanDate}T00:00:00`) : new Date();

      setInputData(fetchedExpense);
      navigate("/dashboard/create-expense");
    } catch (error) {
      console.error(error.message);
      alert("Failed to fetch expense details for editing");
    }
  }

  return (
    <>
    <h2 className="all-expense-title">{title}</h2>
      <p>{titleText}</p>
    <div className="expense-table-container">
      <div className="table-head">
        <p>Date</p>
        <p>Description</p>
        <p>Amount</p>
        <p>Category</p>
        {showActions && <p>Action</p>}
      </div>
       {expenses.length === 0 && <p className="no-expense">
        No Recent Expenses Recorded Yet!
        </p> }
      <ul>
        {expenses.map((item) => (
          <li key={item.id} className="list-data">
            <span className="row-data">
              {item.date ? item.date.split("T")[0] : ""}
            </span>
            <span className="row-data">{item.description}</span>
            <span className="row-data">{formatCurrency(item.amount)}</span>
            <span className="row-data">{item.category}</span>
            
            {showActions && (
              <div className="btn-action">
                <BorderColorOutlinedIcon
                  onClick={() => triggerEditRoute(item.id)}
                  className="btn-edit"
                />
                <DeleteOutlinedIcon
                  onClick={() => deleteExpense(item.id)}
                  className="btn-delete"
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
     </>
  );
}

export default ExpenseTable;

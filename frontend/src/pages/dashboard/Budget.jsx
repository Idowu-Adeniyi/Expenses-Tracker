import React from "react";
import {useState} from "react";
//import axios from 'axios';
import { useOutletContext } from "react-router-dom";
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';

function Budget(){
const user = localStorage.getItem("currentUser");
const loggedInUser = JSON.parse(user)
const userId = loggedInUser?.id;

const [budget, setBudget] = useState("");
const [errorMessage, setErrorMessage] = useState("");
const [successMessage, setSuccessMessage] = useState("");
async function handleSubmit(e){
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    try{
        const response = await fetch(`http://localhost:3000/api/users/${userId}/budget`,{
            method : "PATCH",
            headers :{"Content-Type": "application/json"},
            body : JSON.stringify({monthlyBudget: Number(budget)}),
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.message || "Failed to save budget to database");
        }
        // 1. Copy everything from loggedInUser (id, username), and replace ONLY monthly_budget with the new value from PostgreSQL            
        const updatedUser = {...loggedInUser, monthly_budget: data.monthly_budget};
        //2. Save that updated object back into localStorage under "currentUser"
        localStorage.setItem("currentUser", JSON.stringify(updatedUser));

        setBudget("");
        setSuccessMessage("Monthly budget saved successfully!") ;
        // setBudget(Number(data.monthly_budget));
        console.log(data);
    }catch(error){
        setErrorMessage(error.message || "Failed to save budget to database");
        console.error(error.message);
    }
}


// --- AXIOS VERSION (Reference) ---
// try {
//   const response = await axios.patch(`http://localhost:3000/api/users/${userId}/budget`, {
//     monthlyBudget: Number(budget),
//   });
//
//   setBudget(Number(response.data.monthly_budget));
// } catch (error) {
//   const msg = error.response?.data?.message || "Failed to save budget to database";
//   console.error(msg, error);
//   setErrorMessage(msg);
// }

    return(
        <>
            <h2 className="dashboard-heading-text">Monthly Budget</h2>
            <p>Set your monthly spending limit and track your remaining balance.</p>
            <div className="budget-container">
                <div className="budget-form">
                 <form onSubmit={handleSubmit} className="budget-form">
                        <label htmlFor="monthlyBudget">Set Monthly Budget:</label>
                        <input 
                            type="number" 
                            id="monthlyBudget" 
                            name="budget"
                            placeholder="e.g, 1000"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            required
                            className="form-input"
                        />
                        <button type="submit" className="btn-save-budget"><SaveOutlinedIcon/>Save Budget</button>
                        {successMessage && <p style={{color: "green"}}>{successMessage}</p>}
                        {errorMessage && <p style={{color: "red"}}>{errorMessage}</p>}
                 </form>   
                </div>
                <div className="budget-summary-details">
                    <h3 className="budget-heading">Budget Summary</h3>
                    <p>Total Budget Limit:<span className="budget-summary-heading"> $2,500.00</span></p>
                    <p>Spent So Far (Nov):<span className="budget-summary-heading"> $1,935.00</span></p>
                    <p>Safe Daily Spend (Rest of Month):<span className="budget-summary-heading">$141.25 / day</span></p>
                    <p>Top Category Impact:<span className="budget-summary-heading">  Entertainment ($170.00)</span></p>
                </div>
            </div>
        </>
    )
}

export default Budget;
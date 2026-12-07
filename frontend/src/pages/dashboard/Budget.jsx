import React from "react";
import {useState} from "react";
import { useOutletContext } from "react-router-dom";
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';

function Budget(){
const [budget, setBudget] = useState("");
function handleSubmit(e){
    e.preventDefault();
    console.log("budget saved")
}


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
                            id="montlyBudget" 
                            name="budget"
                            placeholder="e.g, 1000"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            // requiired
                            className="form-input"
                        />
                        <button type="submit" className="btn-save-budget"><SaveOutlinedIcon/>Save Budget</button>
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
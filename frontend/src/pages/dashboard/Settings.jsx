import React from "react";
import {useState} from "react";
import DeleteForeverOutlinedIcon from "@mui/icons-material/DeleteForeverOutlined"; import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";


function Settings(){
    const [confirmDelete, setConfirmDelete] = useState("");

    const user = localStorage.getItem("currentUser");
    const loggedInUser = JSON.parse(user);
    const userId = loggedInUser?.id;

    function handleDeleteAccount(){
        if(confirmDelete !== "DELETE") return;
        // Call your delete account API here, then clear localStorage & navigate to "/"
        console.log("Account Deleted Successfully")
    }

    return(
        <>
            <h2 className="dashboard-heading-text">Account Settings</h2>
            <p>Manage your account security and update your password</p>

            <div className="profile-container settings-container">
            <fieldset className="change-password-set">
                <legend>Change Password</legend>
                <input
                  type="password" 
                  className="form-input change-password-field"  name="current-password" 
                  placeholder="Enter current password"
                 />

                <input 
                  type="password" 
                  className="form-input change-password-field" 
                  name="new-password" 
                  placeholder="Enter new password"
                  />

                <input type="password" 
                  className="form-input change-password-field" name="confirm-password" 
                  placeholder="Confirm new password"
                  />
                <button 
                  type="button" 
                  className="btn-save-budget change-password-btn"
                  >
                <LockResetOutlinedIcon /> Update password
                </button>
            </fieldset>

            <fieldset className="delete-danger-zone">
                <legend>Delete Account</legend>
                <p>Confirm delete account by typing <strong style={{color:"red"}}>"DELETE"</strong> in the field below:
                </p>
                <p className="delete-warnnig-note">
                   <strong>Note:</strong>  Clicking Delete account will permanently remove your account, budget, and all recorded expenses. This action cannot be undone.
                </p>
                <input
                  type="text" 
                  name="confirm-delete-account" 
                  className="form-input delete-account-field" 
                  placeholder="Enter DELETE to cofirm"
                  onChange={(e)=> setConfirmDelete(e.target.value)}
                  />

                <button 
                  type="button" 
                  className="btn-save-budget delete-account-btn"
                  disabled={confirmDelete !== "DELETE"}
                  onClick={handleDeleteAccount}
                  >
                  <DeleteForeverOutlinedIcon /> Delete account
                </button>
            </fieldset>
            </div>
        </>
    )
}

export default Settings;
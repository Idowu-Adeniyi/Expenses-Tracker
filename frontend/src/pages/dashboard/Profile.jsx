import React from "react";
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';


function Profile(){
    return(
        <>
        <h2 className="dashboard-heading-text">My Profile</h2>
        <p>Manage your personal information and account details.</p>
         <div className="profile-container">
            <div className="profile-header">
            <h3><span className="profile-header-text">Username:</span> @sophia222</h3>
            <h3><span className="profile-header-text">Member Since: </span> Oct 12 2006</h3>
            <h3><span className="profile-header-text">Account Status:</span> Active</h3> 
            </div>
         
                <div className="profile-form">
                 <form>
                        <div className="profile-text-wrapper">
                            <p className="profile-txt">Profile Details:</p>
                        <span className="profile-cancel-btn"><CloseOutlinedIcon/> </span>
                        </div>
                        <input 
                            type="text" 
                            name="firstName"
                            placeholder= "First name"
                            className="form-input profile-form-input"
                            required
                        />
                        <input 
                            type="text" 
                            name="lastName"
                            placeholder= "Last name"
                            className="form-input profile-form-input"
                            required
                        />
                        <input 
                            type="text" 
                            name="email"
                            placeholder= "Email"
                            className="form-input profile-form-input"
                            required
                        />
                        <input 
                            type="tel" 
                            name="phone"
                            placeholder= "Phone (Optional)"
                            className="form-input profile-form-input"
                        />

                        <button type="submit" className="btn-save-budget profile-btn"><SaveOutlinedIcon/>Edit Profile </button>
                 </form>   
                </div>
                <div className="profile-avatar-circle-wrapper">
                    <div className="profile-avatar-circle">
                        <h3 className="profile-heading">John Doe</h3>
                    </div>
                     <div className="upload_photo-btn">
                            <AddAPhotoOutlinedIcon />
                    </div>
                    <div className="profile-username">
                        <h3><span className="profile-header-text profile-fullname">John Doe</span></h3>
                    </div>
                </div>
            </div>
        </>
    )
}

export default Profile;
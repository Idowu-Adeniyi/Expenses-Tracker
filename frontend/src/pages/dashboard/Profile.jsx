import React from "react";
import {useState, useEffect} from "react";
import {useNavigate, useParams} from "react-router-dom";
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";


 function Profile(){
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: ""
        // accountStatus: "active",
        // avatarUrl: ""
    });
    //const [isEditing, setIsEditing] = useState(false);
    const navigate = useNavigate();
    // const {userId} = useParams();

    useEffect(()=> {
        // Grab the authenticated token and user data from localStorage
        const user = localStorage.getItem("currentUser");
        const loggedInUser = JSON.parse(user)
        
        const userId = loggedInUser?.id;

        async function fetchProfile(){
        try{
           const response = await fetch(`http://localhost:3000/api/users/${userId}/profile`
           );
        
           const data = await response.json()
           console.log(data);

           if(!response.ok){
            throw new Error(data.message || "Failed to fetch User")
           }

           setFormData({
            firstName: data.first_name || "",
            lastName: data.last_name || "",
            email: data.email || "",
            phone: data.phone || "",
            // username: data.username || ""
            // accountStatus: account_status || "",
            // avatarUrl: avatar_url || "",
            // createdAt: created_at || ""
           })

        }catch(error){
            console.error(error.message)
        }
    }
        fetchProfile()
    },[])

    // Hangle change
    function handleChange(e){
        const {name, value} = e.target;
        setFormData((prevValue)=>{
            return{...prevValue, [name]: value}
        });
    }

    function cancelEditProfile(){
        setIsEditing(false);
        console.log("You have canceled edit profile");
    }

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
                            {isEditing && (
                                <button type="button" onClick={cancelEditProfile} className="profile-cancel-btn">   
                            <CloseOutlinedIcon/> 
                            </button>
                            )} 
                        </div>
                        <input 
                            type="text" 
                            name="firstName"
                            placeholder= "First name"
                            className="form-input profile-form-input"
                            value = {formData.firstName}
                            onChange = {handleChange}
                            disabled={!isEditing}
                            required
                        />
                        <input 
                            type="text" 
                            name="lastName"
                            placeholder= "Last name"
                            className="form-input profile-form-input"
                            value = {formData.lastName}
                            onChange = {handleChange}
                            disabled={!isEditing}
                            required
                        />
                        <input 
                            type="text" 
                            name="email"
                            placeholder= "Email"
                            className="form-input profile-form-input"
                            value = {formData.email}
                            onChange = {handleChange}
                            disabled={!isEditing}
                            required
                        />
                        <input 
                            type="tel" 
                            name="phone"
                            className="form-input profile-form-input"
                            placeholder= "Phone (Optional)"
                            value = {formData.phone}
                            onChange = {handleChange}
                            disabled={!isEditing}
                           
                        />
                        {!isEditing? ( 
                            <button type="button" onClick={()=> setIsEditing(true)} className="btn-save-budget profile-btn"><BorderColorOutlinedIcon/>Edit Profile </button>
                        ):(
                            <button type="submit" className="btn-save-budget profile-btn"><SaveOutlinedIcon/>Save Changes </button>
                        )}
                        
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
import React from "react";
import {useState, useEffect} from "react";
// import {useNavigate, useParams} from "react-router-dom";
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";


 function Profile(){
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [message, setMessage] = useState("");
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: ""
        // avatarUrl: ""
    });
    
    // const {userId} = useParams();

    // Grab the authenticated token and user data from localStorage
        const user = localStorage.getItem("currentUser");
        const loggedInUser = JSON.parse(user)
        const userId = loggedInUser?.id;

    useEffect(()=> {
        async function fetchProfile(){
        try{
           const response = await fetch(`http://localhost:3000/api/users/${userId}/profile`);
        
           const data = await response.json()
           console.log(data);

           if(!response.ok){
            throw new Error(data.message || "Failed to fetch User")
           }
           // Holds data from database
           setProfileData(data);

           setFormData({
            firstName: data.first_name || "",
            lastName: data.last_name || "",
            email: data.email || "",
            phone: data.phone || "",
            // avatarUrl: avatar_url || "",
           })

        }catch(error){
            console.error(error.message)
        }
    }
        fetchProfile()
    },[])

    // Handle submit
    async function handleSubmit(e){
        e.preventDefault();
        // Safe Data to database
        try{
            const response = await fetch(`http://localhost:3000/api/users/${userId}/profile`, {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(formData)
        })

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.message || "Failed to update profile")
        }
        //newly saved data
        setProfileData(data); 
        setIsEditing(false);
        setMessage( "Profile updated successfully!");

        setTimeout(()=>{
            setMessage("");
        }, 3000);

        }catch(error){
            console.error(error.message)
            setMessage(error.message);
        }
    }


    // Hangle change
    function handleChange(e){
        const {name, value} = e.target;
        setFormData((prevValue)=>{
            return{...prevValue, [name]: value}
        });
    }

    function cancelEditProfile(){
        // Restore form data
        setFormData({
            firstName: profileData?.first_name || "",
            lastName: profileData?.last_name || "",
            email: profileData?.email || "",
            phone: profileData?.phone || "",
        });
        setIsEditing(false);
        console.log("You have canceled edit profile");
    }
   
    return(
        <>
        <h2 className="dashboard-heading-text">My Profile</h2>
        <p>Manage your personal information and account details.</p>
        <div className="profile-container">
            <div className="profile-header">
                <h3><span className="profile-header-text">Username:</span> {profileData?.username}</h3>
                <h3><span className="profile-header-text">Member Since: </span> {profileData?.created_at && new Date(profileData.created_at).toDateString().slice(4)}</h3>
                <h3><span className="profile-header-text">Account Status:</span> {profileData?.account_status}</h3> 
            </div>
         
                <div className="profile-form">
                    {message && (
                        <p style={{padding: "0",margin: "0", color: message.includes("successfully") ? "green" : "red" }}>{message}</p>
                    )}
                 <form onSubmit={handleSubmit}>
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
                            <button type="button" onClick={(e)=> {
                                e.preventDefault()
                                setIsEditing(true)
                            }} 
                            className="btn-save-budget profile-btn"><BorderColorOutlinedIcon/>Edit Profile </button>
                        ):(
                            <button type="submit" className="btn-save-budget profile-btn"><SaveOutlinedIcon/>Save Changes </button>
                        )}
                        
                 </form>   
                </div>
                <div className="profile-avatar-circle-wrapper">
                    <div className="profile-avatar-circle">
                        <h3 className="profile-heading">{profileData?.first_name} {profileData?.last_name}</h3>
                    </div>
                    <div className="upload_photo-btn">
                            <AddAPhotoOutlinedIcon />
                    </div>
                    <div className="profile-username">
                        <h3><span className="profile-header-text profile-fullname">{profileData?.first_name} {profileData?.last_name}</span></h3>
                    </div>
                </div>
            </div>

      </>
   )
}


export default Profile;
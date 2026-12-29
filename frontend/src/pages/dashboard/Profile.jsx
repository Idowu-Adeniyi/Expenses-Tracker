import React from "react";
import {useState, useEffect} from "react";
import {useOutletContext} from "react-router-dom";
// import {useNavigate, useParams} from "react-router-dom";
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import BorderColorOutlinedIcon from "@mui/icons-material/BorderColorOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";


 function Profile(){
    const {currentUser, setCurrentUser} = useOutletContext();

    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [message, setMessage] = useState("");
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        avatarUrl: currentUser?.avatar_url || "" // loads my avatar instantly
    });
    
    // const {userId} = useParams();

    // Grab the authenticated token and user data from localStorage
        const user = localStorage.getItem("currentUser");
        const loggedInUser = JSON.parse(user)
        const userId = loggedInUser?.id;

    useEffect(()=> {
        if (!userId) return;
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
            avatarUrl: data.avatar_url || "",
           });

        }catch(error){
            if(error.message === "Failed to fetch"){
                setMessage("Cannot connect to the server. Please check your connection or try again later.")
            }else{
                console.error(error.message)
                setMessage(error.message);
            }  
        }
    }
        fetchProfile()
        
    },[userId])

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
        setCurrentUser(data); // Updates Header initials immediately
        localStorage.setItem("currentUser", JSON.stringify(data)); // Keeps initials on page request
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
        setFormData((prev) => ({
            ...prev,
            firstName: profileData?.first_name || "",
            lastName: profileData?.last_name || "",
            email: profileData?.email || "",
            phone: profileData?.phone || "",
        }));
        setIsEditing(false);
    }

    async function handleFileChange(e){
        const file = e.target.files[0];
        if(!file) return;

        const uploadData = new FormData();
        uploadData.append('avatar', file);

      try{
          const response = await fetch (`http://localhost:3000/api/users/${userId}/avatar`, {
            method: "PATCH",
            body: uploadData
        });

        const data = await response.json();
        
        if(!response.ok){
            throw new Error(data.message || "Failed to upload file")
        }
        
        setFormData((prev) => {
            return {...prev, avatarUrl: data.avatarUrl}
        })
        // Passing this to use on Heeader component
        const updatedUser = {...currentUser, avatar_url: data.avatarUrl};
        localStorage.setItem("currentUser", JSON.stringify(updatedUser));
        setCurrentUser(updatedUser); 
        
      }catch(error){
        console.error(error.message);
        setMessage(error.message);
      }
    }
   
    return(
        <>
        <h2 className="dashboard-heading-text">My Profile</h2>
        <p>Manage your personal information and account details.</p>
        <div className="profile-container">
            <div className="profile-header">
                <h3>Username:<span className="profile-header-text"> {profileData?.username}</span></h3>
                <h3>Member Since: <span className="profile-header-text"> {profileData?.created_at && new Date(profileData.created_at).toDateString().slice(4)}</span></h3>
                <h3>Account Status:<span className="profile-header-text"> {profileData?.account_status}</span></h3> 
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
                        {formData.avatarUrl ? (
                            <img src = {formData.avatarUrl} alt="Profile Image" className ="profile-avatar-img"
                            onError={()=> {
                                setFormData((prev)=>{
                                    return {...prev, avatarUrl: ""}
                                })  
                            }}
                             />
                        ) : profileData?.first_name? (
                            <h3 className="profile-heading">
                                {profileData?.first_name?.charAt(0)} {profileData?.last_name?.charAt(0)}</h3>
                        ) : (  
                            <PersonOutlineOutlinedIcon style={{fontSize: "3rem"}}/>     
                        )}
                    </div>

                    <label htmlFor="photo-upload" className="upload_photo-btn">
                            <AddAPhotoOutlinedIcon />
                    </label>
                    <input
                        id="photo-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        hidden
                    />

                    <div className="profile-username">
                        <h3><span className="profile-header-text profile-fullname">{profileData?.first_name} {profileData?.last_name}</span></h3>
                    </div>
                </div>
        </div>

      </>
   )
}
export default Profile;
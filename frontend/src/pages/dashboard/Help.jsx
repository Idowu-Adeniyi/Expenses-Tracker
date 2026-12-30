import React from "react";
import {useState} from "react";
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';

function Help(){
    const [contactFormData, setContactFormData] = useState({
        fullName: "",
        email: "", 
        message: ""
    });
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleOnChange(e){
        const {name, value} = e.target;
        setContactFormData((prevData)=>{
            return {...prevData, [name]:value}
        })
    }

    async function handleSubmit(e){
        e.preventDefault();
        setSuccessMessage("");
        setErrorMessage("");
        setIsSubmitting(true);

        try{
            const response = await fetch("http://localhost:3000/api/users/contact",{
                method: "POST",
                headers: {"Content-Type" : "application/json"},
                body: JSON.stringify(contactFormData),
            })

            const data = await response.json();

            if(!response.ok){
                throw new Error(data.message || "Message failed to send!")
            }
            // if succeed
            setSuccessMessage(data.message);
            setContactFormData({
                fullName: "",
                email: "", 
                message: ""
            });

            setTimeout(()=>{
             setSuccessMessage("");
            }, 3000);

        }catch(error){
            console.error(error.message);
            setErrorMessage(error.message)
        }finally {
            setIsSubmitting(false);
        }
    }


    return(
        <>
            <h2 className="dashboard-heading-text">Help & Support</h2>
            <p>Find answers to common questions or reach out for support.</p>
            <div className="profile-container">
                <div className="faq-section">
                    <h2 className="faq-heading">FAQs</h2>
                <details open={true}>
                    <summary>How do I set or update my monthly budget?</summary>
                        <p className="summary-paragraph">
                        Go to the Budget page in the sidebar, enter your monthly limit, and click Save.
                        </p>
                </details>
                <details>
                    <summary>How do I edit or delete an expense?</summary>
                        <p className="summary-paragraph">
                        Open the All Expenses page and click the pencil icon to edit or the trash icon to delete.
                        </p>
                </details>
                <details>
                    <summary>How is Safe Daily Spend calculated?</summary>
                        <p className="summary-paragraph">
                        It divides your remaining monthly budget by the number of days left in the current month.
                        </p>
                </details>
                <details name="faq">
                    <summary>How do I quickly find a specific expense?</summary>
                        <p className="summary-paragraph">
                            Use the search bar in the top header or on the All Expenses page to filter
                            transactions by description, category, amount, or date.
                        </p>
                </details>
                </div>
                <div className="contact-section">
                    <h2>Still Need Help?</h2>
                    <p className="fill-form-text">Fill out the form below or email us at:{" "}
                        <a
                            href="mailto:adeniyi.idowu50@gmail.com"
                            className="contact-us">
                            adeniyi.idowu50@gmail.com
                        </a>
                    </p>
                    <form className="contact-form" onSubmit={handleSubmit}>
                        <input
                         type="text"
                         className="form-input" 
                         placeholder="Enter full name" 
                         name="fullName" 
                         onChange={handleOnChange} 
                         value={contactFormData.fullName}
                         required
                         />
                        <input 
                         type="email"  
                         className="form-input" 
                         placeholder="Enter email" 
                         name="email" 
                         value={contactFormData.email}
                         onChange={handleOnChange} 
                         required
                         />
                        <textarea 
                         rows="5"  
                         className="form-input form-textarea" 
                         placeholder="Describe your issue or question..." name="message" 
                         value={contactFormData.message}
                         onChange={handleOnChange} 
                         required
                         />

                        <button type="submit" className="btn-save-budget btn-contact-us" disabled={isSubmitting}>
                            <SendOutlinedIcon/>
                            {isSubmitting ? "Sending..." : "Send"}
                        </button>
                        {successMessage &&
                         <p style={{color:"green"}}>
                            {successMessage}
                        </p>}
                        {errorMessage &&
                         <p style={{color:"red"}}>
                            {errorMessage}
                        </p>}
                    </form>
                </div>
            </div>
        </>
    )
}

export default Help;
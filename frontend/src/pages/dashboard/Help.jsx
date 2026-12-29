import React from "react";
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';

function Help(){
    return(
        <>
            <h2 className="dashboard-heading-text">Help & Support</h2>
            <p>Find answers to common questions or reach out for support.</p>
            <div className="profile-container">
                <div className="faq-section">
                    <h2>FAQs</h2>
                <details open={true}>
                    <summary>How do I set or update my monthly budget?</summary>
                        <p>
                        Go to the Budget page in the sidebar, enter your monthly limit, and click Save.
                        </p>
                </details>
                <details>
                    <summary>How do I edit or delete an expense?</summary>
                        <p>
                        Open the All Expenses page and click the pencil icon to edit or the trash icon to delete.
                        </p>
                </details>
                <details>
                    <summary>How is Safe Daily Spend calculated?</summary>
                        <p>
                        It divides your remaining monthly budget by the number of days left in the current month.
                        </p>
                </details>
                <details name="faq">
                    <summary>How do I quickly find a specific expense?</summary>
                        <p>
                            Use the search bar in the top header or on the All Expenses page to filter
                            transactions by description, category, amount, or date.
                        </p>
                </details>
                </div>
                <div className="contact-section">
                    <h2>Still Need Help?</h2>
                    <form className="contact-form">
                        <input type="text" className="form-input" placeholder="Enter name"/>
                        <input type="email"  className="form-input" placeholder="Enter email"/>
                        <textarea rows="5"  className="form-input" placeholder="Describe your issue or question..."/>
                        <button type="button" className="btn-save-budget">
                            <SendOutlinedIcon/>
                            Send
                        </button>
                    </form>

                </div>
            </div>
        </>
    )
}

export default Help;
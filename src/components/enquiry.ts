// Where the site's enquiries go. The forms send through EmailJS; the address that receives them is
// set in the EmailJS template, which can use {{to_email}}.
export const CONTACT_EMAIL = 'rachel@zappcode.ai';

export type Enquiry = {
    source: string; // which form it came from
    name: string;
    email: string;
    company: string;
    phone?: string;
    role?: string;
    date?: string;
    message?: string;
};

export const SEND_FAILED = `Your message was not sent. Please try again, or email ${CONTACT_EMAIL}.`;

/** Resolves to true only when EmailJS accepted the message. */
export async function sendEnquiry(e: Enquiry): Promise<boolean> {
    try {
        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                service_id: 'service_sz5rk8z',
                template_id: 'template_25gmazl',
                user_id: 'XngtQj2zxYRWGVbqS',
                template_params: {
                    to_email: CONTACT_EMAIL,
                    full_name: e.name,
                    work_email: e.email,
                    contact_no: e.phone || 'N/A',
                    position_role: e.role || 'N/A',
                    company_name: e.company,
                    preferred_date: e.date || 'N/A',
                    supply_chain_challenge: `[${e.source}] ${e.message || 'N/A'}`,
                },
            }),
        });
        if (!response.ok) console.error('EmailJS Error:', await response.text());
        return response.ok;
    } catch (err) {
        console.error('EmailJS Submission Error:', err);
        return false;
    }
}

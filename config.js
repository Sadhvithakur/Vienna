window.emailConfig = Object.freeze({
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
    eventTemplateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_1,
    orderTemplateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_2,
    toEmail: 'earthybrewjourney@email.com'
});

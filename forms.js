const inquiryForms = document.querySelectorAll('.inquiry-form');

inquiryForms.forEach((form) => {
  const formStatus = form.querySelector('.form-status');
  form.addEventListener('submit', (event) => {
    if (form.action.includes('YOUR_KEY')) {
      event.preventDefault();
      formStatus.textContent = 'Demo only. Add your Pageclip endpoint to this form.';
    }
  });
});

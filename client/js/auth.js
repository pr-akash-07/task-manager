// Wait until the HTML document is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  
  // 1. SELECT HTML ELEMENTS
  const loginCard = document.getElementById('login-card');
  const registerCard = document.getElementById('register-card');
  
  const showRegisterLink = document.getElementById('show-register-link');
  const showLoginLink = document.getElementById('show-login-link');
  
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  
  const alertBox = document.getElementById('alert-box');

  // 2. CHECK IF USER IS ALREADY LOGGED IN
  // If a JWT token exists in localStorage, skip login and go straight to dashboard
  const token = localStorage.getItem('token');
  if (token) {
    window.location.href = 'dashboard.html';
  }

  // 3. TOGGLE BETWEEN LOGIN AND REGISTER CARDS
  // Hide login card and show register card
  showRegisterLink.addEventListener('click', (e) => {
    e.preventDefault(); // Stop page from reloading
    loginCard.classList.add('d-none');
    registerCard.classList.remove('d-none');
    clearAlert();
    registerForm.reset();
  });

  // Hide register card and show login card
  showLoginLink.addEventListener('click', (e) => {
    e.preventDefault(); // Stop page from reloading
    registerCard.classList.add('d-none');
    loginCard.classList.remove('d-none');
    clearAlert();
    loginForm.reset();
  });

  // 4. HANDLE LOGIN FORM SUBMISSION
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent standard page refresh
    clearAlert();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      // Send a POST request to our login API endpoint
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Login Successful!
        showAlert('Login successful! Redirecting...', 'success');
        
        // Save token and username to localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.user.username);
        
        // Wait 1 second so user can see success alert, then redirect
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 1000);
      } else {
        // Server returned an error (e.g. 400 Bad Request)
        showAlert(data.message || 'Login failed.', 'danger');
      }
    } catch (error) {
      console.error('Login Fetch Error:', error);
      showAlert('Could not connect to the server. Please try again.', 'danger');
    }
  });

  // 5. HANDLE REGISTRATION FORM SUBMISSION
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // Prevent standard page refresh
    clearAlert();

    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
      // Send a POST request to our register API endpoint
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, email, password })
      });

      const data = await response.json();

      if (response.ok) {
        // Registration Successful!
        showAlert(data.message || 'Registration successful! Please sign in.', 'success');
        
        // Automatically switch back to the login view
        registerCard.classList.add('d-none');
        loginCard.classList.remove('d-none');
        loginForm.reset();
      } else {
        // Server returned an error (e.g. username already exists)
        showAlert(data.message || 'Registration failed.', 'danger');
      }
    } catch (error) {
      console.error('Registration Fetch Error:', error);
      showAlert('Could not connect to the server. Please try again.', 'danger');
    }
  });

  // 6. HELPER FUNCTIONS TO MANAGE ALERTS
  function showAlert(message, type) {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`; // e.g. alert alert-success or alert alert-danger
    alertBox.classList.remove('d-none');
  }

  function clearAlert() {
    alertBox.textContent = '';
    alertBox.classList.add('d-none');
  }
});

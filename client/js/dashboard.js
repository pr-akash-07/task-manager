// Wait until the HTML document is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  
  // 1. ROUTE PROTECTION: Check if token exists
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');

  // If no token is found, redirect to the login page
  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  // 2. DISPLAY USERNAME
  const usernameDisplay = document.getElementById('username-display');
  const usernameDisplayMobile = document.getElementById('username-display-mobile');
  
  if (usernameDisplay) usernameDisplay.textContent = username;
  if (usernameDisplayMobile) usernameDisplayMobile.textContent = username;

  // 3. SELECT ELEMENTS
  const tasksContainer = document.getElementById('tasks-container');
  const searchInput = document.getElementById('search-input');
  const statusFilter = document.getElementById('status-filter');
  const logoutBtn = document.getElementById('logout-btn');
  const darkModeToggle = document.getElementById('darkModeToggle');
  
  const addTaskForm = document.getElementById('add-task-form');
  const editTaskForm = document.getElementById('edit-task-form');
  
  const dashboardAlert = document.getElementById('dashboard-alert');

  // Global array to store all tasks fetched from the server
  let globalTasksList = [];

  // 4. DARK MODE THEME CONFIGURATION
  // Check if dark mode preference is already stored in local storage
  const currentTheme = localStorage.getItem('theme');
  if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    darkModeToggle.checked = true;
  }

  // Toggle theme when toggle switch is clicked
  darkModeToggle.addEventListener('change', () => {
    if (darkModeToggle.checked) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('theme', 'light');
    }
  });

  // 5. LOGOUT LOGIC
  logoutBtn.addEventListener('click', () => {
    // Clear credentials from local storage
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    // Redirect back to welcome screen
    window.location.href = 'index.html';
  });

  // 6. FETCH TASKS FROM BACKEND
  async function loadTasks() {
    try {
      // Fetch all tasks for the logged in user (include Authorization header)
      const response = await fetch('/api/tasks', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.status === 401) {
        // Token is invalid or expired
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = 'index.html';
        return;
      }

      if (response.ok) {
        const tasks = await response.json();
        globalTasksList = tasks; // Save globally
        
        // Update dashboard counters
        updateStats(tasks);
        
        // Filter and render tasks based on search/filter controls
        filterAndRenderTasks();
      } else {
        showFeedback('Failed to load tasks from server.', 'danger');
      }
    } catch (error) {
      console.error('Fetch tasks error:', error);
      showFeedback('Could not connect to server to fetch tasks.', 'danger');
    }
  }

  // 7. COMPUTE STATS & UPDATE UI
  function updateStats(tasks) {
    const total = tasks.length;
    const pending = tasks.filter(task => task.status === 'Pending').length;
    const inProgress = tasks.filter(task => task.status === 'In Progress').length;
    const completed = tasks.filter(task => task.status === 'Completed').length;

    document.getElementById('stat-total').textContent = total;
    document.getElementById('stat-pending').textContent = pending;
    document.getElementById('stat-inprogress').textContent = inProgress;
    document.getElementById('stat-completed').textContent = completed;
  }

  // 8. FILTER AND RENDER TASKS (LOCAL IN-MEMORY FILTERING FOR SPEED)
  function filterAndRenderTasks() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const filterStatus = statusFilter.value;

    // Filter tasks based on both search input and status filter dropdown
    const filteredTasks = globalTasksList.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm);
      const matchesStatus = (filterStatus === 'All') || (task.status === filterStatus);
      return matchesSearch && matchesStatus;
    });

    // Draw the task cards into the container
    renderTaskCards(filteredTasks);
  }

  // Bind keyup and change events for real-time search and filtering
  searchInput.addEventListener('input', filterAndRenderTasks);
  statusFilter.addEventListener('change', filterAndRenderTasks);

  // 9. RENDER TASK CARDS HTML
  function renderTaskCards(tasks) {
    tasksContainer.innerHTML = ''; // Clear container first

    if (tasks.length === 0) {
      tasksContainer.innerHTML = `
        <div class="col-12 text-center py-5">
          <div class="text-muted mb-2"><i class="bi bi-inbox fs-1"></i></div>
          <p class="text-muted fs-5">No tasks found matching your filters.</p>
        </div>
      `;
      return;
    }

    tasks.forEach(task => {
      // Determine Bootstrap badge color depending on task status
      let badgeClass = 'bg-secondary';
      if (task.status === 'Completed') {
        badgeClass = 'bg-success';
      } else if (task.status === 'In Progress') {
        badgeClass = 'bg-info text-dark';
      } else if (task.status === 'Pending') {
        badgeClass = 'bg-warning text-dark';
      }

      // Format Creation Date
      const createdDate = new Date(task.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });

      // Construct card HTML
      const cardHtml = `
        <div class="col-12 col-md-6 col-lg-4">
          <div class="card h-100 task-card">
            <div class="card-body d-flex flex-column">
              <!-- Top Row: Status and Date -->
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge ${badgeClass}">${task.status}</span>
                <small class="text-muted"><i class="bi bi-calendar-event"></i> ${createdDate}</small>
              </div>
              
              <!-- Title -->
              <h5 class="card-title fw-bold text-truncate">${escapeHtml(task.title)}</h5>
              
              <!-- Description -->
              <p class="card-text task-desc flex-grow-1">${escapeHtml(task.description) || '<em>No description provided.</em>'}</p>
              
              <!-- Bottom Row: Action Buttons -->
              <div class="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                <div class="btn-group btn-group-sm">
                  <!-- Trigger Edit Modal -->
                  <button class="btn btn-outline-secondary" onclick="triggerEditTask('${task._id}')">
                    <i class="bi bi-pencil"></i> Edit
                  </button>
                  <!-- Trigger Delete -->
                  <button class="btn btn-outline-danger" onclick="triggerDeleteTask('${task._id}')">
                    <i class="bi bi-trash"></i> Delete
                  </button>
                </div>
                
                <!-- Quick status toggle: Show mark completed if task isn't completed -->
                ${task.status !== 'Completed' ? `
                  <button class="btn btn-sm btn-success" onclick="triggerQuickComplete('${task._id}')">
                    <i class="bi bi-check2"></i> Complete
                  </button>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      `;
      tasksContainer.innerHTML += cardHtml;
    });
  }

  // 10. CREATE A NEW TASK
  addTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('add-title').value.trim();
    const description = document.getElementById('add-desc').value.trim();
    const status = document.getElementById('add-status').value;

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, status })
      });

      if (response.ok) {
        // Hide Bootstrap modal
        const modalElement = document.getElementById('addTaskModal');
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        if (modalInstance) {
          modalInstance.hide();
        }
        
        // Reset form inputs
        addTaskForm.reset();
        
        showFeedback('Task created successfully!', 'success');
        
        // Reload all data from backend
        loadTasks();
      } else {
        const errorData = await response.json();
        showFeedback(errorData.message || 'Failed to create task.', 'danger');
      }
    } catch (error) {
      console.error('Create task error:', error);
      showFeedback('Server error. Could not create task.', 'danger');
    }
  });

  // 11. UPDATE TASK DETAILS
  editTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = document.getElementById('edit-task-id').value;
    const title = document.getElementById('edit-title').value.trim();
    const description = document.getElementById('edit-desc').value.trim();
    const status = document.getElementById('edit-status').value;

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, description, status })
      });

      if (response.ok) {
        // Hide edit modal
        const modalElement = document.getElementById('editTaskModal');
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        if (modalInstance) {
          modalInstance.hide();
        }
        
        showFeedback('Task updated successfully!', 'success');
        
        // Reload data
        loadTasks();
      } else {
        const errorData = await response.json();
        showFeedback(errorData.message || 'Failed to update task.', 'danger');
      }
    } catch (error) {
      console.error('Update task error:', error);
      showFeedback('Server error. Could not update task.', 'danger');
    }
  });

  // 12. HELPER: WINDOW-SCOPED GLOBAL FUNCTIONS FOR DYNAMIC BUTTONS
  // These are declared on 'window' so inline onclick="" handlers can find them
  
  // Trigger Edit modal prepopulation
  window.triggerEditTask = (id) => {
    const task = globalTasksList.find(t => t._id === id);
    if (!task) return;

    // Fill the inputs in the edit modal
    document.getElementById('edit-task-id').value = task._id;
    document.getElementById('edit-title').value = task.title;
    document.getElementById('edit-desc').value = task.description || '';
    document.getElementById('edit-status').value = task.status;

    // Show the modal
    const modalElement = document.getElementById('editTaskModal');
    const modalInstance = new bootstrap.Modal(modalElement);
    modalInstance.show();
  };

  // Trigger Delete operation
  window.triggerDeleteTask = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        showFeedback('Task deleted successfully.', 'success');
        loadTasks();
      } else {
        showFeedback('Failed to delete task.', 'danger');
      }
    } catch (error) {
      console.error('Delete task error:', error);
      showFeedback('Server error. Could not delete task.', 'danger');
    }
  };

  // Quick mark-as-completed trigger from card buttons
  window.triggerQuickComplete = async (id) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'Completed' })
      });

      if (response.ok) {
        showFeedback('Task completed!', 'success');
        loadTasks();
      } else {
        showFeedback('Failed to update status.', 'danger');
      }
    } catch (error) {
      console.error('Quick complete error:', error);
      showFeedback('Server error. Could not complete task.', 'danger');
    }
  };

  // 13. UTILITY FUNCTIONS
  // Display notifications on the dashboard
  function showFeedback(message, type) {
    dashboardAlert.textContent = message;
    dashboardAlert.className = `alert alert-${type}`;
    dashboardAlert.classList.remove('d-none');

    // Automatically hide alert after 4 seconds
    setTimeout(() => {
      dashboardAlert.classList.add('d-none');
    }, 4000);
  }

  // Simple HTML escaping to prevent cross-site scripting (XSS)
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // 14. INITIAL LOAD ON LAUNCH
  loadTasks();
});

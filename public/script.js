/* ==================================================
   CAREER CANVAS - Frontend JavaScript (script.js)
   Connects HTML/CSS frontend to Node.js & MySQL APIs
   ================================================== */

// All input IDs in the 7-section resume form
var RESUME_FIELD_IDS = [
    'fullName', 'profTitle', 'email', 'phone', 'address', 'city',
    'linkedin', 'github', 'summary',
    'edu1Degree', 'edu1College', 'edu1Univ', 'edu1Year', 'edu1Grade',
    'edu2Degree', 'edu2College', 'edu2Univ', 'edu2Year', 'edu2Grade',
    'skills',
    'proj1Name', 'proj1Tech', 'proj1Desc',
    'proj2Name', 'proj2Tech', 'proj2Desc',
    'exp1Role', 'exp1Company', 'exp1Duration', 'exp1Desc',
    'certifications', 'hobbies'
];

// --------------------------------------------------
// HELPER FUNCTIONS
// --------------------------------------------------

function getQueryParam(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
}

function escapeHtml(text) {
    if (!text) return '';
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showStatusMessage(elementId, message, type) {
    var box = document.getElementById(elementId);
    if (!box) return;

    box.className = 'status-message status-' + type;
    box.innerText = message;
    box.style.display = 'block';
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideStatusMessage(elementId) {
    var box = document.getElementById(elementId);
    if (box) {
        box.style.display = 'none';
    }
}

function formatDate(dateString) {
    if (!dateString) return '-';
    var date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// --------------------------------------------------
// 1. AUTHENTICATION & LOGIN LOGIC (MySQL Backend)
// --------------------------------------------------

async function handleLogin(event) {
    event.preventDefault();

    var usernameInput = document.getElementById('username').value.trim();
    var passwordInput = document.getElementById('password').value.trim();
    var errorMessage = document.getElementById('errorMessage');
    var loginBtn = document.getElementById('loginBtn');

    if (usernameInput === '' || passwordInput === '') {
        errorMessage.innerText = 'Please enter both username and password.';
        errorMessage.style.display = 'block';
        return;
    }

    errorMessage.style.display = 'none';
    loginBtn.disabled = true;
    loginBtn.innerText = 'Logging in...';

    try {
        var response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: usernameInput, password: passwordInput })
        });

        var result = await response.json();

        if (response.ok && result.success) {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('loggedInUser', result.user.username);
            window.location.href = 'index.html';
        } else {
            errorMessage.innerText = result.message || 'Invalid username or password.';
            errorMessage.style.display = 'block';
        }
    } catch (error) {
        errorMessage.innerText = 'Unable to connect to the server. Please make sure the Node.js server is running.';
        errorMessage.style.display = 'block';
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerText = 'Login';
    }
}

function checkAuth() {
    var isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn !== 'true') {
        window.location.href = 'login.html';
    }
}

function handleLogout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loggedInUser');
    window.location.href = 'login.html';
}

// --------------------------------------------------
// 2. VALIDATION & FORM DATA COLLECTION
// --------------------------------------------------

function collectResumeFormData() {
    var resumeData = {};
    for (var i = 0; i < RESUME_FIELD_IDS.length; i++) {
        var fieldId = RESUME_FIELD_IDS[i];
        var el = document.getElementById(fieldId);
        resumeData[fieldId] = el ? el.value.trim() : '';
    }
    return resumeData;
}

function validateResumeForm(data) {
    if (data.fullName === '' || data.email === '') {
        return 'Please enter your Full Name and Email Address.';
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(data.email)) {
        return 'Please enter a valid Email Address (e.g. name@example.com).';
    }

    if (data.phone !== '' && !/^[0-9+\-\s()]{7,20}$/.test(data.phone)) {
        return 'Please enter a valid Phone Number (7 to 20 digits/characters).';
    }

    if (data.linkedin !== '' && !/^https?:\/\/.+/i.test(data.linkedin)) {
        return 'LinkedIn URL must start with http:// or https://';
    }

    if (data.github !== '' && !/^https?:\/\/.+/i.test(data.github)) {
        return 'GitHub URL must start with http:// or https://';
    }

    return null;
}

function resetResumeForm() {
    var form = document.getElementById('resumeForm');
    if (form) {
        form.reset();
    }
    hideStatusMessage('formMessage');
}

// --------------------------------------------------
// 3. CREATE & UPDATE RESUME (index.html -> MySQL)
// --------------------------------------------------

async function generateResume(event) {
    event.preventDefault();
    hideStatusMessage('formMessage');

    var resumeData = collectResumeFormData();
    var validationError = validateResumeForm(resumeData);

    if (validationError) {
        showStatusMessage('formMessage', validationError, 'error');
        return;
    }

    var editId = getQueryParam('id');
    var isEditing = Boolean(editId);
    var url = isEditing ? '/api/resumes/' + encodeURIComponent(editId) : '/api/resumes';
    var method = isEditing ? 'PUT' : 'POST';

    var submitBtn = document.getElementById('submitResumeBtn');
    submitBtn.disabled = true;
    submitBtn.innerText = isEditing ? 'UPDATING...' : 'SAVING...';

    try {
        var response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(resumeData)
        });

        var result = await response.json();

        if (response.ok && result.success) {
            showStatusMessage('formMessage', result.message, 'success');
            var savedId = result.id || editId;
            setTimeout(function () {
                window.location.href = 'resume.html?id=' + encodeURIComponent(savedId);
            }, 600);
        } else {
            showStatusMessage('formMessage', result.message || 'Could not save resume.', 'error');
            submitBtn.disabled = false;
            submitBtn.innerText = isEditing ? 'UPDATE RESUME' : 'BUILD MY RESUME';
        }
    } catch (error) {
        showStatusMessage('formMessage', 'Server error while saving resume. Please check your connection.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerText = isEditing ? 'UPDATE RESUME' : 'BUILD MY RESUME';
    }
}

// Load an existing resume into the form when editing (index.html?id=123)
async function loadFormData() {
    var editId = getQueryParam('id');
    if (!editId) return;

    var heading = document.getElementById('formHeading');
    var subheading = document.getElementById('formSubheading');
    var submitBtn = document.getElementById('submitResumeBtn');
    var resetBtn = document.getElementById('resetFormBtn');
    var cancelBtn = document.getElementById('cancelEditBtn');

    if (heading) heading.innerText = 'Edit Resume #' + editId;
    if (subheading) subheading.innerText = 'Modify the saved details below and click Update Resume.';
    if (submitBtn) submitBtn.innerText = 'UPDATE RESUME';
    if (resetBtn) resetBtn.style.display = 'none';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';

    try {
        var response = await fetch('/api/resumes/' + encodeURIComponent(editId));
        var result = await response.json();

        if (!response.ok || !result.success) {
            showStatusMessage('formMessage', result.message || 'Resume not found.', 'error');
            return;
        }

        var data = result.resume;
        for (var i = 0; i < RESUME_FIELD_IDS.length; i++) {
            var fieldId = RESUME_FIELD_IDS[i];
            var el = document.getElementById(fieldId);
            if (el && data[fieldId] !== undefined) {
                el.value = data[fieldId];
            }
        }
    } catch (error) {
        showStatusMessage('formMessage', 'Failed to load resume data from server.', 'error');
    }
}

// --------------------------------------------------
// 4. READ ALL & DELETE RESUMES (resumes.html -> MySQL)
// --------------------------------------------------

async function loadAllResumes() {
    var loadingEl = document.getElementById('loadingMessage');
    var emptyEl = document.getElementById('emptyState');
    var tableWrapper = document.getElementById('tableWrapper');
    var tableBody = document.getElementById('resumesTableBody');

    if (!tableBody) return;

    loadingEl.style.display = 'block';
    emptyEl.style.display = 'none';
    tableWrapper.style.display = 'none';

    try {
        var response = await fetch('/api/resumes');
        var result = await response.json();

        loadingEl.style.display = 'none';

        if (!response.ok || !result.success) {
            showStatusMessage('listMessage', result.message || 'Unable to load resumes.', 'error');
            return;
        }

        var resumes = result.resumes || [];
        if (resumes.length === 0) {
            emptyEl.style.display = 'block';
            return;
        }

        var rowsHtml = '';
        for (var i = 0; i < resumes.length; i++) {
            var item = resumes[i];
            rowsHtml += '<tr>' +
                '<td>' + escapeHtml(item.id) + '</td>' +
                '<td><strong>' + escapeHtml(item.fullName) + '</strong></td>' +
                '<td>' + escapeHtml(item.profTitle || '-') + '</td>' +
                '<td>' + escapeHtml(item.email) + '</td>' +
                '<td>' + escapeHtml(formatDate(item.updatedAt || item.createdAt)) + '</td>' +
                '<td>' +
                    '<div class="table-actions">' +
                        '<a href="resume.html?id=' + encodeURIComponent(item.id) + '" class="btn btn-primary btn-small">View</a>' +
                        '<a href="index.html?id=' + encodeURIComponent(item.id) + '" class="btn btn-warning btn-small">Edit</a>' +
                        '<button type="button" class="btn btn-danger btn-small" data-id="' + Number(item.id) + '" data-name="' + escapeHtml(item.fullName) + '" onclick="handleDeleteClick(this)">Delete</button>' +
                    '</div>' +
                '</td>' +
            '</tr>';
        }

        tableBody.innerHTML = rowsHtml;
        tableWrapper.style.display = 'block';
    } catch (error) {
        loadingEl.style.display = 'none';
        showStatusMessage('listMessage', 'Error connecting to server while loading resumes.', 'error');
    }
}

function handleDeleteClick(button) {
    var id = button.getAttribute('data-id');
    var fullName = button.getAttribute('data-name') || 'this resume';
    deleteResume(id, fullName);
}

async function deleteResume(id, fullName) {
    var confirmed = confirm('Are you sure you want to delete the resume for "' + fullName + '"?');
    if (!confirmed) return;

    try {
        var response = await fetch('/api/resumes/' + encodeURIComponent(id), {
            method: 'DELETE'
        });
        var result = await response.json();

        if (response.ok && result.success) {
            showStatusMessage('listMessage', result.message, 'success');
            loadAllResumes();
        } else {
            showStatusMessage('listMessage', result.message || 'Could not delete resume.', 'error');
        }
    } catch (error) {
        showStatusMessage('listMessage', 'Server error while deleting resume.', 'error');
    }
}

// --------------------------------------------------
// 5. READ ONE & RENDER RESUME (resume.html -> MySQL)
// --------------------------------------------------

async function displayResume() {
    var resumePaper = document.getElementById('resumePaper');
    var editLink = document.getElementById('editResumeLink');
    var resumeId = getQueryParam('id');

    try {
        var data = null;

        if (resumeId) {
            var singleRes = await fetch('/api/resumes/' + encodeURIComponent(resumeId));
            var singleResult = await singleRes.json();
            if (!singleRes.ok || !singleResult.success) {
                showStatusMessage('resumeStatusMessage', singleResult.message || 'Resume not found in database.', 'error');
                return;
            }
            data = singleResult.resume;
        } else {
            var allRes = await fetch('/api/resumes');
            var allResult = await allRes.json();
            if (!allRes.ok || !allResult.success) {
                showStatusMessage('resumeStatusMessage', allResult.message || 'Unable to load resume from database.', 'error');
                return;
            }
            if (!allResult.resumes || allResult.resumes.length === 0) {
                showStatusMessage('resumeStatusMessage', 'No saved resumes found yet. Click "Create Resume" to build your first resume.', 'info');
                if (editLink) editLink.href = 'index.html';
                return;
            }
            data = allResult.resumes[0];
        }

        if (editLink && data.id) {
            editLink.href = 'index.html?id=' + encodeURIComponent(data.id);
        }

        renderResumeContent(data);
        resumePaper.style.display = 'block';
    } catch (error) {
        showStatusMessage('resumeStatusMessage', 'Error connecting to server while loading resume.', 'error');
    }
}

function buildEducationItem(degree, college, univ, year, grade) {
    if (!degree && !college) return '';
    return '<div class="resume-item">' +
        '<div class="resume-item-header">' +
            '<span class="resume-item-title">' + escapeHtml(degree || 'Degree') + '</span>' +
            '<span class="resume-item-date">' + escapeHtml(year || '') + '</span>' +
        '</div>' +
        '<div class="resume-item-subtitle">' + escapeHtml(college || '') + (univ ? ' (' + escapeHtml(univ) + ')' : '') + '</div>' +
        (grade ? '<div class="resume-item-desc">Grade / Marks: ' + escapeHtml(grade) + '</div>' : '') +
    '</div>';
}

function buildProjectItem(name, tech, desc) {
    if (!name) return '';
    return '<div class="resume-item">' +
        '<div class="resume-item-title">' + escapeHtml(name) + '</div>' +
        (tech ? '<div class="resume-item-subtitle">Technologies: ' + escapeHtml(tech) + '</div>' : '') +
        (desc ? '<div class="resume-item-desc">' + escapeHtml(desc) + '</div>' : '') +
    '</div>';
}

function renderResumeContent(data) {
    // 1. Full Name & Title
    document.getElementById('resFullName').innerText = data.fullName || 'Your Full Name';
    document.getElementById('resProfTitle').innerText = data.profTitle || 'Professional Title';

    // 2. Contact Information
    var contactContainer = document.getElementById('resContactInfo');
    var contactItems = [];
    if (data.email) contactItems.push('<span>Email: ' + escapeHtml(data.email) + '</span>');
    if (data.phone) contactItems.push('<span>Phone: ' + escapeHtml(data.phone) + '</span>');
    if (data.city) contactItems.push('<span>City: ' + escapeHtml(data.city) + '</span>');
    if (data.address) contactItems.push('<span>Address: ' + escapeHtml(data.address) + '</span>');
    contactContainer.innerHTML = contactItems.join('');

    // 3. Social Links
    var socialContainer = document.getElementById('resSocialLinks');
    var socialItems = [];
    if (data.linkedin && /^https?:\/\//i.test(data.linkedin)) {
        var safeLinkedin = escapeHtml(data.linkedin);
        socialItems.push('<span>LinkedIn: <a href="' + safeLinkedin + '" target="_blank" rel="noopener noreferrer">' + safeLinkedin + '</a></span>');
    }
    if (data.github && /^https?:\/\//i.test(data.github)) {
        var safeGithub = escapeHtml(data.github);
        socialItems.push('<span>GitHub: <a href="' + safeGithub + '" target="_blank" rel="noopener noreferrer">' + safeGithub + '</a></span>');
    }
    socialContainer.innerHTML = socialItems.join('');

    // 4. Summary / Profile
    var secSummary = document.getElementById('secSummary');
    if (data.summary) {
        document.getElementById('resSummary').innerText = data.summary;
        secSummary.style.display = 'block';
    } else {
        secSummary.style.display = 'none';
    }

    // 5. Education
    var eduHTML = buildEducationItem(data.edu1Degree, data.edu1College, data.edu1Univ, data.edu1Year, data.edu1Grade) +
                  buildEducationItem(data.edu2Degree, data.edu2College, data.edu2Univ, data.edu2Year, data.edu2Grade);
    var secEducation = document.getElementById('secEducation');
    if (eduHTML !== '') {
        document.getElementById('resEducationList').innerHTML = eduHTML;
        secEducation.style.display = 'block';
    } else {
        secEducation.style.display = 'none';
    }

    // 6. Skills
    var secSkills = document.getElementById('secSkills');
    if (data.skills) {
        var skillList = data.skills.split(',');
        var skillBadges = '';
        for (var i = 0; i < skillList.length; i++) {
            var skill = skillList[i].trim();
            if (skill !== '') {
                skillBadges += '<span class="skill-badge">' + escapeHtml(skill) + '</span>';
            }
        }
        document.getElementById('resSkillsList').innerHTML = skillBadges;
        secSkills.style.display = skillBadges !== '' ? 'block' : 'none';
    } else {
        secSkills.style.display = 'none';
    }

    // 7. Projects
    var projHTML = buildProjectItem(data.proj1Name, data.proj1Tech, data.proj1Desc) +
                   buildProjectItem(data.proj2Name, data.proj2Tech, data.proj2Desc);
    var secProjects = document.getElementById('secProjects');
    if (projHTML !== '') {
        document.getElementById('resProjectsList').innerHTML = projHTML;
        secProjects.style.display = 'block';
    } else {
        secProjects.style.display = 'none';
    }

    // 8. Experience
    var secExperience = document.getElementById('secExperience');
    if (data.exp1Role || data.exp1Company) {
        document.getElementById('resExperienceList').innerHTML =
            '<div class="resume-item">' +
                '<div class="resume-item-header">' +
                    '<span class="resume-item-title">' + escapeHtml(data.exp1Role || 'Role') + '</span>' +
                    '<span class="resume-item-date">' + escapeHtml(data.exp1Duration || '') + '</span>' +
                '</div>' +
                '<div class="resume-item-subtitle">' + escapeHtml(data.exp1Company || '') + '</div>' +
                (data.exp1Desc ? '<div class="resume-item-desc">' + escapeHtml(data.exp1Desc) + '</div>' : '') +
            '</div>';
        secExperience.style.display = 'block';
    } else {
        secExperience.style.display = 'none';
    }

    // 9. Certifications
    var secCertifications = document.getElementById('secCertifications');
    if (data.certifications) {
        document.getElementById('resCertificationsList').innerText = data.certifications;
        secCertifications.style.display = 'block';
    } else {
        secCertifications.style.display = 'none';
    }

    // 10. Hobbies
    var secHobbies = document.getElementById('secHobbies');
    if (data.hobbies) {
        document.getElementById('resHobbies').innerText = data.hobbies;
        secHobbies.style.display = 'block';
    } else {
        secHobbies.style.display = 'none';
    }
}

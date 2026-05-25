let currentUser = Storage.get('currentUser');
let chatInterval = null;

document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});

function initDashboard() {
    document.getElementById('header-name').innerText = currentUser.name;
    document.getElementById('header-desig').innerText = currentUser.designation;
    document.getElementById('header-avatar').innerText = currentUser.avatar;
    document.getElementById('dd-name').innerText = currentUser.name;
    document.getElementById('dd-desig').innerText = currentUser.designation;

    renderOverview();
    switchView('v-overview', document.querySelector('.nav-link.active'));

    // Start periodic chat badge polling
    setInterval(updateChatBadge, 5000);
    setTimeout(updateChatBadge, 500);
}

function switchView(viewId, el) {
    document.querySelectorAll('.view-section').forEach(v => v.classList.remove('active'));
    document.getElementById(viewId).classList.add('active');
    
    document.querySelectorAll('.nav-link').forEach(n => n.classList.remove('active'));
    if(el) el.classList.add('active');
    
    document.getElementById('breadcrumb').innerText = el ? el.innerText.trim() : 'Overview';
    
    if (chatInterval && viewId !== 'v-chat') {
        clearInterval(chatInterval);
        chatInterval = null;
    }

    if(viewId === 'v-overview') renderOverview();
    if(viewId === 'v-employees') renderEmployees();
    if(viewId === 'v-projects') renderProjects();
    if(viewId === 'v-attendance') renderAttendance();
    if(viewId === 'v-salary') renderSalary();
    if(viewId === 'v-performance') renderPerformance();
    if(viewId === 'v-leave') renderLeaveQueue('All');
    if(viewId === 'v-chat') initChat();
    if(viewId === 'v-rewards') renderRewards();
    if(viewId === 'v-announcements') renderAnnouncements();
}

function toggleTheme() {
    const root = document.documentElement;
    const isLight = root.getAttribute('data-theme') === 'light';
    root.setAttribute('data-theme', isLight ? 'dark' : 'light');
    Storage.set('theme', isLight ? 'dark' : 'light');
}

function toggleProfileDropdown() {
    const dd = document.getElementById('profileDropdown');
    dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
}

function openModal() { document.getElementById('masterModal').classList.add('active'); }
function closeModal() { document.getElementById('masterModal').classList.remove('active'); }

function openEditProfile() {
    document.getElementById('profileDropdown').style.display = 'none';
    const bod = document.getElementById('modal-body-dyn');
    bod.innerHTML = `
        <h3>Edit Profile</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <div class="input-group"><label>Name</label><input type="text" id="ep-name" class="input-field" value="${currentUser.name}"></div>
        <div class="input-group"><label>Designation</label><input type="text" id="ep-desig" class="input-field" value="${currentUser.designation}"></div>
        <button class="btn btn-primary" onclick="saveProfile()" style="width:100%; justify-content:center;">Save Changes</button>
    `;
    openModal();
}

function saveProfile() {
    currentUser.name = document.getElementById('ep-name').value;
    currentUser.designation = document.getElementById('ep-desig').value;
    currentUser.avatar = currentUser.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
    Storage.updateUser(currentUser);
    Storage.set('currentUser', currentUser);
    showToast('Profile updated', 'success');
    closeModal();
    initDashboard();
}

// Global Refresh Helper
function refreshGlobalState() {
    renderEmployees(); renderOverview(); renderRewards();
}

// Overview
let ovDeptChart = null;
function renderOverview() {
    const users = Storage.get('users') || [];
    const emps = users.filter(u => u.role === 'employee');
    const projs = Storage.get('projects') || [];
    const leaves = Storage.get('leaves') || [];
    const pointsLog = Storage.get('points_log') || [];
    
    document.getElementById('ov-emp').innerText = emps.length;
    document.getElementById('ov-proj').innerText = projs.filter(p=>p.status!=='Completed').length;
    document.getElementById('ov-leave').innerText = leaves.filter(l=>l.status==='Pending').length;
    
    const totPts = pointsLog.filter(l=>l.points>0).reduce((sum, l) => sum + l.points, 0);
    document.getElementById('ov-pts').innerText = totPts;

    // EOTY Banner
    const eotyId = Storage.get('employee_of_year');
    const bnr = document.getElementById('admin-eoty-banner');
    if (eotyId) {
        const ey = Storage.getUser(eotyId);
        if(ey) {
            bnr.innerHTML = `
                <div class="eoty-hero" style="margin-bottom:24px; padding:24px; display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:16px;">
                        <i class="fas fa-crown" style="font-size:3rem; color:var(--primary); animation:pulse-gold 2s infinite;"></i>
                        <div style="text-align:left;">
                            <div style="color:var(--primary); font-weight:bold; letter-spacing:2px; font-size:0.8rem;">🏆 EMPLOYEE OF THE YEAR</div>
                            <div style="font-size:2rem; font-family:'Playfair Display', serif; color:var(--primary);">${ey.name}</div>
                            <div style="font-size:0.85rem; color:var(--text-muted);">${ey.department} | ${ey.designation} | ${ey.points} pts</div>
                        </div>
                    </div>
                    <button class="btn btn-primary" onclick="switchView('v-rewards')">Change</button>
                </div>`;
        }
    } else { bnr.innerHTML = ''; }

    // EOTM
    const eotmId = Storage.get('employee_of_month');
    const em = Storage.getUser(eotmId);
    if(em) {
        document.getElementById('ov-eotm-card').innerHTML = `
            <div class="avatar" style="width:50px; height:50px; font-size:1.2rem;">${em.avatar}</div>
            <div>
                <div style="font-weight:bold; font-size:1.1rem;">${em.name}</div>
                <div style="font-size:0.8rem; color:var(--text-muted);">${em.department} | ${em.points} pts</div>
            </div>`;
    }

    // Chart
    const depts = {};
    emps.forEach(e => { depts[e.department] = (depts[e.department]||0)+1; });
    const ctx = document.getElementById('ovDeptChart');
    if(ovDeptChart) ovDeptChart.destroy();
    ovDeptChart = new Chart(ctx, {
        type: 'doughnut',
        data: { labels: Object.keys(depts), datasets: [{ data: Object.values(depts), backgroundColor: ['#F5C842','#00C896','#3B82F6','#FF4D6D','#8B5CF6'], borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '75%', plugins: { legend: { display: false } } }
    });

    // Activity
    let acts = [];
    leaves.slice(-3).forEach(l => {
        const u = Storage.getUser(l.userId);
        if(u) acts.push(`Leave ${l.status.toLowerCase()}: ${u.name} (${l.days} days)`);
    });
    pointsLog.slice(-3).forEach(pl => {
        const u = Storage.getUser(pl.userId);
        if(u && pl.points>0) acts.push(`Awarded ${pl.points} pts to ${u.name}`);
    });
    document.getElementById('ov-activity').innerHTML = acts.reverse().slice(0,5).map(a => `<div style="padding:10px; background:rgba(0,0,0,0.2); border-radius:6px; font-size:0.85rem;">${a}</div>`).join('') || '<div style="opacity:0.5;">No recent activity</div>';
}

// Employees
function renderEmployees() {
    let emps = (Storage.get('users') || []).filter(u => u.role === 'employee');
    
    // Update Dept Filter dynamically
    const depts = [...new Set(emps.map(e=>e.department))];
    const dFilter = document.getElementById('emp-dept-filter');
    const currD = dFilter.value;
    dFilter.innerHTML = '<option value="All">All Departments</option>' + depts.map(d=>`<option value="${d}">${d}</option>`).join('');
    if(depts.includes(currD)) dFilter.value = currD;

    const query = document.getElementById('emp-search').value.toLowerCase();
    const dept = dFilter.value;

    emps = emps.filter(e => {
        const matchQ = e.name.toLowerCase().includes(query) || e.email.toLowerCase().includes(query);
        const matchD = dept === 'All' || e.department === dept;
        return matchQ && matchD;
    });

    document.getElementById('emp-total-badge').innerText = `Total: ${emps.length} employees`;

    const body = document.getElementById('emp-table-body');
    body.innerHTML = emps.map((e, i) => `
        <tr>
            <td>${i+1}</td>
            <td>
                <div style="display:flex; align-items:center; gap:12px;">
                    <div class="avatar">${e.avatar}</div>
                    <div><div style="font-weight:bold;">${e.name}</div><div style="font-size:0.75rem; color:var(--text-muted);">${e.email}</div></div>
                </div>
            </td>
            <td>${e.department}</td>
            <td>${e.designation}</td>
            <td>${e.joinDate}</td>
            <td><strong>${e.points}</strong> pts</td>
            <td>
                <div style="display:flex; gap:8px;">
                    <button class="btn btn-secondary btn-sm" onclick="viewUser('${e.id}')" title="View"><i class="fas fa-eye"></i></button>
                    <button class="btn btn-primary btn-sm" onclick="editUser('${e.id}')" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="deleteUser('${e.id}')" title="Remove"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        </tr>
    `).join('');
}

function viewUser(id) {
    const u = Storage.getUser(id);
    const score = u.performance.length ? u.performance[u.performance.length-1].score + '%' : 'N/A';
    const projs = (Storage.get('projects')||[]).filter(p=>p.team.includes(id) && p.status!=='Completed').length;
    
    document.getElementById('modal-body-dyn').innerHTML = `
        <div style="display:flex; align-items:center; gap:20px; margin-bottom:24px;">
            <div class="avatar" style="width:80px; height:80px; font-size:2rem;">${u.avatar}</div>
            <div>
                <h2 style="margin-bottom:4px;">${u.name}</h2>
                <div style="color:var(--text-muted);">${u.designation} | ${u.department}</div>
            </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:24px; background:rgba(0,0,0,0.2); padding:16px; border-radius:8px;">
            <div><span style="color:var(--text-muted); font-size:0.8rem;">Email</span><br><strong>${u.email}</strong></div>
            <div><span style="color:var(--text-muted); font-size:0.8rem;">Join Date</span><br><strong>${u.joinDate}</strong></div>
            <div><span style="color:var(--text-muted); font-size:0.8rem;">Total Points</span><br><strong style="color:var(--primary);">${u.points}</strong></div>
            <div><span style="color:var(--text-muted); font-size:0.8rem;">Active Projects</span><br><strong>${projs}</strong></div>
            <div><span style="color:var(--text-muted); font-size:0.8rem;">Latest Score</span><br><strong>${score}</strong></div>
        </div>
        <button class="btn btn-secondary" style="width:100%; justify-content:center;" onclick="closeModal()">Close</button>
    `;
    openModal();
}

function editUser(id) {
    const u = Storage.getUser(id);
    const s = u.salary;
    document.getElementById('modal-body-dyn').innerHTML = `
        <h3>Edit Employee: ${u.name}</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <form id="editUserForm">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="input-group"><label>Name</label><input type="text" id="eu-name" class="input-field" value="${u.name}" required></div>
                <div class="input-group"><label>Email</label><input type="email" id="eu-email" class="input-field" value="${u.email}" required></div>
                <div class="input-group"><label>Department</label><input type="text" id="eu-dept" class="input-field" value="${u.department}" required></div>
                <div class="input-group"><label>Designation</label><input type="text" id="eu-desig" class="input-field" value="${u.designation}" required></div>
                <div class="input-group"><label>Basic Salary</label><input type="number" id="eu-basic" class="input-field" value="${s.basic}" required></div>
                <div class="input-group"><label>HRA</label><input type="number" id="eu-hra" class="input-field" value="${s.hra}" required></div>
                <div class="input-group"><label>Allowances</label><input type="number" id="eu-all" class="input-field" value="${s.allowances}" required></div>
                <div class="input-group"><label>Deductions</label><input type="number" id="eu-ded" class="input-field" value="${s.deductions}" required></div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; margin-top:16px;">Save Changes</button>
        </form>
    `;
    openModal();
    document.getElementById('editUserForm').onsubmit = (e) => {
        e.preventDefault();
        u.name = document.getElementById('eu-name').value;
        u.email = document.getElementById('eu-email').value;
        u.department = document.getElementById('eu-dept').value;
        u.designation = document.getElementById('eu-desig').value;
        u.salary = {
            basic: parseInt(document.getElementById('eu-basic').value),
            hra: parseInt(document.getElementById('eu-hra').value),
            allowances: parseInt(document.getElementById('eu-all').value),
            deductions: parseInt(document.getElementById('eu-ded').value)
        };
        u.avatar = u.name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase();
        Storage.updateUser(u);
        showToast(`Employee ${u.name} updated.`, 'success');
        closeModal();
        refreshGlobalState();
    };
}

function deleteUser(id) {
    if (!confirm('Delete this employee? This cannot be undone.')) return;
    let users = Storage.get('users') || [];
    users = users.filter(u => u.id !== id);
    Storage.set('users', users);
    showToast('Employee deleted.', 'success');
    refreshGlobalState();
}

function openAddUserModal() {
    document.getElementById('modal-body-dyn').innerHTML = `
        <h3>Add Employee</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <form id="addUserForm">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                <div class="input-group"><label>Full Name</label><input type="text" id="nu-name" class="input-field" required></div>
                <div class="input-group"><label>Email</label><input type="email" id="nu-email" class="input-field" required></div>
                <div class="input-group"><label>Password</label><input type="text" id="nu-pass" class="input-field" required value="emp123"></div>
                <div class="input-group"><label>Department</label><input type="text" id="nu-dept" class="input-field" required></div>
                <div class="input-group"><label>Designation</label><input type="text" id="nu-desig" class="input-field" required></div>
                <div class="input-group"><label>Basic Salary</label><input type="number" id="nu-basic" class="input-field" required value="50000"></div>
                <div class="input-group"><label>HRA</label><input type="number" id="nu-hra" class="input-field" required value="25000"></div>
                <div class="input-group"><label>Allowances</label><input type="number" id="nu-all" class="input-field" required value="5000"></div>
                <div class="input-group"><label>Deductions</label><input type="number" id="nu-ded" class="input-field" required value="2000"></div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; margin-top:16px;">Add Employee</button>
        </form>
    `;
    openModal();
    document.getElementById('addUserForm').onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('nu-name').value;
        const users = Storage.get('users') || [];
        const newUser = {
            id: 'u_' + Date.now(),
            name,
            email: document.getElementById('nu-email').value,
            password: document.getElementById('nu-pass').value,
            role: 'employee',
            department: document.getElementById('nu-dept').value,
            designation: document.getElementById('nu-desig').value,
            joinDate: new Date().toISOString().split('T')[0],
            avatar: name.split(' ').map(n=>n[0]).join('').substring(0,2).toUpperCase(),
            points: 0,
            salary: {
                basic: parseInt(document.getElementById('nu-basic').value),
                hra: parseInt(document.getElementById('nu-hra').value),
                allowances: parseInt(document.getElementById('nu-all').value),
                deductions: parseInt(document.getElementById('nu-ded').value)
            },
            performance: [],
            salaryHistory: []
        };
        users.push(newUser);
        Storage.set('users', users);
        showToast(`Employee ${name} added successfully.`, 'success');
        closeModal();
        refreshGlobalState();
    };
}

// Projects
function renderProjects() {
    const projs = Storage.get('projects') || [];
    const users = Storage.get('users') || [];
    const grid = document.getElementById('admin-proj-grid');
    
    if(projs.length===0) { grid.innerHTML = '<div style="grid-column:1/-1; text-align:center;">No projects.</div>'; return; }

    grid.innerHTML = projs.map(p => {
        let badge = 'badge-warning';
        if(p.status === 'Completed') badge = 'badge-success';
        if(p.status === 'Not Started') badge = 'badge-danger';
        
        const avatars = p.team.map(id => {
            const u = users.find(x=>x.id===id);
            return u ? `<div class="avatar" style="width:24px; height:24px; font-size:0.6rem;" title="${u.name}">${u.avatar}</div>` : '';
        }).join('');

        return `
            <div class="glass-panel reward-card" style="text-align:left;">
                <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
                    <span class="badge ${badge}">${p.status}</span>
                    <button class="btn btn-secondary btn-sm" onclick="editProject('${p.id}')"><i class="fas fa-edit"></i> Edit</button>
                </div>
                <h4 style="margin-bottom:8px;">${p.name}</h4>
                <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:16px; flex:1;">${p.description}</p>
                <div style="margin-bottom:12px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.75rem; margin-bottom:4px;"><span>Progress</span><span id="txt-${p.id}">${p.progress}%</span></div>
                    <input type="range" min="0" max="100" value="${p.progress}" style="width:100%; accent-color:var(--primary);" oninput="document.getElementById('txt-${p.id}').innerText=this.value+'%'" onchange="updateProjProgress('${p.id}', this.value)">
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="font-size:0.75rem; color:var(--text-muted);"><i class="far fa-clock"></i> ${p.deadline}</div>
                    <div style="display:flex; gap:4px;">${avatars}</div>
                </div>
            </div>
        `;
    }).join('');
}

function updateProjProgress(id, val) {
    let projs = Storage.get('projects') || [];
    let p = projs.find(x=>x.id===id);
    if(p) {
        p.progress = parseInt(val);
        if(p.progress === 0) p.status = 'Not Started';
        else if(p.progress === 100) p.status = 'Completed';
        else p.status = 'In Progress';
        Storage.set('projects', projs);
        showToast('Project progress updated.', 'success');
        renderProjects();
        renderOverview();
    }
}

function openAddProjectModal() {
    const emps = (Storage.get('users')||[]).filter(u=>u.role==='employee');
    const opts = emps.map(e=>`<option value="${e.id}">${e.name} (${e.department})</option>`).join('');
    
    document.getElementById('modal-body-dyn').innerHTML = `
        <h3>Add Project</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <form id="addProjForm">
            <div class="input-group"><label>Name</label><input type="text" id="np-name" class="input-field" required></div>
            <div class="input-group"><label>Description</label><textarea id="np-desc" class="input-field" rows="2" required></textarea></div>
            <div class="input-group"><label>Deadline</label><input type="date" id="np-dead" class="input-field" required></div>
            <div class="input-group"><label>Initial Progress (%)</label><input type="number" id="np-prog" class="input-field" value="0" min="0" max="100" required></div>
            <div class="input-group"><label>Assign Team (Ctrl+Click for multiple)</label>
                <select id="np-team" class="input-field" multiple style="height:100px;">${opts}</select>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; margin-top:16px;">Create Project</button>
        </form>
    `;
    openModal();
    document.getElementById('addProjForm').onsubmit = (e) => {
        e.preventDefault();
        const sel = document.getElementById('np-team');
        const team = Array.from(sel.selectedOptions).map(o=>o.value);
        const prog = parseInt(document.getElementById('np-prog').value);
        let status = 'In Progress';
        if(prog===0) status = 'Not Started';
        if(prog===100) status = 'Completed';

        const projs = Storage.get('projects') || [];
        projs.push({
            id: 'p_'+Date.now(),
            name: document.getElementById('np-name').value,
            description: document.getElementById('np-desc').value,
            deadline: document.getElementById('np-dead').value,
            progress: prog, status, team
        });
        Storage.set('projects', projs);
        showToast('Project created successfully.', 'success');
        closeModal();
        renderProjects();
        renderOverview();
    };
}

function editProject(id) {
    let projs = Storage.get('projects') || [];
    let p = projs.find(x=>x.id===id);
    const emps = (Storage.get('users')||[]).filter(u=>u.role==='employee');
    const opts = emps.map(e=>`<option value="${e.id}" ${p.team.includes(e.id)?'selected':''}>${e.name} (${e.department})</option>`).join('');

    document.getElementById('modal-body-dyn').innerHTML = `
        <h3>Edit Project</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <form id="editProjForm">
            <div class="input-group"><label>Name</label><input type="text" id="ep-name" class="input-field" value="${p.name}" required></div>
            <div class="input-group"><label>Description</label><textarea id="ep-desc" class="input-field" rows="2" required>${p.description}</textarea></div>
            <div class="input-group"><label>Deadline</label><input type="date" id="ep-dead" class="input-field" value="${p.deadline}" required></div>
            <div class="input-group"><label>Assign Team</label>
                <select id="ep-team" class="input-field" multiple style="height:100px;">${opts}</select>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; margin-top:16px;">Save Changes</button>
        </form>
    `;
    openModal();
    document.getElementById('editProjForm').onsubmit = (e) => {
        e.preventDefault();
        const sel = document.getElementById('ep-team');
        p.team = Array.from(sel.selectedOptions).map(o=>o.value);
        p.name = document.getElementById('ep-name').value;
        p.description = document.getElementById('ep-desc').value;
        p.deadline = document.getElementById('ep-dead').value;
        Storage.set('projects', projs);
        showToast('Project updated.', 'success');
        closeModal();
        renderProjects();
    };
}

// Attendance
function renderAttendance() {
    const dp = document.getElementById('att-date-picker');
    if(!dp.value) dp.value = new Date().toISOString().split('T')[0];
    const date = dp.value;
    
    const users = Storage.get('users') || [];
    const emps = users.filter(u=>u.role==='employee');
    let att = Storage.get('attendance') || {};

    // Daily Table
    const body = document.getElementById('att-table-body');
    body.innerHTML = emps.map(e => {
        const key = `${e.id}_${date}`;
        if(!att[key]) {
            const isWeekend = new Date(date).getDay()===0 || new Date(date).getDay()===6;
            att[key] = { status: isWeekend?'Weekend':'Absent', checkIn:null, checkOut:null, hours:0 };
        }
        const a = att[key];
        return `
            <tr>
                <td><div style="display:flex; align-items:center; gap:8px;"><div class="avatar" style="width:24px; height:24px; font-size:0.6rem;">${e.avatar}</div>${e.name}</div></td>
                <td>${e.department}</td>
                <td>${a.checkIn||'-'}</td><td>${a.checkOut||'-'}</td><td>${a.hours}</td>
                <td>
                    <select class="input-field" style="padding:4px; font-size:0.8rem;" onchange="updateAttStatus('${key}', this.value)">
                        <option value="Present" ${a.status==='Present'?'selected':''}>Present</option>
                        <option value="Absent" ${a.status==='Absent'?'selected':''}>Absent</option>
                        <option value="Leave" ${a.status==='Leave'?'selected':''}>Leave</option>
                        <option value="Weekend" ${a.status==='Weekend'?'selected':''}>Weekend</option>
                    </select>
                </td>
            </tr>
        `;
    }).join('');

    Storage.set('attendance', att); // Save any initialized days

    // Monthly Overview
    const mBody = document.getElementById('att-monthly-body');
    const monthStr = date.substring(0,7);
    mBody.innerHTML = emps.map(e => {
        let p=0, ab=0, l=0, tot=0;
        Object.keys(att).forEach(k => {
            if(k.startsWith(e.id) && k.includes(monthStr)) {
                if(att[k].status !== 'Weekend') tot++;
                if(att[k].status === 'Present') p++;
                if(att[k].status === 'Absent') ab++;
                if(att[k].status === 'Leave') l++;
            }
        });
        const perc = tot>0 ? Math.round((p/tot)*100) : 0;
        let c = 'var(--success)'; if(perc<90) c = 'var(--warning)'; if(perc<75) c = 'var(--danger)';
        return `
            <tr>
                <td style="text-align:left;">${e.name}</td>
                <td style="color:${c}; font-weight:bold;">${perc}%</td>
                <td>${p}</td><td>${ab}</td><td>${l}</td>
            </tr>
        `;
    }).join('');
}

function updateAttStatus(key, val) {
    let att = Storage.get('attendance') || {};
    if(att[key]) {
        att[key].status = val;
        if(val==='Present') { att[key].checkIn='09:00'; att[key].checkOut='18:00'; att[key].hours=9; }
        else { att[key].checkIn=null; att[key].checkOut=null; att[key].hours=0; }
        Storage.set('attendance', att);
        showToast('Attendance updated', 'success');
        renderAttendance();
    }
}

// Salary
function renderSalary() {
    const emps = (Storage.get('users') || []).filter(u=>u.role==='employee');
    document.getElementById('sal-table-body').innerHTML = emps.map(e => {
        const s = e.salary;
        const net = s.basic + s.hra + s.allowances - s.deductions;
        return `
            <tr>
                <td>${e.name}</td><td>${e.department}</td>
                <td>₹${s.basic.toLocaleString()}</td><td>₹${s.hra.toLocaleString()}</td>
                <td>₹${s.allowances.toLocaleString()}</td><td style="color:var(--danger);">₹${s.deductions.toLocaleString()}</td>
                <td style="font-weight:bold; color:var(--primary);">₹${net.toLocaleString()}</td>
                <td><button class="btn btn-secondary btn-sm" onclick="editSalary('${e.id}')">Edit</button></td>
            </tr>
        `;
    }).join('');
}

function editSalary(id) {
    const u = Storage.getUser(id);
    const s = u.salary;
    document.getElementById('modal-body-dyn').innerHTML = `
        <h3>Update Salary: ${u.name}</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <div class="input-group"><label>Basic Salary</label><input type="number" id="es-base" value="${s.basic}" class="input-field"></div>
        <div class="input-group"><label>HRA</label><input type="number" id="es-hra" value="${s.hra}" class="input-field"></div>
        <div class="input-group"><label>Allowances</label><input type="number" id="es-all" value="${s.allowances}" class="input-field"></div>
        <div class="input-group"><label>Deductions</label><input type="number" id="es-ded" value="${s.deductions}" class="input-field"></div>
        <button class="btn btn-primary" style="width:100%; justify-content:center;" onclick="saveSalary('${id}')">UPDATE SALARY</button>
    `;
    openModal();
}

function saveSalary(id) {
    const u = Storage.getUser(id);
    u.salary = {
        basic: parseInt(document.getElementById('es-base').value),
        hra: parseInt(document.getElementById('es-hra').value),
        allowances: parseInt(document.getElementById('es-all').value),
        deductions: parseInt(document.getElementById('es-ded').value)
    };
    Storage.updateUser(u);
    showToast('Salary updated.', 'success');
    closeModal();
    renderSalary();
}

// Performance
let adminDeptChart = null;
function renderPerformance() {
    const emps = (Storage.get('users') || []).filter(u=>u.role==='employee');
    
    // Leaderboard
    const sorted = [...emps].sort((a,b) => {
        let sa = a.performance.length ? a.performance[a.performance.length-1].score : 0;
        let sb = b.performance.length ? b.performance[b.performance.length-1].score : 0;
        return sb - sa;
    }).slice(0,5);

    document.getElementById('perf-lb-body').innerHTML = sorted.map((e,i) => {
        const p = e.performance.length ? e.performance[e.performance.length-1] : {score:0,tasks:0,rating:0};
        const stars = '★'.repeat(p.rating) + '☆'.repeat(5-p.rating);
        return `<tr><td>${i+1}</td><td>${e.name}</td><td>${e.department}</td><td style="color:var(--success); font-weight:bold;">${p.score}%</td><td>${p.tasks}</td><td style="color:var(--primary);">${stars}</td></tr>`;
    }).join('');

    // All table
    document.getElementById('perf-table-body').innerHTML = emps.map(e => {
        const perf = e.performance;
        const p = perf.length ? perf[perf.length-1] : {score:0,tasks:0,rating:0};
        const stars = '★'.repeat(p.rating) + '☆'.repeat(5-p.rating);
        
        // Inline SVG Sparkline for 6M trend
        let spark = '-';
        if(perf.length >= 2) {
            const scores = perf.slice(-6).map(x=>x.score);
            const min = Math.min(...scores);
            const max = Math.max(...scores);
            const range = max - min || 1;
            const points = scores.map((s, idx) => {
                const x = (idx / (scores.length-1)) * 100;
                const y = 30 - (((s - min) / range) * 30);
                return `${x},${y}`;
            }).join(' ');
            spark = `<svg width="100" height="30" viewBox="0 -5 100 40"><polyline fill="none" stroke="var(--primary)" stroke-width="2" points="${points}"/></svg>`;
        }

        return `<tr><td>${e.name}</td><td>${e.department}</td><td style="font-weight:bold;">${p.score}%</td><td>${p.tasks}</td><td>${spark}</td><td style="color:var(--primary);">${stars}</td>
            <td><button class="btn btn-secondary btn-sm" onclick="editPerformance('${e.id}')">Edit</button></td></tr>`;
    }).join('');

    // Dept Chart
    const depts = {};
    emps.forEach(e => {
        if(!depts[e.department]) depts[e.department] = [];
        if(e.performance.length) depts[e.department].push(e.performance[e.performance.length-1].score);
    });
    const lbls = Object.keys(depts);
    const dats = lbls.map(d => depts[d].length ? depts[d].reduce((a,b)=>a+b,0)/depts[d].length : 0);

    const ctx = document.getElementById('adminPerfDeptChart');
    if(adminDeptChart) adminDeptChart.destroy();
    adminDeptChart = new Chart(ctx, {
        type: 'bar',
        data: { labels: lbls, datasets: [{ label: 'Avg Score', data: dats, backgroundColor: '#00C896' }] },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}

let tempRating = 5;
function editPerformance(id) {
    const u = Storage.getUser(id);
    tempRating = 5;
    const mths = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const currM = mths[new Date().getMonth()];

    document.getElementById('modal-body-dyn').innerHTML = `
        <h3>Edit Performance: ${u.name}</h3>
        <hr style="border-color:var(--border-color); margin:16px 0;">
        <form id="perfForm">
            <div class="input-group"><label>Month</label><input type="text" id="pf-month" class="input-field" value="${currM}" required></div>
            <div class="input-group">
                <label>Score %: <span id="pf-sc-val">90</span></label>
                <input type="range" id="pf-score" class="input-field" min="0" max="100" value="90" oninput="document.getElementById('pf-sc-val').innerText=this.value" required style="accent-color:var(--primary);">
            </div>
            <div class="input-group"><label>Tasks Completed</label><input type="number" id="pf-tasks" class="input-field" value="20" required></div>
            <div class="input-group">
                <label>Rating (1-5)</label>
                <div style="font-size:1.5rem; color:var(--primary); cursor:pointer;" id="pf-stars-edit">
                    <span onclick="setRating(1)">★</span><span onclick="setRating(2)">★</span><span onclick="setRating(3)">★</span><span onclick="setRating(4)">★</span><span onclick="setRating(5)">★</span>
                </div>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center; margin-top:16px;">Save Performance</button>
        </form>
    `;
    openModal();
    document.getElementById('perfForm').onsubmit = (e) => {
        e.preventDefault();
        const score = parseInt(document.getElementById('pf-score').value);
        u.performance.push({
            month: document.getElementById('pf-month').value,
            score, tasks: parseInt(document.getElementById('pf-tasks').value), rating: tempRating
        });
        // Auto give points if score > 90
        if(score > 90) {
            u.points += 8;
            const log = Storage.get('points_log') || [];
            log.push({ id:'pl_'+Date.now(), userId:u.id, points:8, reason:'Performance Score > 90%', date:new Date().toISOString().split('T')[0], giver:'System' });
            Storage.set('points_log', log);
            Storage.addNotification(u.id, 'You earned 8 points for excellent performance!', 'success');
        }
        Storage.updateUser(u);
        showToast('Performance recorded', 'success');
        closeModal();
        renderPerformance();
    };
}
function setRating(r) {
    tempRating = r;
    const html = '★'.repeat(r) + '☆'.repeat(5-r);
    document.getElementById('pf-stars-edit').innerHTML = [1,2,3,4,5].map(i=>`<span onclick="setRating(${i})">${i<=r?'★':'☆'}</span>`).join('');
}

// Leaves
function renderLeaveQueue(filter) {
    document.querySelectorAll('#v-leave .btn').forEach(b => b.className = 'btn btn-secondary');
    if(filter==='All') document.getElementById('btn-lv-all').className='btn btn-primary';
    if(filter==='Pending') document.getElementById('btn-lv-pen').className='btn btn-primary';
    if(filter==='Approved') document.getElementById('btn-lv-app').className='btn btn-primary';
    if(filter==='Rejected') document.getElementById('btn-lv-rej').className='btn btn-primary';

    let leaves = Storage.get('leaves') || [];
    if(filter !== 'All') leaves = leaves.filter(l => l.status === filter);
    leaves.reverse();

    const users = Storage.get('users') || [];
    const body = document.getElementById('admin-leave-body');

    if(leaves.length === 0) { body.innerHTML = '<tr><td colspan="9" style="text-align:center; opacity:0.5;">No leave requests.</td></tr>'; return; }

    body.innerHTML = leaves.map(l => {
        const u = users.find(x=>x.id===l.userId) || {};
        let stat = `<span class="badge badge-warning">${l.status}</span>`;
        if(l.status==='Approved') stat = `<span class="badge badge-success">${l.status}</span>`;
        if(l.status==='Rejected') stat = `<span class="badge badge-danger">${l.status}</span>`;

        let acts = '-';
        if(l.status === 'Pending') {
            acts = `
                <div style="display:flex; gap:8px;">
                    <button class="btn btn-success btn-sm" style="background:var(--success); color:#fff; border:none;" onclick="processLeave('${l.id}', 'Approved')"><i class="fas fa-check"></i></button>
                    <button class="btn btn-danger btn-sm" onclick="processLeave('${l.id}', 'Rejected')"><i class="fas fa-times"></i></button>
                </div>
            `;
        }

        return `<tr><td>${u.name}</td><td>${u.department}</td><td>${l.type}</td><td>${l.from}</td><td>${l.to}</td><td>${l.days}</td><td>${l.reason}</td><td>${stat}</td><td>${acts}</td></tr>`;
    }).join('');
}

function processLeave(id, status) {
    let leaves = Storage.get('leaves') || [];
    let l = leaves.find(x=>x.id===id);
    if(!l) return;

    if(status === 'Rejected') {
        const r = prompt('Enter reason for rejection:');
        if(r===null) return;
        l.remarks = r;
        Storage.addNotification(l.userId, `Your leave request was rejected: ${r}`, 'error');
    } else {
        l.remarks = 'Approved';
        Storage.addNotification(l.userId, `Your leave request was approved.`, 'success');
    }
    
    l.status = status;
    Storage.set('leaves', leaves);
    showToast(`Leave ${status}`, 'success');
    renderLeaveQueue('All');
    renderOverview();
}

// Chat
let currentChannel = 'general';
function switchChannel(ch, el) {
    currentChannel = ch;
    document.querySelectorAll('.channel-link').forEach(c=>c.classList.remove('active'));
    el.classList.add('active');
    document.getElementById('chat-header').innerText = `# ${ch}`;
    markChannelSeen(ch);
    loadMessages();
}
function addEmoji(e) { document.getElementById('chat-input').value += e; }

// Track last seen message count per channel (admin)
function getChatSeenKey(ch) { return `chat_seen_${currentUser.id}_${ch}`; }
function getChannelMsgCount(ch) {
    return ((Storage.get('messages') || []).filter(m => m.channel === ch)).length;
}
function markChannelSeen(ch) {
    Storage.set(getChatSeenKey(ch), getChannelMsgCount(ch));
    updateChatBadge();
}
function updateChatBadge() {
    const channels = ['general','announcements','hr-queries','celebrations'];
    let totalUnread = 0;
    channels.forEach(ch => {
        const seen = Storage.get(getChatSeenKey(ch)) || 0;
        const total = getChannelMsgCount(ch);
        totalUnread += Math.max(0, total - seen);
    });
    const badge = document.getElementById('chat-nav-badge');
    if (badge) {
        if (totalUnread > 0) {
            badge.style.display = 'inline-block';
            badge.innerText = totalUnread > 99 ? '99+' : totalUnread;
        } else {
            badge.style.display = 'none';
        }
    }
}

function initChat() {
    markChannelSeen(currentChannel);
    loadMessages();
    if(!chatInterval) chatInterval = setInterval(() => { loadMessages(); updateChatBadge(); }, 3000);
    updateChatBadge();
}
function loadMessages() {
    const msgs = Storage.get('messages') || [];
    const chMsgs = msgs.filter(m => m.channel === currentChannel);
    const win = document.getElementById('chat-messages');
    if(chMsgs.length === 0) { win.innerHTML = '<div style="text-align:center; opacity:0.5; margin-top:auto; margin-bottom:auto;">No messages yet.</div>'; return; }
    
    win.innerHTML = chMsgs.map(m => {
        const isMe = m.senderId === currentUser.id;
        return `
            <div class="chat-bubble ${isMe ? 'mine' : 'others'}">
                <div style="font-size:0.75rem; color:var(--text-muted); margin-bottom:4px; display:flex; justify-content:space-between;">
                    <span>${isMe ? 'You (Admin)' : m.senderName}</span>
                    <span style="margin-left:12px;">${m.time}</span>
                </div>
                <div>${m.text}</div>
            </div>
        `;
    }).join('');
    win.scrollTop = win.scrollHeight;
}
function sendMessage() {
    const inp = document.getElementById('chat-input');
    const txt = inp.value.trim();
    if(!txt) return;
    const msgs = Storage.get('messages') || [];
    msgs.push({
        id: 'm_'+Date.now(), channel: currentChannel,
        senderId: currentUser.id, senderName: 'HR Manager',
        text: txt, time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
    });
    Storage.set('messages', msgs);
    markChannelSeen(currentChannel);
    inp.value = '';
    loadMessages();
}

// Rewards
function renderRewards() {
    const users = Storage.get('users') || [];
    const emps = users.filter(u=>u.role==='employee');
    const depts = [...new Set(emps.map(e=>e.department))];

    // Give Points Select
    const tgt = document.getElementById('pt-target');
    let opts = '<optgroup label="Individuals">';
    opts += emps.map(e=>`<option value="u_${e.id}">${e.name} (${e.department})</option>`).join('');
    opts += '</optgroup><optgroup label="Teams">';
    opts += depts.map(d=>`<option value="d_${d}">All ${d}</option>`).join('');
    opts += '</optgroup>';
    tgt.innerHTML = opts;

    document.getElementById('pt-amount').oninput = (e) => {
        document.getElementById('pt-val-preview').innerText = `= ₹${((parseInt(e.target.value)||0) * POINT_VALUE_INR).toLocaleString()}`;
    };

    // Set Honors
    const honorOpts = '<option value="">-- Select Employee --</option>' + emps.map(e=>`<option value="${e.id}">${e.name}</option>`).join('');
    document.getElementById('eotmSelect').innerHTML = honorOpts;
    document.getElementById('eotySelect').innerHTML = honorOpts;
    document.getElementById('eotmSelect').value = Storage.get('employee_of_month') || '';
    document.getElementById('eotySelect').value = Storage.get('employee_of_year') || '';
    document.getElementById('yeToggle').checked = Storage.get('year_end_enabled') || false;

    // Leaderboard
    const sorted = [...emps].sort((a,b)=>b.points - a.points).slice(0,10);
    document.getElementById('rew-lb-body').innerHTML = sorted.map((e,i) => `
        <tr><td>${i+1}</td><td><div style="display:flex; align-items:center; gap:8px;"><div class="avatar" style="width:20px; height:20px; font-size:0.5rem;">${e.avatar}</div>${e.name}</div></td><td style="font-weight:bold; color:var(--primary);">${e.points}</td></tr>
    `).join('');

    // Log
    const log = Storage.get('points_log') || [];
    document.getElementById('rew-log-body').innerHTML = log.reverse().map(l => {
        const u = Storage.getUser(l.userId);
        const name = u ? u.name : 'Unknown';
        const c = l.points>0?'var(--success)':'var(--danger)';
        const sign = l.points>0?'+':'';
        return `<tr><td>${l.date}</td><td>${name}</td><td style="color:${c}; font-weight:bold;">${sign}${l.points}</td><td>₹${Math.abs(l.points*POINT_VALUE_INR).toLocaleString()}</td><td>${l.reason}</td><td>${l.giver}</td></tr>`;
    }).join('');

    // Requests
    const reqs = Storage.get('redemption_requests') || [];
    document.getElementById('rew-reqs-body').innerHTML = reqs.reverse().map(r => {
        return `
            <tr><td>${r.date}</td><td>${r.name}</td><td>${r.item}</td><td>${r.points}</td>
            <td>
                <select class="input-field" style="padding:4px; font-size:0.8rem;" onchange="updateReqStatus('${r.id}', this.value)">
                    <option value="Pending" ${r.status==='Pending'?'selected':''}>Pending</option>
                    <option value="Processing" ${r.status==='Processing'?'selected':''}>Processing</option>
                    <option value="Delivered" ${r.status==='Delivered'?'selected':''}>Delivered</option>
                </select>
            </td></tr>`;
    }).join('');
}

document.getElementById('givePointsForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = document.getElementById('pt-target').value;
    const pts = parseInt(document.getElementById('pt-amount').value);
    const reason = document.getElementById('pt-reason').value;
    
    let users = Storage.get('users') || [];
    const log = Storage.get('points_log') || [];
    const date = new Date().toISOString().split('T')[0];

    if(t.startsWith('u_')) {
        const uid = t.replace('u_','');
        const u = users.find(x=>x.id===uid);
        if(u) {
            u.points += pts;
            log.push({ id:'pl_'+Date.now(), userId:uid, points:pts, reason, date, giver:'Admin' });
            Storage.addNotification(uid, `You received ${pts} points: ${reason}`, 'success');
            showToast(`${pts} points awarded to ${u.name}`, 'success');
        }
    } else if(t.startsWith('d_')) {
        const dpt = t.replace('d_','');
        users.forEach(u => {
            if(u.role==='employee' && u.department===dpt) {
                u.points += pts;
                log.push({ id:'pl_'+Date.now()+Math.random(), userId:u.id, points:pts, reason:`Team Award: ${reason}`, date, giver:'Admin' });
                Storage.addNotification(u.id, `Your team received ${pts} points: ${reason}`, 'success');
            }
        });
        showToast(`${pts} points awarded to team ${dpt}`, 'success');
    }
    
    Storage.set('users', users);
    Storage.set('points_log', log);
    e.target.reset();
    document.getElementById('pt-val-preview').innerText = '= ₹0';
    renderRewards();
});

function updateHonor(type, val) {
    if(type==='month') { Storage.set('employee_of_month', val); showToast('Employee of the Month updated', 'success'); }
    if(type==='year') { Storage.set('employee_of_year', val); showToast('Employee of the Year updated', 'success'); }
    renderOverview();
}
function toggleYearEndWindow() {
    Storage.set('year_end_enabled', document.getElementById('yeToggle').checked);
    showToast('Year-End window updated', 'success');
}
function updateReqStatus(id, stat) {
    let reqs = Storage.get('redemption_requests') || [];
    let r = reqs.find(x=>x.id===id);
    if(r) {
        r.status = stat;
        Storage.set('redemption_requests', reqs);
        Storage.addNotification(r.userId, `Your redemption for ${r.item} is now ${stat}.`, 'info');
        showToast('Status updated', 'success');
    }
}

// Announcements
function renderAnnouncements() {
    const anns = Storage.get('announcements') || [];
    document.getElementById('ann-feed').innerHTML = anns.map(a => `
        <div style="background:rgba(0,0,0,0.2); padding:16px; border-radius:8px; border-left:4px solid var(--primary);">
            <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
                <span class="badge badge-info">${a.category}</span>
                <div>
                    <span style="font-size:0.8rem; color:var(--text-muted); margin-right:12px;">${a.date}</span>
                    <button class="btn btn-danger btn-sm" style="padding:2px 6px;" onclick="deleteAnnouncement(${a.id})"><i class="fas fa-trash"></i></button>
                </div>
            </div>
            <div style="font-weight:bold; font-size:1.1rem; margin-bottom:8px;">${a.title}</div>
            <div style="color:var(--text-muted); font-size:0.9rem;">${a.message}</div>
        </div>
    `).join('');
}

document.getElementById('annForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const anns = Storage.get('announcements') || [];
    anns.unshift({
        id: Date.now(),
        title: document.getElementById('ann-title').value,
        category: document.getElementById('ann-cat').value,
        message: document.getElementById('ann-msg').value,
        date: new Date().toISOString().split('T')[0],
        author: 'HR Manager'
    });
    Storage.set('announcements', anns);
    
    // Notify all employees
    const emps = (Storage.get('users')||[]).filter(u=>u.role==='employee');
    emps.forEach(emp => Storage.addNotification(emp.id, `New Announcement: ${document.getElementById('ann-title').value}`, 'info'));

    showToast('Announcement posted.', 'success');
    e.target.reset();
    renderAnnouncements();
});

function deleteAnnouncement(id) {
    if(!confirm('Delete this announcement?')) return;
    let anns = Storage.get('announcements') || [];
    anns = anns.filter(a => a.id !== id);
    Storage.set('announcements', anns);
    showToast('Announcement deleted.', 'success');
    renderAnnouncements();
}

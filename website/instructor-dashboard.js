import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, updateDoc, collection, getDocs, serverTimestamp, query, where, orderBy, addDoc, setDoc, arrayUnion, deleteDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Core Elements
let userNameEl, userEmailEl, logoutBtn, clock;
let currentUserData = null;
let currentTrackingStudent = null;
let currentTrackingCourse = null;

// Global Modal Functions
window.openTaskModal = (studentId, studentName) => {
    console.log(`[TaskModal] Opening for student: ${studentId}`);
    document.getElementById('targetStudentId').value = studentId;
    document.getElementById('targetStudentName').innerText = studentName;
    document.getElementById('assignTaskModal').style.display = 'flex';
};

window.closeTaskModal = () => {
    document.getElementById('assignTaskModal').style.display = 'none';
};

window.openModuleModal = async (studentId, studentName, courseName) => {
    currentTrackingStudent = studentId;
    document.getElementById('checklistStudentName').innerText = studentName;
    document.getElementById('checklistCourseName').innerText = courseName;
    document.getElementById('moduleChecklistModal').style.display = 'flex';
    
    const checklistDiv = document.getElementById('moduleChecklist');
    let completed = []; 
    
    try {
        let baseCourseName = courseName.split(' - ')[0].trim();
        let templateDoc = await getDoc(doc(db, "course_templates", baseCourseName));
        
        if (!templateDoc.exists() && baseCourseName.toLowerCase().endsWith(' services')) {
            const fallbackName = baseCourseName.replace(/ services$/i, '').trim();
            templateDoc = await getDoc(doc(db, "course_templates", fallbackName));
            if (templateDoc.exists()) baseCourseName = fallbackName;
        } else if (!templateDoc.exists() && baseCourseName.toLowerCase().endsWith(' service')) {
            const fallbackName = baseCourseName.replace(/ service$/i, '').trim();
            templateDoc = await getDoc(doc(db, "course_templates", fallbackName));
            if (templateDoc.exists()) baseCourseName = fallbackName;
        }

        const globalModules = templateDoc.exists() ? templateDoc.data().modules || [] : [];
        const userDoc = await getDoc(doc(db, "users", studentId));
        const userData = userDoc.data();
        const enrollment = (userData.enrolledCourses || []).find(c => c.name === courseName);
        
        const rawCompleted = enrollment ? (enrollment.completedModules || []) : [];
        completed = rawCompleted.map(item => typeof item === 'string' ? { name: item, date: new Date().toISOString().split('T')[0] } : item);

        if (globalModules.length === 0) {
            checklistDiv.innerHTML = `<div class="empty-state"><p>No modules defined for "${baseCourseName}" yet.</p></div>`;
            return;
        }

        checklistDiv.innerHTML = '';
        globalModules.forEach(mod => {
            const modName = typeof mod === 'string' ? mod : mod.name;
            const modLink = typeof mod === 'string' ? null : mod.link;
            const completionRecord = completed.find(c => c.name === modName);
            
            const item = document.createElement('div');
            item.className = 'checklist-item';
            item.style = 'display: flex; align-items: center; gap: 10px; margin-bottom: 10px; background: rgba(255,255,255,0.03); padding: 10px; border-radius: 6px;';
            
            item.innerHTML = `
                <input type="checkbox" ${completionRecord ? 'checked' : ''} data-name="${modName}" style="width: 18px; height: 18px; accent-color: #00ffcc;">
                <div class="mod-info" style="flex: 1;">
                    <span class="mod-name" style="color: #fff; font-size: 13px;">${modName}</span>
                    ${modLink ? `<a href="${modLink}" target="_blank" style="margin-left: 10px; font-size: 10px; color: #00ffcc;"><i class="fas fa-link"></i> Resource</a>` : ''}
                </div>
                <input type="date" class="mod-date" value="${completionRecord ? completionRecord.date : ''}" ${!completionRecord ? 'disabled' : ''} style="background: rgba(0,0,0,0.2); color: #fff; border: 1px solid #444; border-radius: 4px; font-size: 11px; padding: 5px;">
            `;

            const cb = item.querySelector('input[type="checkbox"]');
            const dateInput = item.querySelector('.mod-date');
            
            cb.onchange = () => {
                dateInput.disabled = !cb.checked;
                if (cb.checked) {
                    // Manual entry required - don't auto-fill today
                    if (!dateInput.value) {
                        dateInput.style.borderColor = '#ff3333';
                    }
                } else {
                    dateInput.value = '';
                    dateInput.style.borderColor = '#444';
                    completed = completed.filter(c => c.name !== modName);
                }
            };

            dateInput.onchange = () => {
                if (dateInput.value) {
                    dateInput.style.borderColor = '#00ffcc';
                    const existing = completed.find(c => c.name === modName);
                    if (existing) existing.date = dateInput.value;
                    else completed.push({ name: modName, date: dateInput.value });
                }
            };

            checklistDiv.appendChild(item);
        });
    } catch (error) {
        console.error("Error loading checklist:", error);
        checklistDiv.innerHTML = '<div class="error-state">Failed to load curriculum.</div>';
    }
    
    currentTrackingStudent = studentId;
    currentTrackingCourse = courseName;
};

window.closeModuleModal = () => {
    document.getElementById('moduleChecklistModal').style.display = 'none';
};

window.saveModuleProgress = async () => {
    if (!currentTrackingStudent || !currentTrackingCourse) return;
    const items = document.querySelectorAll('.checklist-item');
    const completed = [];
    let missingDates = false;

    items.forEach(item => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        const dateInput = item.querySelector('.mod-date');
        if (checkbox.checked) {
            if (!dateInput.value) {
                missingDates = true;
                dateInput.style.borderColor = '#ff3333';
            } else {
                completed.push({ name: checkbox.dataset.name, date: dateInput.value });
            }
        }
    });

    if (missingDates) {
        alert("Please enter completion dates for all checked modules.");
        return;
    }
    
    try {
        const userRef = doc(db, "users", currentTrackingStudent);
        const userDoc = await getDoc(userRef);
        const userData = userDoc.data();
        
        let baseCourseName = currentTrackingCourse.split(' - ')[0].trim();
        let templateDoc = await getDoc(doc(db, "course_templates", baseCourseName));
        
        if (!templateDoc.exists() && baseCourseName.toLowerCase().endsWith(' services')) {
            const fallbackName = baseCourseName.replace(/ services$/i, '').trim();
            templateDoc = await getDoc(doc(db, "course_templates", fallbackName));
            if (templateDoc.exists()) baseCourseName = fallbackName;
        } else if (!templateDoc.exists() && baseCourseName.toLowerCase().endsWith(' service')) {
            const fallbackName = baseCourseName.replace(/ service$/i, '').trim();
            templateDoc = await getDoc(doc(db, "course_templates", fallbackName));
            if (templateDoc.exists()) baseCourseName = fallbackName;
        }
        
        const globalModules = templateDoc.exists() ? (templateDoc.data().modules || []) : [];
        const totalModules = globalModules.length;
        
        const updatedEnrolled = userData.enrolledCourses.map(c => {
            if (c.name === currentTrackingCourse) {
                // If template has 0 modules, progress must be 0
                const progress = totalModules > 0 ? Math.round((completed.length / totalModules) * 100) : 0;
                return { ...c, completedModules: completed, progress: progress };
            }
            return c;
        });

        await updateDoc(userRef, { enrolledCourses: updatedEnrolled });
        alert("Operative progress updated.");
        closeModuleModal();
        fetchInstructorData();
    } catch (e) { alert("Update failed: " + e.message); }
};

const initElements = () => {
    userNameEl = document.getElementById('userName');
    userEmailEl = document.getElementById('userEmail');
    logoutBtn = document.getElementById('logoutBtn');
    clock = document.getElementById('clock');
};

onAuthStateChanged(auth, async (user) => {
    if (!userNameEl) initElements();
    
    if (user) {
        if (userNameEl) userNameEl.innerText = user.displayName || "Instructor";
        if (userEmailEl) userEmailEl.innerText = user.email;
        
        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
                currentUserData = userDoc.data();
                const role = (currentUserData.role || "").toLowerCase();
                const isInstructorRole = role.includes('instructor');
                const isAdminRole = role.includes('admin') || role.includes('administrator');

                if (!isInstructorRole && !isAdminRole) {
                    alert("ACCESS DENIED: Insufficient Security Clearance.");
                    window.location.href = "dashboard.html";
                    return;
                }

                fetchInstructorData();
                setupForms();
                
                const settingsBio = document.getElementById('settingsBio');
                const settingsName = document.getElementById('settingsName');
                const settingsEmail = document.getElementById('settingsEmail');
                if (settingsBio) settingsBio.value = currentUserData.bio || "";
                if (settingsName) settingsName.value = user.displayName || "";
                if (settingsEmail) settingsEmail.value = user.email;

                console.log("Instructor Command Center Ready.");
            } else {
                alert("Profile not found. Redirecting...");
                window.location.href = "login.html";
            }
        } catch (error) {
            console.error("Data error:", error);
        }
    } else {
        window.location.href = "login.html";
    }
});

async function fetchInstructorData() {
    try {
        const role = (currentUserData.role || "").toLowerCase();
        let q;
        
        if (role === 'admin') {
            q = collection(db, "users"); // Admin can see all
        } else {
            // Instructors must use a filtered query to satisfy security rules
            q = query(collection(db, "users"), where("instructorId", "==", auth.currentUser.uid));
        }

        const usersSnapshot = await getDocs(q);
        let allUsers = [];
        usersSnapshot.forEach(doc => allUsers.push({ id: doc.id, ...doc.data() }));

        allUsers.sort((a, b) => {
            const timeA = a.createdAt?.seconds || (a.createdAt ? new Date(a.createdAt).getTime() / 1000 : 0);
            const timeB = b.createdAt?.seconds || (b.createdAt ? new Date(b.createdAt).getTime() / 1000 : 0);
            return timeB - timeA;
        });

        // PRE-FETCH TEMPLATES FOR REAL-TIME CALCULATION
        const templatesSnap = await getDocs(collection(db, "course_templates"));
        const templates = {};
        templatesSnap.forEach(doc => { templates[doc.id] = doc.data(); });

        const students = allUsers.filter(u => {
            // Show any student assigned to this instructor, regardless of enrollment status
            const role = (currentUserData.role || "").toLowerCase();
            if (role === 'admin') return true; 
            return u.instructorId === auth.currentUser.uid; 
        });
        
        if (document.getElementById('statStudents')) document.getElementById('statStudents').innerText = students.length;
        
        const uniqueCourses = new Set();
        students.forEach(s => s.enrolledCourses.forEach(c => uniqueCourses.add(c.name)));
        if (document.getElementById('statCourses')) document.getElementById('statCourses').innerText = uniqueCourses.size;

        const recentStudentsList = document.getElementById('recentStudentsList');
        if (recentStudentsList) {
            const recent = students.slice(0, 5);
            if (recent.length === 0) {
                recentStudentsList.innerHTML = '<div class="empty-state"><p>No assigned operatives found.</p></div>';
            } else {
                recentStudentsList.innerHTML = recent.map(s => {
                    const courses = (s.enrolledCourses && s.enrolledCourses.length > 0) 
                        ? s.enrolledCourses.map(c => c.name).join(', ')
                        : (s.pendingPayment?.name || "Access Pending");
                    return `
                        <div class="course-mini-item" style="border-left: 2px solid #00ffcc; margin-bottom: 8px;">
                            <div class="mini-info">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <h4 style="color: #fff; font-size: 13px;">${s.name || 'Unknown Operative'}</h4>
                                    <span style="font-size: 9px; color: #666;">${new Date(s.createdAt || Date.now()).toLocaleDateString()}</span>
                                </div>
                                <p style="font-size: 11px; color: #00ffcc; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${courses}</p>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }

        const instructorStudentList = document.getElementById('instructorStudentList');
        if (instructorStudentList) {
            if (students.length === 0) {
                instructorStudentList.innerHTML = '<tr><td colspan="5" style="text-align: center;">No operatives currently assigned.</td></tr>';
            } else {
                instructorStudentList.innerHTML = students.map(s => {
                    const enrolled = (s.enrolledCourses || []).map(c => {
                        // REAL-TIME PROGRESS SYNC
                        let baseName = c.name.split(' - ')[0].trim();
                        let template = templates[baseName];
                        if (!template && baseName.toLowerCase().endsWith(' services')) template = templates[baseName.replace(/ services$/i, '').trim()];
                        if (!template && baseName.toLowerCase().endsWith(' service')) template = templates[baseName.replace(/ service$/i, '').trim()];

                        const totalModules = template ? (template.modules || []).length : 0;
                        const completedCount = (c.completedModules || []).length;
                        
                        // If template is empty or missing, progress must be 0
                        const displayProgress = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;
                        
                        return `
                        <div onclick="openModuleModal('${s.id}', '${s.name}', '${c.name}')" style="margin-bottom: 5px; background: rgba(0,255,204,0.05); padding: 5px 8px; border-radius: 4px; border: 1px solid rgba(0,255,204,0.1); cursor: pointer; transition: 0.3s;" onmouseover="this.style.background='rgba(0,255,204,0.15)'" onmouseout="this.style.background='rgba(0,255,204,0.05)'">
                            <div style="display: flex; justify-content: space-between; font-size: 11px;">
                                <span style="color: #fff; font-weight: bold;"><i class="fas fa-list-check"></i> ${c.name}</span>
                                <span style="color: #00ffcc;">${displayProgress}%</span>
                            </div>
                            <div style="width: 100%; height: 2px; background: rgba(255,255,255,0.05); margin-top: 3px;">
                                <div style="width: ${displayProgress}%; height: 100%; background: #00ffcc;"></div>
                            </div>
                        </div>
                    `;}).join('');

                    return `
                        <tr>
                            <td>
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <div style="width: 35px; height: 35px; background: rgba(0,255,204,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; color: #00ffcc; border: 1px solid rgba(0,255,204,0.2);">
                                        ${(s.name || 'O')[0]}
                                    </div>
                                    <div>
                                        <div style="color: #fff; font-weight: bold;">${s.name || 'Unknown Operative'}</div>
                                        <div style="font-size: 10px; color: #666;">${s.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td style="min-width: 200px;">${enrolled}</td>
                            <td>
                                <div style="color: #ccc; font-size: 11px;">
                                    <i class="fas fa-phone-alt" style="color: #00ffcc; font-size: 9px;"></i> ${s.phone || 'N/A'}
                                </div>
                            </td>
                            <td>
                                <div style="font-size: 11px; color: #666;">
                                    ${new Date(s.createdAt || Date.now()).toLocaleDateString()}
                                </div>
                            </td>
                            <td>
                                <button onclick="openTaskModal('${s.id}', '${s.name || 'Operative'}')" class="btn-outline" style="padding: 6px 12px; font-size: 10px; border-color: #00ffcc; color: #00ffcc; white-space: nowrap;">
                                    <i class="fas fa-user-edit"></i> Assign Task
                                </button>
                            </td>
                        </tr>
                    `;
                }).join('');
            }
        }
        fetchPersonalTasks();
        fetchSyllabuses();
    } catch (err) { console.error("Fetch instructor data error:", err); }
}

async function fetchPersonalTasks() {
    const list = document.getElementById('activeTasksList');
    if (!list) return;

    try {
        const q = query(collection(db, "student_tasks"), orderBy("timestamp", "desc"));
        const snap = await getDocs(q);
        
        if (snap.empty) {
            list.innerHTML = '<div class="empty-state"><p>No individual tasks assigned yet.</p></div>';
            return;
        }

        list.innerHTML = snap.docs.map(doc => {
            const t = doc.data();
            return `
                <div class="course-mini-item" style="border-left: 3px solid #00ffcc; margin-bottom: 10px; background: rgba(255,255,255,0.02);">
                    <div class="mini-info">
                        <div style="display: flex; justify-content: space-between;">
                            <h4 style="color: #00ffcc;">${t.title}</h4>
                            <span style="font-size: 10px; color: #666;">For: ${t.studentName}</span>
                        </div>
                        <p style="font-size: 12px; color: #888; margin-top: 5px;">${t.description}</p>
                    </div>
                </div>
            `;
        }).join('');
    } catch (e) { console.error(e); }
}

async function fetchSyllabuses() {
    const list = document.getElementById('activeSyllabusList');
    if (!list) return;

    try {
        const q = query(collection(db, "course_materials"), orderBy("timestamp", "desc"));
        const snap = await getDocs(q);
        
        const syllabuses = snap.docs.filter(doc => doc.data().type === 'syllabus');

        if (syllabuses.length === 0) {
            list.innerHTML = '<div class="empty-state" style="padding: 10px; font-size: 11px;">No active roadmaps deployed.</div>';
            return;
        }

        list.innerHTML = syllabuses.map(doc => {
            const s = doc.data();
            return `
                <div style="background: rgba(255,255,255,0.02); padding: 10px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center;">
                    <div style="overflow: hidden; flex: 1;">
                        <div style="color: #00ffcc; font-size: 12px; font-weight: bold;">${s.course}</div>
                        <div style="font-size: 10px; color: #666; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${s.content}</div>
                    </div>
                    <button onclick="deleteSyllabus('${doc.id}', '${s.course}')" style="background: rgba(255,0,0,0.1); color: #ff4444; border: 1px solid rgba(255,68,68,0.2); padding: 5px 8px; border-radius: 4px; cursor: pointer; font-size: 10px; transition: 0.3s;" onmouseover="this.style.background='rgba(255,0,0,0.2)'" onmouseout="this.style.background='rgba(255,0,0,0.1)'">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>
            `;
        }).join('');
    } catch (e) { console.error("Syllabus fetch error:", e); }
}

window.deleteSyllabus = async (id, course) => {
    if (!confirm(`Are you sure you want to delete the syllabus for ${course}?`)) return;
    
    try {
        const instructorName = auth.currentUser.displayName || "Instructor";
        const instructorId = auth.currentUser.uid;

        await deleteDoc(doc(db, "course_materials", id));
        
        await addDoc(collection(db, "activity_log"), {
            action: 'DELETE_SYLLABUS',
            details: `Deleted syllabus for ${course}`,
            instructorName,
            instructorId,
            timestamp: serverTimestamp()
        });

        alert("Syllabus link removed from the grid.");
        fetchSyllabuses();
    } catch (e) { alert("Deletion failed: " + e.message); }
};

// FORM HANDLERS
const setupForms = () => {
    const syllabusForm = document.getElementById('syllabusForm');
    if (syllabusForm) {
        syllabusForm.onsubmit = async (e) => {
            console.log("[Syllabus] Submission triggered.");
            e.preventDefault();
            const course = document.getElementById('syllabusCourse').value;
            const link = document.getElementById('syllabusLink').value;
            const instructorName = auth.currentUser.displayName || "Instructor";
            const instructorId = auth.currentUser.uid;

            if (!course || !link) {
                alert("Please fill all fields.");
                return;
            }

            const submitBtn = syllabusForm.querySelector('button[type="submit"]');

            try {
                submitBtn.disabled = true;
                submitBtn.innerText = "Deploying...";

                await addDoc(collection(db, "course_materials"), {
                    type: 'syllabus',
                    course,
                    content: link,
                    isPdf: true,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                await addDoc(collection(db, "activity_log"), {
                    action: 'UPDATE_SYLLABUS',
                    details: `Updated syllabus link for ${course}`,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                alert("Syllabus link deployed successfully!");
                syllabusForm.reset();
                fetchSyllabuses();
                submitBtn.disabled = false;
                submitBtn.innerText = "Update Syllabus";
            } catch (e) { 
                console.error(e);
                alert("Operation failed: " + e.message); 
                submitBtn.disabled = false; 
                submitBtn.innerText = "Update Syllabus";
            }
        };
    }

    const assignmentForm = document.getElementById('assignmentForm');
    if (assignmentForm) {
        assignmentForm.onsubmit = async (e) => {
            e.preventDefault();
            const instructorName = auth.currentUser.displayName || "Instructor";
            const instructorId = auth.currentUser.uid;
            const title = document.getElementById('assignTitle').value;
            const course = document.getElementById('assignCourse').value;

            try {
                await addDoc(collection(db, "course_materials"), {
                    type: 'assignment',
                    title,
                    course,
                    deadline: document.getElementById('assignDeadline').value,
                    formLink: document.getElementById('assignFormLink').value,
                    description: document.getElementById('assignDesc').value,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                await addDoc(collection(db, "activity_log"), {
                    action: 'POST_ASSIGNMENT',
                    details: `Posted assignment "${title}" for ${course}`,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                alert("Assignment posted successfully.");
                assignmentForm.reset();
            } catch (e) { alert(e.message); }
        };
    }

    const meetingForm = document.getElementById('meetingForm');
    if (meetingForm) {
        meetingForm.onsubmit = async (e) => {
            e.preventDefault();
            const instructorName = auth.currentUser.displayName || "Instructor";
            const instructorId = auth.currentUser.uid;
            const course = document.getElementById('meetingCourse').value;
            const title = document.getElementById('meetingTitle').value;
            const url = document.getElementById('meetingUrl').value;
            const time = document.getElementById('meetingTime').value;

            try {
                await addDoc(collection(db, "live_sessions"), {
                    course,
                    title,
                    url,
                    time: new Date(time),
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                await addDoc(collection(db, "activity_log"), {
                    action: 'BROADCAST_MEETING',
                    details: `Broadcasted live session: "${title}" for ${course}`,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                alert("Live session broadcasted successfully.");
                meetingForm.reset();
            } catch (e) { alert(e.message); }
        };
    }

    const moduleManagerForm = document.getElementById('moduleManagerForm');
    if (moduleManagerForm) {
        moduleManagerForm.onsubmit = async (e) => {
            e.preventDefault();
            try {
                const course = document.getElementById('moduleCourse').value;
                const moduleName = document.getElementById('moduleName').value.trim();
                const moduleLink = document.getElementById('moduleLink').value.trim();
                const instructorName = auth.currentUser.displayName || "Instructor";
                const instructorId = auth.currentUser.uid;
                
                if (!course || !moduleName) return;

                const templateRef = doc(db, "course_templates", course);
                await setDoc(templateRef, {
                    modules: arrayUnion({ name: moduleName, link: moduleLink || null })
                }, { merge: true });

                await addDoc(collection(db, "activity_log"), {
                    action: 'ADD_MODULE',
                    details: `Added module "${moduleName}" to ${course}`,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                alert(`Module "${moduleName}" added to ${course}.`);
                moduleManagerForm.reset();
            } catch (e) { alert(e.message); }
        };
    }

    // Personal Tasks
    const personalTaskForm = document.getElementById('personalTaskForm');
    if (personalTaskForm) {
        personalTaskForm.onsubmit = async (e) => {
            e.preventDefault();
            const studentId = document.getElementById('targetStudentId').value;
            const studentName = document.getElementById('targetStudentName').innerText;
            const instructorName = auth.currentUser.displayName || "Instructor";
            const instructorId = auth.currentUser.uid;
            const title = document.getElementById('personalTaskTitle').value;

            try {
                await addDoc(collection(db, "student_tasks"), {
                    studentId,
                    studentName,
                    title,
                    description: document.getElementById('personalTaskDesc').value,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                await addDoc(collection(db, "activity_log"), {
                    action: 'ASSIGN_TASK',
                    details: `Assigned task "${title}" to ${studentName}`,
                    instructorName,
                    instructorId,
                    timestamp: serverTimestamp()
                });

                alert(`Task assigned to ${studentName}`);
                closeTaskModal();
                personalTaskForm.reset();
                fetchPersonalTasks();
            } catch (e) { alert(e.message); }
        };
    }
};

// Initialize Forms
setTimeout(setupForms, 1000);

// ... (Rest of existing code: Clock, Navigation, Logout, Broadcast Logic)
// Note: Keeping the rest of the file logic...


const populateUI = (data) => {
    // Basic shared logic
};

// Clock Logic
setInterval(() => {
    if (clock) {
        const now = new Date();
        clock.innerText = now.toLocaleTimeString([], { hour12: false }) + ' UTC';
    }
}, 1000);

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
        const target = link.getAttribute('data-section');
        if (!target) return;
        
        e.preventDefault();
        
        // Update Nav
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // Update Sections
        document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
        const activeSec = document.getElementById(`${target}Section`);
        if (activeSec) activeSec.classList.add('active');
        
        // Load Attendance Data if target
        if (target === 'attendance') {
            fetchAttendanceList();
        }

        // Update Title
        updateTitle(target);
    });
});

function updateTitle(section) {
    const titles = {
        overview: ["Command", "Center", "Awaiting directives. Operational status: Standby"],
        students: ["Operative", "Database", "Secure access to assigned trainee profiles."],
        curriculum: ["Asset", "Partition", "Managing educational resources and modules."],
        attendance: ["Engagement", "Registry", "Logging operative presence and participation."],
        feedback: ["Communication", "Array", "Intercepting student queries and reports."],
        settings: ["Identity", "Encryption", "Managing your instructor alias and secure credentials."]
    };
    
    const [t1, t2, sub] = titles[section] || titles.overview;
    const pageTitle = document.getElementById('pageTitle');
    const pageSubtitle = document.getElementById('pageSubtitle');
    
    if (pageTitle) pageTitle.innerHTML = `<span style="color: #fff;">${t1}</span> <span class="text-glow text-cyan">${t2}</span>`;
    if (pageSubtitle) pageSubtitle.innerHTML = `${sub}`;
}

// Logout
if (logoutBtn) {
    logoutBtn.onclick = async () => {
        await signOut(auth);
        window.location.href = "login.html";
    };
}

// Broadcast Logic
const sendBroadcastBtn = document.getElementById('sendBroadcastBtn');
if (sendBroadcastBtn) {
    sendBroadcastBtn.onclick = async () => {
        const msg = document.getElementById('broadcastMsg').value.trim();
        if (!msg) return alert("Intelligence brief cannot be empty.");
        
        try {
            sendBroadcastBtn.disabled = true;
            sendBroadcastBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deploying...';
            
            // In a real app, this would send a notification or add to a feed
            // For now, we'll just log it
            await addDoc(collection(db, "announcements"), {
                message: msg,
                author: auth.currentUser.displayName || "Instructor",
                authorId: auth.currentUser.uid,
                timestamp: serverTimestamp()
            });
            
            alert("Intelligence deployed to the grid.");
            document.getElementById('broadcastMsg').value = '';
        } catch (err) {
            alert("Broadcast failed: " + err.message);
        } finally {
            sendBroadcastBtn.disabled = false;
            sendBroadcastBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Deploy Announcement';
        }
    };
}

// --- ATTENDANCE SYSTEM LOGIC ---
async function fetchAttendanceList() {
    const listBody = document.getElementById('attendanceStudentList');
    if (!listBody) return;
    
    // Set default date to today
    const dateInput = document.getElementById('attendanceDate');
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    try {
        const q = query(collection(db, "users"), where("instructorId", "==", auth.currentUser.uid));
        const usersSnapshot = await getDocs(q);
        
        const students = [];
        usersSnapshot.forEach(doc => {
            const data = doc.data();
            // Show assigned students even if enrollment is pending
            students.push({ id: doc.id, ...data });
        });

        if (students.length === 0) {
            listBody.innerHTML = '<tr><td colspan="4" style="text-align: center;">No assigned students found.</td></tr>';
            return;
        }

        listBody.innerHTML = students.map(s => {
            const courseName = (s.enrolledCourses && s.enrolledCourses.length > 0) 
                ? s.enrolledCourses[0].name 
                : (s.pendingPayment?.name || "Pending Enrollment");
            return `
                <tr data-student-id="${s.id}" data-course-name="${courseName}">
                    <td style="color: #fff;">${s.name || 'Anonymous'}</td>
                    <td style="color: #666; font-size: 11px;">${courseName}</td>
                    <td>
                        <div class="attendance-options" style="display: flex; gap: 10px;">
                            <label style="color: #00ffcc; font-size: 11px; cursor: pointer;">
                                <input type="radio" name="status_${s.id}" value="Present" checked> Present
                            </label>
                            <label style="color: #ff3333; font-size: 11px; cursor: pointer;">
                                <input type="radio" name="status_${s.id}" value="Absent"> Absent
                            </label>
                        </div>
                    </td>
                    <td>
                        <input type="text" class="attendance-remarks" placeholder="Brief note..." style="width: 100%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #fff; border-radius: 4px; padding: 5px; font-size: 11px;">
                    </td>
                </tr>
            `;
        }).join('');

    } catch (err) {
        console.error("Error fetching attendance list:", err);
        listBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #ff3333;">Error: ${err.message}</td></tr>`;
    }
}

window.fetchAttendanceList = fetchAttendanceList;

const saveAttendanceBtn = document.getElementById('saveAttendanceBtn');
if (saveAttendanceBtn) {
    saveAttendanceBtn.onclick = async () => {
        const date = document.getElementById('attendanceDate').value;
        const sessionType = document.getElementById('attendanceCourse').value;
        const rows = document.querySelectorAll('#attendanceStudentList tr');
        
        if (!date) return alert("Please select a session date.");
        
        try {
            saveAttendanceBtn.disabled = true;
            saveAttendanceBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Finalizing...';
            
            const batch = [];
            rows.forEach(row => {
                const studentId = row.getAttribute('data-student-id');
                const courseName = row.getAttribute('data-course-name');
                const statusInput = row.querySelector(`input[name="status_${studentId}"]:checked`);
                const status = statusInput ? statusInput.value : "Absent";
                const remarks = row.querySelector('.attendance-remarks').value;
                
                if (studentId) {
                    batch.push(addDoc(collection(db, "attendance"), {
                        date,
                        sessionType,
                        studentId,
                        courseName,
                        status,
                        remarks,
                        instructorId: auth.currentUser.uid,
                        instructorName: auth.currentUser.displayName || "Instructor",
                        timestamp: serverTimestamp()
                    }));
                }
            });

            await Promise.all(batch);
            alert("Attendance records successfully synchronized with the database.");
            
        } catch (err) {
            alert("Failed to save attendance: " + err.message);
        } finally {
            saveAttendanceBtn.disabled = false;
            saveAttendanceBtn.innerHTML = '<i class="fas fa-save"></i> Save Attendance Record';
        }
    };
}

const downloadAttendanceBtn = document.getElementById('downloadAttendanceBtn');
if (downloadAttendanceBtn) {
    downloadAttendanceBtn.onclick = () => {
        const date = document.getElementById('attendanceDate').value;
        const session = document.getElementById('attendanceCourse').value;
        const rows = document.querySelectorAll('#attendanceStudentList tr');
        
        if (rows.length === 0 || (rows.length === 1 && rows[0].innerText.includes('No assigned students'))) {
            return alert("No data available to export.");
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += `Attendance Report\nDate: ${date}\nSession: ${session}\n\n`;
        csvContent += "Student Name,Course,Status,Remarks\n";

        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 3) {
                const name = cells[0].innerText;
                const course = cells[1].innerText;
                const statusInput = row.querySelector('input[type="radio"]:checked');
                const status = statusInput ? statusInput.value : "Unknown";
                const remarksInput = row.querySelector('.attendance-remarks');
                const remarks = (remarksInput ? remarksInput.value : "").replace(/,/g, ';');
                
                csvContent += `"${name}","${course}","${status}","${remarks}"\n`;
            }
        });

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Attendance_${session.replace(/ /g, '_')}_${date}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
}

import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, getDoc, updateDoc, collection, getDocs, serverTimestamp, setDoc, addDoc, query, where, orderBy, deleteDoc, limit } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Core Elements (Global Scope)
let userNameEl, userEmailEl, logoutBtn, clock;
let currentUserData = null;

// Initialize Elements
const initElements = () => {
    userNameEl = document.getElementById('userName');
    userEmailEl = document.getElementById('userEmail');
    logoutBtn = document.getElementById('logoutBtn');
    clock = document.getElementById('clock');
    
    // Admin Modal Elements
    window.editUserModal = document.getElementById('editUserModal');
    window.adminEditForm = document.getElementById('adminEditForm');
    window.editCourseDropdown = document.getElementById('editUserCourse');
    window.editDurationSelect = document.getElementById('editUserDuration');
    window.editPrevPaidInput = document.getElementById('editPrevPaid');
    window.editNewPriceInput = document.getElementById('editNewPrice');
    window.editBalanceDueInput = document.getElementById('editBalanceDue');
    window.durationGroup = document.getElementById('durationGroup');
};

// 1. Protect page & Load data
onAuthStateChanged(auth, async (user) => {
    if (!userNameEl) initElements();
    
    if (user) {
        if (userNameEl) userNameEl.innerText = user.displayName || "Operative";
        if (userEmailEl) userEmailEl.innerText = user.email;
        
        const settingsEmail = document.getElementById('settingsEmail');
        const settingsName = document.getElementById('settingsName');
        if (settingsEmail) settingsEmail.value = user.email;
        if (settingsName) settingsName.value = user.displayName || "";

        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
                currentUserData = userDoc.data();
                populateUI(currentUserData);
                fetchClassroomData(currentUserData); // Added Classroom Fetch
                
                const settingsBio = document.getElementById('settingsBio');
                if (settingsBio) settingsBio.value = currentUserData.bio || "";
                
                if (currentUserData.role === 'admin') {
                    const adminOnly = document.querySelector('.admin-only');
                    if (adminOnly) adminOnly.style.display = 'block';
                    fetchAdminData();
                }

                // CHECK FOR MISSING PHONE (Mandatory for Google/Social Users)
                const phone = currentUserData.phone;
                if (!phone || phone.trim() === "" || phone.trim().toUpperCase() === "N/A") {
                    const modal = document.getElementById('mandatoryPhoneModal');
                    if (modal) modal.style.display = 'flex';
                }

                // FETCH AND DISPLAY ASSIGNED INSTRUCTOR
                const instDisplay = document.getElementById('assignedInstructorDisplay');
                const instNameEl = document.getElementById('assignedInstructorName');
                if (instDisplay && instNameEl) {
                    if (currentUserData.instructorId) {
                        try {
                            const instDoc = await getDoc(doc(db, "users", currentUserData.instructorId));
                            if (instDoc.exists()) {
                                instNameEl.innerText = instDoc.data().name || "Tactical Mentor";
                                instDisplay.style.display = 'block';
                            } else {
                                instDisplay.style.display = 'none';
                            }
                        } catch (e) {
                            console.error("Failed to fetch instructor name:", e);
                            instDisplay.style.display = 'none';
                        }
                    } else {
                        instDisplay.style.display = 'none';
                    }
                }
                
                console.log("Dashboard ready.");
            } else {
                console.log("Initializing defaults");
                currentUserData = { enrolledCourses: [], completedCourses: [], certificates: 0, expPoints: 0 };
                populateUI(currentUserData);
                const modal = document.getElementById('mandatoryPhoneModal');
                if (modal) modal.style.display = 'flex';
            }
        } catch (error) {
            console.error("Data error:", error);
            // Even on error, stop showing the loader
            if (userNameEl && userNameEl.innerText === "Loading...") userNameEl.innerText = "Operative Access";
        }
    } else {
        window.location.href = "login.html";
    }
});

const populateUI = (data) => {
    try {
        const statEnrolled = document.querySelector('#overviewSection .stat-card:nth-child(1) .stat-value');
        const statCompleted = document.querySelector('#overviewSection .stat-card:nth-child(2) .stat-value');
        const statCertificates = document.querySelector('#overviewSection .stat-card:nth-child(3) .stat-value');
        const statExp = document.querySelector('#overviewSection .stat-card:nth-child(4) .stat-value');

        if (statEnrolled) statEnrolled.innerText = String(data.enrolledCourses?.length || 0).padStart(2, '0');
        if (statCompleted) statCompleted.innerText = String(data.completedCourses?.length || 0).padStart(2, '0');
        if (statCertificates) statCertificates.innerText = String(data.certificates || 0).padStart(2, '0');
        if (statExp) statExp.innerText = (data.expPoints || 0).toLocaleString();

        const overviewCourseList = document.getElementById('overviewCourseList');
        const fullCourseList = document.getElementById('fullCourseList');

        const renderList = (container, courses, limit = 0) => {
            if (!container) return;
            
            // Filter out 'None' entries to ensure clean UI
            const activeCourses = (courses || []).filter(c => c.name !== 'None' && c.name !== 'N/A');
            const displayCourses = limit > 0 ? activeCourses.slice(0, limit) : activeCourses;
            
            if (!displayCourses || displayCourses.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <p>No active operations found.</p>
                        <a href="courses.html" class="btn-outline">Browse Courses</a>
                    </div>
                `;
            } else {
                container.innerHTML = displayCourses.map(course => {
                    const name = (course.name || "").toLowerCase();
                    const prefix = "../"; // Dashboard is in website/
                    
                    // Logo Mapping Intelligence
                    let iconImg = prefix + 'images/cyber-security.png'; // Default
                    
                    if (name.includes('hacking') || name.includes('ethical')) iconImg = prefix + 'images/ethical-hacking.png';
                    else if (name.includes('vapt')) iconImg = prefix + 'images/vapt-services.png';
                    else if (name.includes('web development')) iconImg = prefix + 'images/web-dev-intro.jpg';
                    else if (name.includes('full stack')) iconImg = prefix + 'images/full-stack.png';
                    else if (name.includes('mobile app')) iconImg = prefix + 'images/mobile-app.png';
                    else if (name.includes('ai') || name.includes('artificial')) iconImg = prefix + 'images/ai.png';
                    else if (name.includes('data')) iconImg = prefix + 'images/data.png';
                    else if (name.includes('owasp') || name.includes('osint')) iconImg = prefix + 'images/OWASP-OSINT.png';
                    else if (name.includes('penetration')) iconImg = prefix + 'images/penetration-testing.png';
                    else if (name.includes('vulnerability')) iconImg = prefix + 'images/vulnerability-assessment-services.png';
                    else if (name.includes('hosting')) iconImg = prefix + 'images/hosting-hero.jpg';
                    else if (name.includes('ui/ux') || name.includes('graphic')) iconImg = prefix + 'images/uiux.jpg';
                    else if (name.includes('internship')) iconImg = prefix + 'images/internship-hero.jpg';
                    
                    const isPaid = (course.paidAmount > 0);
                    let actionButtons = '';
                    
                    if (isPaid) {
                        actionButtons = `
                            <a href="https://forms.gle/4tWgXKJY3dfh35cT9" target="_blank" class="complete-reg-btn"><i class="fas fa-file-signature"></i> Complete Registration</a>
                            <button class="download-receipt-btn" data-name="${course.name}" data-amount="${course.paidAmount || 0}" data-date="${course.date || ''}"><i class="fas fa-file-invoice"></i> Receipt</button>
                        `;
                    } else {
                        const expectedPrice = course.totalPrice || (currentUserData?.pendingPayment ? currentUserData.pendingPayment.price : 0);
                        actionButtons = `
                            <button class="complete-reg-btn" onclick="window.location.href='payment.html?type=Bundle&price=${expectedPrice}'" style="background: linear-gradient(135deg, #ff8c00, #ff4500); border: none;">
                                <i class="fas fa-credit-card"></i> Pay to Activate
                            </button>
                        `;
                    }
                    
                    // Effective Progress Calculation (Safety check for deleted data)
                    const completedCount = (course.completedModules || []).length;
                    const displayProgress = completedCount > 0 ? (course.progress || 0) : 0;
                        
                    return `
                        <div class="course-mini-item">
                            <img src="${course.image || iconImg}" alt="Course" onerror="this.src='${prefix}images/cyber-security.png'">
                            <div class="mini-info">
                                <h4>${course.name}</h4>
                                <div class="progress-bar-container" onclick="showModuleDetails('${course.name.replace(/'/g, "\\'")}')" title="Click to view module progress" style="cursor: pointer;">
                                    <div class="progress-bar" style="width: ${displayProgress}%"></div>
                                </div>
                                <div class="course-meta">
                                    <span>${isPaid ? displayProgress + '% Complete' : '<span style="color: #ff8c00;">Payment Pending</span>'}</span>
                                    <div class="btn-row-mini" style="display: flex; gap: 8px; margin-top: 5px;">
                                        ${actionButtons}
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        };

        window.showModuleDetails = async (courseName) => {
            const modal = document.getElementById('moduleDetailsModal');
            const list = document.getElementById('moduleProgressList');
            const title = document.getElementById('detailCourseName');
            
            if (!modal || !list) return;
            
            title.innerText = courseName;
            list.innerHTML = '<div class="empty-state" style="color: #fff;">Decoding module structure...</div>';
            modal.style.display = 'flex';

            try {
                // 1. Normalize and Get Template
                let baseName = courseName.split(' - ')[0].trim();
                let templateSnap = await getDoc(doc(db, "course_templates", baseName));
                
                // Fallback for "Services" naming
                if (!templateSnap.exists() && baseName.toLowerCase().endsWith(' services')) {
                    const fallback = baseName.replace(/ services$/i, '').trim();
                    templateSnap = await getDoc(doc(db, "course_templates", fallback));
                } else if (!templateSnap.exists() && baseName.toLowerCase().endsWith(' service')) {
                    const fallback = baseName.replace(/ service$/i, '').trim();
                    templateSnap = await getDoc(doc(db, "course_templates", fallback));
                }

                const globalModules = templateSnap.exists() ? templateSnap.data().modules || [] : [];
                
                // 2. Get Student Progress
                const userDoc = await getDoc(doc(db, "users", auth.currentUser.uid));
                const userData = userDoc.data();
                const enrollment = (userData.enrolledCourses || []).find(c => c.name === courseName);
                
                // Handle legacy string array or new object array
                const rawCompleted = enrollment ? (enrollment.completedModules || []) : [];
                const completedRecords = rawCompleted.map(item => typeof item === 'string' ? { name: item, date: 'N/A' } : item);

                if (globalModules.length === 0) {
                    list.innerHTML = `<div class="empty-state"><p>No modules defined for "${baseName}" yet.</p></div>`;
                    return;
                }

                list.innerHTML = globalModules.map(mod => {
                    const modName = typeof mod === 'string' ? mod : mod.name;
                    const modLink = typeof mod === 'string' ? null : mod.link;
                    const record = completedRecords.find(r => r.name === modName);
                    const isDone = !!record;
                    
                    return `
                        <div class="module-row" style="display: flex; flex-direction: column; background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px; margin-bottom: 10px; border: 1px solid ${isDone ? 'rgba(0,255,204,0.2)' : 'rgba(255,255,255,0.05)'}">
                            <div style="display: flex; align-items: center; justify-content: space-between;">
                                <div style="display: flex; align-items: center; gap: 10px;">
                                    <i class="fas ${isDone ? 'fa-check-circle' : 'fa-circle-notch'}" style="font-size: 14px; color: ${isDone ? '#00ffcc' : '#444'}; opacity: ${isDone ? '1' : '0.3'};"></i>
                                    <span style="color: ${isDone ? '#fff' : '#888'}; font-size: 13px; font-weight: 500;">${modName}</span>
                                </div>
                                <span style="font-size: 10px; color: ${isDone ? '#00ffcc' : '#666'}; font-weight: bold; letter-spacing: 1px;">
                                    ${isDone ? 'CLEARED' : 'PENDING'}
                                </span>
                            </div>
                            
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px; border-top: 1px solid rgba(255,255,255,0.03); padding-top: 8px;">
                                ${modLink ? `<a href="${modLink}" target="_blank" style="color: #00ffcc; font-size: 11px; text-decoration: none;"><i class="fas fa-link"></i> Resource Link</a>` : '<span style="font-size: 11px; color: #444;">No extra resources</span>'}
                                ${isDone && record.date ? `<span style="font-size: 10px; color: #888;"><i class="far fa-calendar-check"></i> Completed: ${record.date}</span>` : ''}
                            </div>
                        </div>
                    `;
                }).join('');

            } catch (e) {
                console.error(e);
                list.innerHTML = '<div class="empty-state">Failed to load module intelligence.</div>';
            }
        };

        renderList(fullCourseList, data.enrolledCourses || []);

        // --- RECEIPT DOWNLOAD LISTENER ---
        document.addEventListener('click', async (e) => {
            const btn = e.target.closest('.download-receipt-btn');
            if (btn) {
                const itemName = btn.dataset.name;
                const paid = parseFloat(btn.dataset.amount);
                
                try {
                    btn.disabled = true;
                    const originalText = btn.innerHTML;
                    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';

                    // Query user payments without server-side ordering (avoids index requirement)
                    const q = query(
                        collection(db, "payments"),
                        where("user_id", "==", auth.currentUser.uid)
                    );
                    
                    const snap = await getDocs(q);
                    let payments = [];
                    snap.forEach(doc => payments.push(doc.data()));
                    
                    // Client-side sort by timestamp descending
                    payments.sort((a, b) => {
                        const timeA = a.timestamp ? a.timestamp.seconds : 0;
                        const timeB = b.timestamp ? b.timestamp.seconds : 0;
                        return timeB - timeA;
                    });

                    let paymentData = null;
                    for (const d of payments) {
                        if (d.item_name && d.item_name.includes(itemName.split(' - ')[0])) {
                            paymentData = d;
                            break;
                        }
                    }

                    // Fallback to most recent if specific not found
                    if (!paymentData && payments.length > 0) paymentData = payments[0];

                    if (paymentData) {
                        const invoiceData = {
                            paymentId: paymentData.payment_id,
                            date: paymentData.timestamp ? new Date(paymentData.timestamp.seconds * 1000).toLocaleDateString() : new Date().toLocaleDateString(),
                            customerName: auth.currentUser.displayName || "Valued Operative",
                            customerEmail: auth.currentUser.email,
                            items: [{ name: itemName, price: paid }],
                            subtotal: paid / 1.18, // Reverse engineer tax if not stored
                            total: paid
                        };
                        generatePDFInvoice(invoiceData);
                    } else {
                        alert("Detailed receipt data not found. Please contact support with your Payment ID.");
                    }
                } catch (err) {
                    console.error("Receipt error:", err);
                    alert("Failed to generate receipt: " + err.message);
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fas fa-file-invoice"></i> Receipt';
                }
            }
        });
    } catch (err) {
        console.error("UI Population error:", err);
    }
};

const fetchClassroomData = async (user) => {
    try {
        const syllabusFeed = document.getElementById('syllabusFeed');
        const assignmentFeed = document.getElementById('assignmentFeed');
        const meetingList = document.getElementById('meetingList');
        const personalTasks = document.getElementById('studentPersonalTasks');
        const classroomModuleList = document.getElementById('classroomModuleList');
        
        if (!user) return;

        const enrolledCourseNames = (user.enrolledCourses || []).map(c => c.name);

        // 1. Fetch Materials
        const role = (currentUserData.role || "").toLowerCase();
        let materialsQuery;
        
        if (role === 'admin' || role === 'instructor') {
            materialsQuery = query(collection(db, "course_materials"), orderBy("timestamp", "desc"));
        } else {
            // Student: Only fetch materials from THEIR assigned instructor
            const myInstId = currentUserData.instructorId || "none";
            materialsQuery = query(collection(db, "course_materials"), 
                where("instructorId", "==", myInstId),
                orderBy("timestamp", "desc")
            );
        }

        const materialsSnap = await getDocs(materialsQuery);
        const assignments = [];
        const syllabi = [];
        
        materialsSnap.forEach(doc => {
            const data = doc.data();
            const materialCourse = (data.course || "").toLowerCase();
            
            // Fuzzy match: check if materialCourse is a substring of any enrolled course or vice versa
            const isMatch = enrolledCourseNames.some(enrolled => {
                const cleanEnrolled = enrolled.toLowerCase();
                return cleanEnrolled.includes(materialCourse) || materialCourse.includes(cleanEnrolled);
            });

            if (isMatch) {
                if (data.type === 'assignment') assignments.push({ id: doc.id, ...data });
                else if (data.type === 'syllabus') syllabi.push({ id: doc.id, ...data });
            }
        });

        // Render Syllabus
        if (syllabusFeed) {
            if (syllabi.length === 0) {
                syllabusFeed.innerHTML = '<div class="empty-state" style="color: #fff;"><p>No syllabus updates found.</p></div>';
            } else {
                syllabusFeed.innerHTML = syllabi.map(m => {
                    const instructor = m.instructorName || m.instructor || "System";
                    const isPdf = m.isPdf === true;
                    
                    return `
                        <div class="feed-item" style="border-left: 3px solid #00ffcc; margin-bottom: 15px; background: rgba(255,255,255,0.02); padding: 15px; border-radius: 8px;">
                            <span class="feed-time" style="font-size: 10px; opacity: 0.5;">${m.timestamp ? new Date(m.timestamp.seconds * 1000).toLocaleString() : 'Just now'}</span>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin: 5px 0;">
                                <h4 style="color: #00ffcc; margin: 0;">Syllabus Briefing: ${m.course}</h4>
                                ${isPdf ? `<span class="badge" style="background: rgba(0,255,204,0.1); color: #00ffcc; font-size: 9px; border: 1px solid rgba(0,255,204,0.2);">PDF READY</span>` : ''}
                            </div>
                            
                            ${isPdf ? `
                                <p style="font-size: 12px; color: #aaa; margin-bottom: 12px;">Official course roadmap document is available for download.</p>
                                <a href="${m.content}" target="_blank" class="btn-outline" style="display: inline-flex; align-items: center; gap: 8px; border-color: #00ffcc; color: #00ffcc; padding: 8px 15px; font-size: 12px; text-decoration: none; border-radius: 6px; transition: 0.3s;">
                                    <i class="fas fa-file-pdf"></i> Download Syllabus PDF
                                </a>
                            ` : `
                                <p style="font-size: 13px; color: #ccc; white-space: pre-wrap;">${m.content}</p>
                            `}
                            
                            <span style="font-size: 10px; color: #666; display: block; margin-top: 12px;">
                                <i class="fas fa-user-tie" style="font-size: 9px;"></i> Instructor: ${instructor}
                            </span>
                        </div>
                    `;
                }).join('');
            }
        }

        // Render Assignments
        if (assignmentFeed) {
            if (assignments.length === 0) {
                assignmentFeed.innerHTML = '<div class="empty-state" style="color: #fff;"><p>No active missions assigned.</p></div>';
            } else {
                assignmentFeed.innerHTML = assignments.map(m => `
                    <div class="feed-item" style="border-left: 3px solid #ff0000; margin-bottom: 15px; background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px;">
                        <span class="feed-time" style="font-size: 10px; opacity: 0.5;">${m.timestamp ? new Date(m.timestamp.seconds * 1000).toLocaleString() : 'Just now'}</span>
                        <h4 style="color: #ff0000; margin: 5px 0;">${m.title}</h4>
                        <p style="font-size: 13px; color: #ccc;">${m.description}</p>
                        ${m.deadline ? `<p style="font-size: 11px; color: #ff0000; margin-top: 5px;"><strong>Deadline: ${m.deadline}</strong></p>` : ''}
                        ${m.formLink ? `
                            <a href="${m.formLink}" target="_blank" class="btn-outline" style="margin-top: 10px; display: inline-block; border-color: #00ffcc; color: #00ffcc; padding: 6px 15px; font-size: 12px; text-decoration: none; border-radius: 5px;">
                                <i class="fab fa-google"></i> Complete Assignment (Google Form)
                            </a>
                        ` : ''}
                        <span style="font-size: 10px; color: #666; display: block; margin-top: 8px;">Instructor: ${m.instructor}</span>
                    </div>
                `).join('');
            }
        }

        // 2. Fetch Meetings
        let meetingsQuery;
        if (role === 'admin' || role === 'instructor') {
            meetingsQuery = query(collection(db, "live_sessions"), orderBy("timestamp", "desc"));
        } else {
            // Student: Only fetch meetings from THEIR assigned instructor
            const myInstId = currentUserData.instructorId || "none";
            meetingsQuery = query(collection(db, "live_sessions"), 
                where("instructorId", "==", myInstId),
                orderBy("timestamp", "desc")
            );
        }

        const meetingsSnap = await getDocs(meetingsQuery);
        const meetings = [];
        meetingsSnap.forEach(doc => {
            const data = doc.data();
            const sessionCourse = (data.course || "").toLowerCase();
            
            // Fuzzy match: check if sessionCourse is a substring of any enrolled course or vice versa
            const isMatch = enrolledCourseNames.some(enrolled => {
                const cleanEnrolled = enrolled.toLowerCase();
                return cleanEnrolled.includes(sessionCourse) || sessionCourse.includes(cleanEnrolled);
            });

            if (isMatch) {
                meetings.push({ id: doc.id, ...data });
            }
        });

        if (meetingList) {
            if (meetings.length === 0) {
                meetingList.innerHTML = '<div class="empty-state"><p>No live operations scheduled.</p></div>';
            } else {
                meetingList.innerHTML = meetings.map(m => `
                    <div class="course-mini-item" style="border-left: 3px solid #00ffcc; background: rgba(0,255,204,0.05); margin-bottom: 10px;">
                        <div class="mini-info">
                            <h4 style="color: #fff;">${m.title}</h4>
                            <p style="font-size: 11px; color: #00ffcc; margin-bottom: 8px;">${new Date(m.time).toLocaleString()}</p>
                            <a href="${m.url}" target="_blank" class="btn-outline" style="padding: 5px 12px; font-size: 11px; border-color: #00ffcc; color: #00ffcc; display: inline-block; text-decoration: none;">
                                <i class="fas fa-video"></i> Join Briefing
                            </a>
                        </div>
                    </div>
                `).join('');
            }
        }

        // 4. Fetch All Course Modules for Roadmap
        if (classroomModuleList) {
            classroomModuleList.innerHTML = '';
            
            for (const course of user.enrolledCourses || []) {
                try {
                    let baseName = course.name.split(' - ')[0].trim();
                    let templateSnap = await getDoc(doc(db, "course_templates", baseName));
                    
                    if (!templateSnap.exists() && baseName.toLowerCase().endsWith(' services')) {
                        templateSnap = await getDoc(doc(db, "course_templates", baseName.replace(/ services$/i, '').trim()));
                    } else if (!templateSnap.exists() && baseName.toLowerCase().endsWith(' service')) {
                        templateSnap = await getDoc(doc(db, "course_templates", baseName.replace(/ service$/i, '').trim()));
                    }

                    const globalModules = templateSnap.exists() ? templateSnap.data().modules || [] : [];
                    const rawCompleted = course.completedModules || [];
                    const completedRecords = rawCompleted.map(item => typeof item === 'string' ? { name: item, date: 'N/A' } : item);

                    // RE-CALCULATE AND UPDATE PROGRESS BAR ON OVERVIEW
                    const effectiveProgress = globalModules.length > 0 ? Math.round((completedRecords.length / globalModules.length) * 100) : 0;
                    const overviewBar = document.querySelector(`.course-mini-item h4[innerText="${course.name}"]`)?.closest('.course-mini-item').querySelector('.progress-bar');
                    // Better selector using course name
                    document.querySelectorAll('.course-mini-item').forEach(card => {
                        if (card.querySelector('h4').innerText === course.name) {
                            const bar = card.querySelector('.progress-bar');
                            const label = card.querySelector('.course-meta span');
                            if (bar) bar.style.width = `${effectiveProgress}%`;
                            if (label && label.innerText.includes('%')) label.innerText = `${effectiveProgress}% Complete`;
                        }
                    });

                    if (globalModules.length > 0) {
                        const courseHeader = document.createElement('div');
                        courseHeader.style = 'margin: 15px 0 10px 0; color: #00ffcc; font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid rgba(0,255,204,0.1); padding-bottom: 5px;';
                        courseHeader.innerText = course.name;
                        classroomModuleList.appendChild(courseHeader);

                        globalModules.forEach(mod => {
                            const modName = typeof mod === 'string' ? mod : mod.name;
                            const modLink = typeof mod === 'string' ? null : mod.link;
                            const record = completedRecords.find(r => r.name === modName);
                            const isDone = !!record;

                            const item = document.createElement('div');
                            item.style = `display: flex; flex-direction: column; background: rgba(255,255,255,0.02); padding: 10px; border-radius: 8px; margin-bottom: 8px; border: 1px solid ${isDone ? 'rgba(0,255,204,0.1)' : 'rgba(255,255,255,0.03)'}`;
                            item.innerHTML = `
                                <div style="display: flex; align-items: center; justify-content: space-between;">
                                    <div style="display: flex; align-items: center; gap: 8px;">
                                        <i class="fas ${isDone ? 'fa-check-circle' : 'fa-circle-notch'}" style="font-size: 12px; color: ${isDone ? '#00ffcc' : '#444'}; opacity: ${isDone ? '1' : '0.3'};"></i>
                                        <span style="color: ${isDone ? '#fff' : '#888'}; font-size: 12px;">${modName}</span>
                                    </div>
                                    ${modLink ? `<a href="${modLink}" target="_blank" style="color: #00ffcc; font-size: 10px;"><i class="fas fa-link"></i></a>` : ''}
                                </div>
                                ${isDone && record.date ? `<span style="font-size: 9px; color: #00ffcc; opacity: 0.8; margin-top: 5px; text-align: right;">Cleared: ${record.date}</span>` : ''}
                            `;
                            classroomModuleList.appendChild(item);
                        });
                    }
                } catch (err) {
                    console.error("Module roadmap error:", err);
                }
            }
            
            if (classroomModuleList.innerHTML === '') {
                classroomModuleList.innerHTML = '<div class="empty-state" style="color: #fff;">No curriculum modules mapped yet.</div>';
            }
        }

    } catch (e) {
        console.error("Classroom fetch error:", e);
    }
};

// Clock Logic
setInterval(() => {
    if (!clock) clock = document.getElementById('clock');
    if (clock) {
        const now = new Date();
        clock.innerText = now.toLocaleTimeString([], { hour12: false }) + ' UTC';
    }
}, 1000);

document.addEventListener('DOMContentLoaded', () => {
    initElements();

    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.dash-section');
    const pageTitle = document.getElementById('pageTitle');
    const pageSubtitle = document.getElementById('pageSubtitle');

    // Section Switching Logic
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = link.getAttribute('data-section');
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            sections.forEach(sec => sec.classList.remove('active'));
            const activeSec = document.getElementById(`${targetSection}Section`);
            if (activeSec) activeSec.classList.add('active');
            updateHeaderText(targetSection);
        });
    });

    const updateHeaderText = (section) => {
        if (!pageTitle || !pageSubtitle) return;
        const titles = {
            overview: ["Mission Control", "Welcome back, operative. System status: All Clear"],
            courses: ["My Operations", "Tracking your active deployments and learning paths."],
            certificates: ["Verified Credentials", "Your earned certifications and security clearances."],
            classroom: ["Classroom Command", "Intelligence reports, assignments, and live briefings."],
            labs: ["Security Labs", "Practical environments for high-stakes training."],
            settings: ["Operative Profile", "Manage your alias and secure account details."],
            admin: ["Admin Panel", "Manage operatives and oversee system operations."]
        };
        const [title, sub] = titles[section] || titles.overview;
        
        // Generic 2-color highlight logic: First word white, rest glow-red
        const words = title.split(' ');
        if (words.length >= 2) {
            const first = `<span style="color: #fff;">${words[0]}</span>`;
            const rest = `<span class="text-glow">${words.slice(1).join(' ')}</span>`;
            pageTitle.innerHTML = `${first} ${rest}`;
        } else {
            pageTitle.innerHTML = `<span class="text-glow">${title}</span>`;
        }

        pageSubtitle.innerText = sub;
    };

    // Logout
    if (logoutBtn) {
        logoutBtn.onclick = async () => {
            try {
                await signOut(auth);
                window.location.href = "login.html";
            } catch (error) {
                console.error("Logout error:", error);
            }
        };
    }

    // Settings Form
    const settingsForm = document.getElementById('settingsForm');
    if (settingsForm) {
        settingsForm.onsubmit = async (e) => {
            e.preventDefault();
            const settingsName = document.getElementById('settingsName');
            const settingsBio = document.getElementById('settingsBio');
            const user = auth.currentUser;
            try {
                await updateProfile(user, { displayName: settingsName.value });
                await updateDoc(doc(db, "users", user.uid), {
                    name: settingsName.value,
                    bio: settingsBio.value
                });
                alert("Profile updated successfully!");
                if (userNameEl) userNameEl.innerText = settingsName.value;
            } catch (error) {
                alert("Error updating profile: " + error.message);
            }
        };
    }

    // Admin Components initialization
    initAdminFeatures();
});

async function fetchAdminData() {
    const adminUserList = document.getElementById('adminUserList');
    if (!adminUserList) return;

    try {
        const usersSnapshot = await getDocs(collection(db, "users"));
        const users = [];
        const instructors = [];
        usersSnapshot.forEach(doc => {
            const data = { id: doc.id, ...doc.data() };
            users.push(data);
            const role = (data.role || "").toLowerCase();
            if (role === 'instructor') {
                instructors.push(data);
            }
        });

        // Update Admin Summary Stats
        const totalUsersEl = document.getElementById('totalUsersCount');
        const totalInstEl = document.getElementById('totalInstructorsCount');
        if (totalUsersEl) totalUsersEl.innerText = users.length;
        if (totalInstEl) totalInstEl.innerText = instructors.length;

        // Populate Instructor Dropdown in Edit Modal
        const instructorSelect = document.getElementById('editUserInstructor');
        if (instructorSelect) {
            instructorSelect.innerHTML = '<option value="">-- No Instructor Assigned --</option>';
            instructors.forEach(inst => {
                const opt = document.createElement('option');
                opt.value = inst.id;
                // Use Name if available, otherwise fallback to Email
                opt.innerText = inst.name ? inst.name : (inst.email || "Unknown Instructor");
                instructorSelect.appendChild(opt);
            });
        }

        if (users.length === 0) {
            adminUserList.innerHTML = '<tr><td colspan="5">No operatives found.</td></tr>';
            return;
        }

        adminUserList.innerHTML = users.map(u => {
            const firstCourse = u.enrolledCourses && u.enrolledCourses.length > 0 ? u.enrolledCourses[0] : null;
            const enrolled = u.enrolledCourses ? u.enrolledCourses.map(c => c.name).join(', ') : 'None';
            
            const claimDate = u.offerClaimedAt?.seconds ? new Date(u.offerClaimedAt.seconds * 1000) : null;
            const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
            const isExpired = claimDate && (Date.now() - claimDate.getTime() > oneWeekMs);
            const isRevoked = u.offerRevoked === true;
            
            let offerInfo = '<span style="color: #444;">No Offer</span>';
            let claimedAtText = '--/--/--';
            let revokeBtn = '';

            if (u.enrolledThroughOffer) {
                const statusClass = (isExpired || isRevoked) ? 'inactive' : 'active';
                const statusText = isRevoked ? 'REVOKED' : (isExpired ? 'EXPIRED' : 'ACTIVE');
                
                offerInfo = `
                    <div style="display: flex; flex-direction: column; gap: 2px;">
                        <span style="color: #fff; font-size: 11px; font-weight: bold;">${u.offerId || 'Campaign'}</span>
                        <div style="display: flex; align-items: center; gap: 5px;">
                            <span class="status-badge ${statusClass}" style="font-size: 8px; padding: 1px 5px; width: fit-content;">${statusText}</span>
                            <span style="color: #00ff88; font-size: 10px; font-weight: bold;">${u.offerDiscount || 'Eligible'}</span>
                        </div>
                    </div>
                `;
                
                if (claimDate) {
                    claimedAtText = `
                        <div style="display: flex; flex-direction: column; font-size: 11px;">
                            <span style="color: #ccc;">${claimDate.toLocaleDateString()}</span>
                            <span style="color: #666; font-size: 9px;">${claimDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                    `;
                }

                if (!isRevoked) {
                    revokeBtn = `
                        <button class="revoke-offer-btn" data-id="${u.id}" style="background: rgba(255,165,0,0.1); border: 1px solid rgba(255,165,0,0.2); color: #ffa500; padding: 6px 10px; border-radius: 6px; font-size: 11px; cursor: pointer; transition: all 0.3s; margin-left: 5px;">
                            <i class="fas fa-ban"></i> Revoke
                        </button>
                    `;
                }
            }
            
            // Find Instructor Name
            let instructorName = 'None';
            if (u.instructorId) {
                const inst = users.find(i => i.id === u.instructorId);
                instructorName = inst ? (inst.name || inst.email) : 'Missing';
            }
            
            return `
                <tr>
                    <td>
                        <div style="display: flex; flex-direction: column;">
                            <span style="font-weight: bold;">${u.name || 'N/A'}</span>
                            <span style="font-size: 10px; color: #888;">${u.role || 'User'}</span>
                        </div>
                    </td>
                    <td>${u.email || 'N/A'}</td>
                    <td style="font-size: 11px;">${u.phone || 'N/A'}</td>
                    <td style="font-size: 11px;">${enrolled}</td>
                    <td style="font-size: 11px; color: #00ffcc;">${instructorName}</td>
                    <td>${offerInfo}</td>
                    <td style="font-weight: bold; color: #00ff88;" title="Razorpay ID: ${u.lastPaymentId || 'None'}">
                        ₹${u.paidAmount || 0}
                    </td>
                    <td>${claimedAtText}</td>
                    <td>
                        <div style="display: flex; gap: 5px;">
                            <button class="edit-btn" 
                                data-id="${u.id}" 
                                data-name="${u.name || ''}" 
                                data-role="${u.role || 'user'}"
                                data-phone="${u.phone || ''}" 
                                data-course="${firstCourse ? firstCourse.name : ''}" 
                                data-enrolled="${u.enrolledCourses ? u.enrolledCourses.map(c => c.name.split(' - ')[0].trim()).join(',') : ''}"
                                data-paid="${u.paidAmount || u.amount || u.price || 0}"
                                data-instructor="${u.instructorId || ''}">
                                <i class="fas fa-edit"></i>
                            </button>
                            ${!u.lastPaymentId ? `
                                <button class="manual-pay-btn" data-id="${u.id}" data-name="${u.name}" style="background: rgba(0,255,136,0.1); border: 1px solid rgba(0,255,136,0.2); color: #00ff88; padding: 6px 10px; border-radius: 6px; font-size: 11px; cursor: pointer; transition: all 0.3s;">
                                    <i class="fas fa-check-double"></i> Verify Manually
                                </button>
                            ` : ''}
                            ${revokeBtn}
                            <button class="delete-user-btn" data-id="${u.id}" data-name="${u.name || 'this operative'}" style="background: rgba(255,0,0,0.1); border: 1px solid rgba(255,0,0,0.2); color: #ff0000; padding: 6px 12px; border-radius: 6px; font-size: 12px; cursor: pointer; transition: all 0.3s;">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        // Attach Revoke Listeners
        document.querySelectorAll('#adminUserList .revoke-offer-btn').forEach(btn => {
            btn.onclick = async () => {
                if (confirm("Are you sure you want to revoke this user's offer eligibility? This will clear all their current discount data.")) {
                    try {
                        const userId = btn.dataset.id;
                        const userRef = doc(db, "users", userId);
                        
                        // Clear all offer-related metadata completely
                        await updateDoc(userRef, {
                            enrolledThroughOffer: false,
                            offerId: null,
                            offerDiscount: null,
                            offerDiscountAmount: null,
                            offerClaimedAt: null,
                            offerRevoked: false // Reset flag so they don't stay "stuck" in revoked state
                        });
                        
                        alert("Offer revoked and data cleared successfully.");
                        fetchAdminData();
                    } catch (err) {
                        alert("Error revoking offer: " + err.message);
                    }
                }
            };
        });

        // Attach Edit Listeners
        document.querySelectorAll('#adminUserList .edit-btn').forEach(btn => {
            btn.onclick = () => {
                document.getElementById('editUserId').value = btn.dataset.id;
                document.getElementById('editUserName').value = btn.dataset.name;
                document.getElementById('editUserPhone').value = btn.dataset.phone;
                
                const roleInput = document.getElementById('editUserRole');
                const instGroup = document.getElementById('editUserInstructor')?.closest('.form-group');
                
                if (roleInput) {
                    const currentRole = (btn.dataset.role || "user").toLowerCase();
                    const roleNames = { 
                        'user': 'Operative (Student)', 
                        'operative': 'Operative',
                        'instructor': 'Certified Instructor', 
                        'admin': 'System Administrator' 
                    };
                    roleInput.value = roleNames[currentRole] || currentRole.charAt(0).toUpperCase() + currentRole.slice(1);
                    
                    // Show instructor assignment ONLY for students (user or operative)
                    const isStudent = (currentRole === 'user' || currentRole === 'operative');
                    if (instGroup) instGroup.style.display = isStudent ? 'block' : 'none';
                }

                const instructorSelect = document.getElementById('editUserInstructor');
                if (instructorSelect) instructorSelect.value = btn.dataset.instructor || "";
                const courseText = document.getElementById('currentCourseText');
                const courseDropdown = document.getElementById('editUserCourse');
                const displayArea = document.getElementById('courseDisplayArea');
                const fullCourseName = btn.dataset.course || '';
                courseText.innerText = fullCourseName || 'None';
                const enrolledList = btn.dataset.enrolled ? btn.dataset.enrolled.split(',').map(s => s.trim()) : [];
                const currentBaseName = fullCourseName.split(' - ')[0].trim();
                
                Array.from(courseDropdown.querySelectorAll('option')).forEach(opt => {
                    const optVal = (opt.value || "").trim();
                    if (!optVal) return;
                    const isEnrolled = enrolledList.some(e => e.toLowerCase() === optVal.toLowerCase());
                    const isCurrent = optVal.toLowerCase() === currentBaseName.toLowerCase();
                    if (isEnrolled && !isCurrent) {
                        opt.disabled = true; opt.style.display = 'none'; opt.hidden = true;
                    } else {
                        opt.disabled = false; opt.style.display = 'block'; opt.hidden = false;
                    }
                });
                
                let baseCourse = fullCourseName;
                let duration = "4";
                if (fullCourseName.includes(' - ')) {
                    const parts = fullCourseName.split(' - ');
                    baseCourse = parts[0];
                    duration = parts[1].replace(' Weeks', '');
                }
                courseDropdown.value = baseCourse;
                document.getElementById('editUserDuration').value = duration;
                courseDropdown.style.display = 'none';
                displayArea.style.display = 'flex';

                const editPaidInput = document.getElementById('editPrevPaid');
                if (editPaidInput) editPaidInput.value = btn.dataset.paid || 0;
                // Trigger balance calculation if defined
                if (typeof calculateBalance === 'function') calculateBalance();
                document.getElementById('editUserModal').style.display = 'flex';
            };
        });

        // Attach Manual Pay Listeners
        document.querySelectorAll('#adminUserList .manual-pay-btn').forEach(btn => {
            btn.onclick = async () => {
                const userId = btn.dataset.id;
                const userName = btn.dataset.name;
                const rzpId = prompt(`CRITICAL ACTION: Manual Verification for ${userName}.\nPlease enter the Razorpay Payment ID (from your dashboard):`);
                
                if (rzpId && rzpId.startsWith('pay_')) {
                    if (!confirm(`Verify payment ${rzpId} and activate operative access?`)) return;
                    
                    try {
                        btn.disabled = true;
                        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';
                        
                        const userRef = doc(db, "users", userId);
                        const userSnap = await getDoc(userRef);
                        const userData = userSnap.data();
                        
                        let courses = userData.enrolledCourses || [];
                        const priceToAdd = userData.pendingPayment?.price || 0;

                        // Update enrollment data to reflect payment
                        if (courses.length > 0) {
                            // Update the first course (latest) with the new paid amount
                            courses[0].paidAmount = (courses[0].paidAmount || 0) + priceToAdd;
                            courses[0].status = "Active";
                        }

                        const updates = {
                            paidAmount: (userData.paidAmount || 0) + priceToAdd,
                            lastPaymentId: rzpId,
                            paymentStatus: "Verified",
                            enrolledCourses: courses,
                            // Send CLEAR signal to user's cart
                            pendingPayment: { 
                                action: 'clear', 
                                timestamp: serverTimestamp() 
                            },
                            updatedAt: serverTimestamp()
                        };

                        await updateDoc(userRef, updates);
                        alert(`Manual Verification Successful. Access granted for ${userName}.`);
                        fetchAdminData();
                    } catch (err) {
                        alert("Manual Verification failed: " + err.message);
                    } finally {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-check-double"></i> Verify Manually';
                    }
                } else if (rzpId) {
                    alert("Invalid Razorpay Payment ID format. Should start with 'pay_'.");
                }
            };
        });

        // Attach Delete Listeners
        document.querySelectorAll('#adminUserList .delete-user-btn').forEach(btn => {
            btn.onclick = () => {
                const userId = btn.dataset.id;
                const userName = btn.dataset.name;
                const deleteModal = document.getElementById('deleteConfirmModal');
                const nameText = document.getElementById('deleteUserNameText');
                const confirmBtn = document.getElementById('confirmPurgeBtn');
                nameText.innerText = userName;
                deleteModal.style.display = 'flex';
                confirmBtn.onclick = async () => {
                    try {
                        confirmBtn.disabled = true;
                        confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Finalizing Purge...';
                        await deleteDoc(doc(db, "users", userId));
                        deleteModal.style.display = 'none';
                        alert("Operative data purged successfully.");
                        fetchAdminData();
                    } catch (err) {
                        alert("Failed to delete user: " + err.message);
                    } finally {
                        confirmBtn.disabled = false;
                        confirmBtn.innerHTML = 'Confirm Purge';
                    }
                };
            };
        });

        // --- CAMPAIGN INTELLIGENCE FETCH ---
        const offerHistoryList = document.getElementById('offerHistoryList');
        if (offerHistoryList) {
            try {
                const historySnap = await getDocs(query(collection(db, "offer_history"), orderBy("endedAt", "desc"), limit(10)));
                if (historySnap.empty) {
                    offerHistoryList.innerHTML = '<tr><td colspan="5">No campaign history found.</td></tr>';
                } else {
                    offerHistoryList.innerHTML = historySnap.docs.map(doc => {
                        const h = doc.data();
                        const start = h.startedAt?.seconds ? new Date(h.startedAt.seconds * 1000).toLocaleDateString() : 'N/A';
                        const end = h.endedAt?.seconds ? new Date(h.endedAt.seconds * 1000).toLocaleDateString() : 'N/A';
                        return `
                            <tr>
                                <td style="font-size: 11px;">${h.title || 'N/A'}</td>
                                <td style="font-size: 11px;">${h.price || 'N/A'}</td>
                                <td style="font-size: 10px;">${start} - ${end}</td>
                                <td>${h.enrollments || 0}</td>
                                <td><span class="status-badge inactive">Archived</span></td>
                            </tr>
                        `;
                    }).join('');
                }
            } catch (err) {
                console.error("History fetch error:", err);
                offerHistoryList.innerHTML = '<tr><td colspan="5">Error loading history.</td></tr>';
            }
        }

        const offerRef = doc(db, "system_settings", "current_offer");
        const offerSnap = await getDoc(offerRef);
        if (offerSnap.exists()) {
            const o = offerSnap.data();
            const statusBadge = document.getElementById('offerStatusBadge');
            const toggleBtn = document.getElementById('toggleOfferBtn');
            const campaignStatusText = document.getElementById('campaignStatusText');
            
            // Update Stats
            if (statusBadge) {
                statusBadge.className = `status-badge ${o.active ? 'active' : 'inactive'}`;
                statusBadge.innerText = o.active ? 'Active' : 'Inactive';
            }
            if (campaignStatusText) {
                campaignStatusText.innerText = o.active ? 'Active' : 'Inactive';
                campaignStatusText.style.color = o.active ? '#00ff88' : '#ff0000';
            }
            if (toggleBtn) {
                toggleBtn.innerText = o.active ? 'Stop Campaign' : 'Start Campaign';
                toggleBtn.className = o.active ? 'auth-btn btn-outline danger' : 'auth-btn btn-outline';
            }

            // Fill Form
            const fields = {
                'offerTitle': o.title, 'offerPrice': o.price, 'offerBatch': o.batchInfo,
                'offerDeadline': o.deadline, 'offerDesc': o.description,
                'offerStat1': o.stat1, 'offerStat1Label': o.stat1Label,
                'offerStat2': o.stat2, 'offerStat2Label': o.stat2Label,
                'offerStat3': o.stat3, 'offerStat3Label': o.stat3Label,
                'offerPhone': o.phone, 'offerLocation': o.location
            };
            Object.entries(fields).forEach(([id, val]) => {
                const el = document.getElementById(id);
                if (el) el.value = val || '';
            });

            // Update Preview & Stats
            const startTimeEl = document.getElementById('offerStartTime');
            if (startTimeEl && o.startedAt) {
                startTimeEl.innerText = new Date(o.startedAt.seconds * 1000).toLocaleDateString();
            }
            
            const enrollmentCountEl = document.getElementById('offerEnrollmentCount');
            if (enrollmentCountEl) {
                const offerEnrollments = users.filter(u => u.enrolledThroughOffer).length;
                enrollmentCountEl.innerText = offerEnrollments;
            }

            updateLivePreview();
        }
    } catch (err) {
        console.error("Error fetching admin data:", err);
    }
};

function updateLivePreview() {
    const p = {
        title: document.getElementById('offerTitle')?.value,
        price: document.getElementById('offerPrice')?.value,
        batch: document.getElementById('offerBatch')?.value,
        desc: document.getElementById('offerDesc')?.value,
        s1: document.getElementById('offerStat1')?.value,
        s1l: document.getElementById('offerStat1Label')?.value,
        s2: document.getElementById('offerStat2')?.value,
        s2l: document.getElementById('offerStat2Label')?.value,
        s3: document.getElementById('offerStat3')?.value,
        s3l: document.getElementById('offerStat3Label')?.value,
        phone: document.getElementById('offerPhone')?.value,
        loc: document.getElementById('offerLocation')?.value
    };

    if (document.getElementById('p-title')) document.getElementById('p-title').innerText = p.title || 'Break into tech.';
    if (document.getElementById('p-price')) document.getElementById('p-price').innerHTML = `Starting at just <span>${p.price || '₹7,999'}</span>`;
    if (document.getElementById('p-batch')) document.getElementById('p-batch').innerText = p.batch || 'Limited seats — Mohali batch';
    if (document.getElementById('p-desc')) document.getElementById('p-desc').innerText = p.desc || '';
    if (document.getElementById('p-s1')) document.getElementById('p-s1').innerText = p.s1 || '13+';
    if (document.getElementById('p-s1l')) document.getElementById('p-s1l').innerText = p.s1l || 'courses';
    if (document.getElementById('p-s2')) document.getElementById('p-s2').innerText = p.s2 || '30-180';
    if (document.getElementById('p-s2l')) document.getElementById('p-s2l').innerText = p.s2l || 'day programs';
    if (document.getElementById('p-s3')) document.getElementById('p-s3').innerText = p.s3 || '—';
    if (document.getElementById('p-s3l')) document.getElementById('p-s3l').innerText = p.s3l || 'early bird off';
    if (document.getElementById('p-phone')) document.getElementById('p-phone').innerText = p.phone || '+91-62831-48581';
    if (document.getElementById('p-loc')) document.getElementById('p-loc').innerText = p.loc || 'IT Park, Mohali';
}

function calculateBalance() {
    if (!window.editCourseDropdown || !window.editPrevPaidInput) return;
    
    const selectedOption = window.editCourseDropdown.options[window.editCourseDropdown.selectedIndex];
    const prevPaid = parseFloat(window.editPrevPaidInput.value) || 0;
    let newPrice = 0;

    if (selectedOption) {
        if (selectedOption.classList.contains('has-duration')) {
            const durationOpt = window.editDurationSelect.options[window.editDurationSelect.selectedIndex];
            newPrice = parseFloat(durationOpt?.dataset.price) || 0;
        } else {
            newPrice = parseFloat(selectedOption.dataset.price) || 0;
        }
    }

    if (window.editNewPriceInput) window.editNewPriceInput.value = newPrice;
    const balance = newPrice - prevPaid;
    if (window.editBalanceDueInput) window.editBalanceDueInput.value = balance.toFixed(2);
    
    const warning = document.getElementById('pricingWarning');
    const submitBtn = document.querySelector('#adminEditForm button[type="submit"]');

    // Negative balance check
    if (balance < 0) {
        if (warning) warning.style.display = 'block';
        if (window.editBalanceDueInput) window.editBalanceDueInput.style.color = '#ff0000';
    } else {
        if (warning) warning.style.display = 'none';
        
        // Visual indicator
        if (balance > 0) {
            if (window.editBalanceDueInput) window.editBalanceDueInput.style.color = '#ff0000';
        } else {
            if (window.editBalanceDueInput) window.editBalanceDueInput.style.color = '#fff';
        }
    }
    // NEVER disable the submit button for the admin, let them override if needed
    if (submitBtn) submitBtn.disabled = false;
};

function initAdminFeatures() {
    // Role listener removed as it's now read-only
    const showCourseDropdown = document.getElementById('showCourseDropdown');

    if (showCourseDropdown) {
        showCourseDropdown.onclick = () => {
            document.getElementById('courseDisplayArea').style.display = 'none';
            if (window.editCourseDropdown) window.editCourseDropdown.style.display = 'block';
        };
    }

    if (window.editCourseDropdown) {
        window.editCourseDropdown.addEventListener('change', () => {
            const selectedOption = window.editCourseDropdown.options[window.editCourseDropdown.selectedIndex];
            if (window.durationGroup) {
                window.durationGroup.style.display = selectedOption.classList.contains('has-duration') ? 'block' : 'none';
            }
            calculateBalance();
        });
    }
    if (window.editDurationSelect) {
        window.editDurationSelect.addEventListener('change', calculateBalance);
    }

    // --- CAMPAIGN MANAGEMENT ---
    const offerForm = document.getElementById('offerManagementForm');
    if (offerForm) {
        // Real-time Preview Listeners
        offerForm.querySelectorAll('input, textarea').forEach(input => {
            input.addEventListener('input', updateLivePreview);
        });

        offerForm.onsubmit = async (e) => {
            e.preventDefault();
            const submitBtn = offerForm.querySelector('button[type="submit"]');
            try {
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

                const offerRef = doc(db, "system_settings", "current_offer");
                await updateDoc(offerRef, {
                    title: document.getElementById('offerTitle').value,
                    price: document.getElementById('offerPrice').value,
                    batchInfo: document.getElementById('offerBatch').value,
                    deadline: document.getElementById('offerDeadline').value,
                    description: document.getElementById('offerDesc').value,
                    stat1: document.getElementById('offerStat1').value,
                    stat1Label: document.getElementById('offerStat1Label').value,
                    stat2: document.getElementById('offerStat2').value,
                    stat2Label: document.getElementById('offerStat2Label').value,
                    stat3: document.getElementById('offerStat3').value,
                    stat3Label: document.getElementById('offerStat3Label').value,
                    phone: document.getElementById('offerPhone').value,
                    location: document.getElementById('offerLocation').value,
                    updatedAt: serverTimestamp()
                });

                alert("Campaign intelligence updated successfully!");
            } catch (err) {
                alert("Failed to save campaign: " + err.message);
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = 'Save Changes';
            }
        };
    }

    // --- ADMIN EDIT FORM HANDLER (DIRECT ATTACHMENT) ---
    const adminEditForm = document.getElementById('adminEditForm');
    if (adminEditForm) {
        adminEditForm.onsubmit = async (e) => {
            e.preventDefault();
            console.log("Admin Save Triggered...");
            
            const submitBtn = adminEditForm.querySelector('button[type="submit"]');
            const userId = document.getElementById('editUserId').value;
            const newName = document.getElementById('editUserName').value;
            const newPhone = document.getElementById('editUserPhone').value;
            
            if (!userId) {
                alert("CRITICAL ERROR: No Operative ID found. Please close and re-edit the user.");
                return;
            }

            try {
                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
                }

                const userRef = doc(db, "users", userId);
                const userSnap = await getDoc(userRef);
                
                if (!userSnap.exists()) {
                    alert("User record not found in database.");
                    return;
                }

                const data = userSnap.data();
                const updateData = {
                    updatedAt: serverTimestamp()
                };

                if (newName.trim()) updateData.name = newName.trim();
                if (newPhone.trim()) updateData.phone = newPhone.trim();
                
                // Role is read-only
                
                // Update Instructor Assignment
                const instructorSelect = document.getElementById('editUserInstructor');
                let instructorId = null;
                if (instructorSelect) {
                    instructorId = instructorSelect.value || null;
                    updateData.instructorId = instructorId;
                }

                // Create activity log for assignment change
                if (instructorId && instructorId !== data.instructorId) {
                    try {
                        await addDoc(collection(db, "activity_log"), {
                            type: "INSTRUCTOR_ASSIGNMENT",
                            studentId: userId,
                            studentName: data.name || "Unknown Operative",
                            instructorId: instructorId,
                            instructorName: instructorSelect.options[instructorSelect.selectedIndex]?.text || "Mentor",
                            adminId: auth.currentUser.uid,
                            timestamp: serverTimestamp()
                        });
                        console.log("Assignment logged to database.");
                    } catch (logErr) {
                        console.error("Failed to log assignment:", logErr);
                    }
                }

                const courseDropdown = document.getElementById('editUserCourse');
                const isCourseChanging = courseDropdown && courseDropdown.style.display !== 'none';

                if (isCourseChanging) {
                    const baseCourse = courseDropdown.value;
                    const durationSelect = document.getElementById('editUserDuration');
                    const selectedOption = courseDropdown.options[courseDropdown.selectedIndex];
                    const currentCourseTextEl = document.getElementById('currentCourseText');
                    let finalCourseName = currentCourseTextEl ? currentCourseTextEl.innerText : 'None';
                    let newPrice = 0;
                    if (window.editNewPriceInput) newPrice = parseFloat(window.editNewPriceInput.value) || 0;
                    let prevPaid = parseFloat(document.getElementById('editPrevPaid').value) || 0;
                    let balance = newPrice - prevPaid;

                    if (baseCourse && baseCourse !== 'None') {
                        if (selectedOption && selectedOption.classList.contains('has-duration')) {
                            const duration = durationSelect.value;
                            finalCourseName = `${baseCourse} - ${duration} Weeks`;
                        } else {
                            finalCourseName = baseCourse;
                        }
                    } else if (baseCourse === 'None') {
                        finalCourseName = 'None';
                    }

                    let finalAdjustment = balance;
                    const restrictedKeywords = [
                        "Cyber Security",
                        "Ethical Hacking",
                        "Web Hacking",
                        "Penetration Testing",
                        "VAPT Services",
                        "OWASP & OSINT",
                        "Web Security Testing",
                        "Vulnerability Assessment & Scanning"
                    ];
                    const isRestricted = restrictedKeywords.some(s => baseCourse.toLowerCase().includes(s.toLowerCase()));

                    if (balance > 0 && data.enrolledThroughOffer && data.offerDiscount && !isRestricted) {
                        const discPercent = parseInt(data.offerDiscount.replace(/[^0-9]/g, '')) || 0;
                        finalAdjustment = balance * (1 - (discPercent / 100));
                    }

                    if (finalAdjustment > 0) {
                        updateData.pendingPayment = {
                            id: 'admin_upgrade_adj',
                            name: `Upgrade: ${finalCourseName}`,
                            price: Math.round(finalAdjustment),
                            originalPrice: Math.round(balance),
                            type: 'Adjustment',
                            timestamp: serverTimestamp()
                        };
                    } else if (finalCourseName === 'None') {
                        updateData.pendingPayment = {
                            id: 'admin_upgrade_adj',
                            action: 'remove',
                            timestamp: serverTimestamp()
                        };
                    } else {
                        updateData.pendingPayment = null;
                    }

                    let courses = data.enrolledCourses || [];
                    
                    if (finalCourseName === 'None') {
                        updateData.enrolledCourses = [];
                        updateData.paidAmount = 0;
                        updateData.pendingPayment = null;
                    } else {
                        if (courses.length > 0) {
                            courses[0].name = finalCourseName;
                            courses[0].status = "Active";
                            courses[0].totalPrice = newPrice;
                        } else if (finalCourseName !== 'N/A') {
                            courses.push({
                                name: finalCourseName,
                                type: 'Service',
                                date: new Date().toISOString(),
                                progress: 0,
                                status: "Active",
                                paidAmount: 0,
                                totalPrice: newPrice
                            });
                        }
                        updateData.enrolledCourses = courses;
                    }
                }

                await updateDoc(userRef, updateData);
                console.log("Database update successful.");
                alert("Operative data synchronized successfully!");
                document.getElementById('editUserModal').style.display = 'none';
                if (typeof fetchAdminData === 'function') fetchAdminData();

            } catch (err) {
                console.error("Save Error Detailed:", err);
                alert("DATABASE ERROR: " + err.message);
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = 'Save Changes';
                }
            }
        };
    }

    const toggleOfferBtn = document.getElementById('toggleOfferBtn');
    if (toggleOfferBtn) {
        toggleOfferBtn.onclick = async () => {
            const isActive = toggleOfferBtn.innerText.includes('Stop');
            const confirmMsg = isActive ? "Are you sure you want to STOP the campaign?" : "Launch this campaign to all users?";
            if (!confirm(confirmMsg)) return;

            try {
                toggleOfferBtn.disabled = true;
                const offerRef = doc(db, "system_settings", "current_offer");
                const updates = { 
                    active: !isActive,
                    updatedAt: serverTimestamp() 
                };
                
                if (!isActive) {
                    updates.startedAt = serverTimestamp();
                    updates.id = 'OFFER_' + Date.now(); // Generate new ID for fresh tracking
                }

                if (isActive) {
                    // Archive campaign before stopping
                    const offerSnap = await getDoc(offerRef);
                    if (offerSnap.exists()) {
                        const o = offerSnap.data();
                        
                        // Fetch users who claimed THIS specific campaign
                        const usersSnap = await getDocs(collection(db, "users"));
                        const participants = usersSnap.docs
                            .filter(d => d.data().enrolledThroughOffer && d.data().offerId === o.id)
                            .map(d => `${d.data().name || 'Unknown'} (${d.data().email || 'N/A'})`);

                        await addDoc(collection(db, "offer_history"), {
                            ...o,
                            endedAt: serverTimestamp(),
                            enrollments: participants.length,
                            operatives: participants,
                            archivedAt: serverTimestamp()
                        });
                    }
                }

                await updateDoc(offerRef, updates);
                alert(isActive ? "Campaign Terminated & Archived." : "Campaign Launched!");
                fetchAdminData();
            } catch (err) {
                alert("Toggle failed: " + err.message);
            } finally {
                toggleOfferBtn.disabled = false;
            }
        };
    }

    // Campaign Termination Logic (Legacy)
    const terminateCampaignBtn = document.getElementById('terminateCampaignBtn');
    if (terminateCampaignBtn) {
        terminateCampaignBtn.onclick = async () => {
            if (!confirm("CRITICAL ACTION: Are you sure you want to TERMINATE the current campaign? This will immediately hide the offer popup for all users.")) return;

            try {
                terminateCampaignBtn.disabled = true;
                terminateCampaignBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Terminating...';

                const offerRef = doc(db, "system_settings", "current_offer");
                const offerSnap = await getDoc(offerRef);
                if (offerSnap.exists()) {
                    const o = offerSnap.data();
                    
                    // Fetch users who claimed THIS specific campaign
                    const usersSnap = await getDocs(collection(db, "users"));
                    const participants = usersSnap.docs
                        .filter(d => d.data().enrolledThroughOffer && d.data().offerId === o.id)
                        .map(d => `${d.data().name || 'Unknown'} (${d.data().email || 'N/A'})`);
                    
                    await addDoc(collection(db, "offer_history"), {
                        ...o,
                        active: false,
                        endedAt: serverTimestamp(),
                        enrollments: participants.length,
                        operatives: participants,
                        lastAction: "Manual Termination"
                    });
                }

                await updateDoc(offerRef, {
                    active: false,
                    terminatedAt: serverTimestamp(),
                    lastAction: "Manual Termination"
                });

                alert("Campaign Terminated & Archived. The deployment has been retracted.");
                fetchAdminData(); // Refresh stats
            } catch (error) {
                console.error("Termination error:", error);
                alert("Error terminating campaign: " + error.message);
            } finally {
                terminateCampaignBtn.disabled = false;
                terminateCampaignBtn.innerHTML = '<i class="fas fa-power-off"></i> Terminate Current Campaign';
            }
        };
    }

    // Export Tools
    const exportUsersBtn = document.getElementById('exportUsersBtn');
    if (exportUsersBtn) {
        exportUsersBtn.onclick = async () => {
            try {
                const usersSnapshot = await getDocs(collection(db, "users"));
                const rows = [
                    ["Name", "Email", "Phone", "Role", "Enrolled Services", "Offer Claimed", "Offer ID", "Discount %", "Savings (INR)", "Claim Date", "Offer Status"]
                ];

                usersSnapshot.forEach(doc => {
                    const u = doc.data();
                    const enrolled = u.enrolledCourses ? u.enrolledCourses.map(c => c.name).join('; ') : "None";
                    const claimDate = u.offerClaimedAt?.seconds ? new Date(u.offerClaimedAt.seconds * 1000).toISOString() : "N/A";
                    
                    // Detailed Status Calculation
                    let status = "N/A";
                    if (u.enrolledThroughOffer) {
                        const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
                        const isExpired = claimDate !== "N/A" && (Date.now() - new Date(claimDate).getTime() > oneWeekMs);
                        status = u.offerRevoked ? "Revoked" : (isExpired ? "Expired" : "Active");
                    }

                    rows.push([
                        `"${u.name || "N/A"}"`,
                        u.email || "N/A",
                        u.phone || "N/A",
                        u.role || "user",
                        `"${enrolled}"`,
                        u.enrolledThroughOffer ? "Yes" : "No",
                        u.offerId || "N/A",
                        u.offerDiscount || "0%",
                        u.offerDiscountAmount || 0,
                        claimDate,
                        status
                    ]);
                });

                downloadCSV(rows, "DSS_Operative_Export.csv");
            } catch (err) {
                console.error("Export Error:", err);
                alert("Failed to export: " + err.message);
            }
        };
    }

    const exportCampaignsBtn = document.getElementById('exportCampaignsBtn');
    if (exportCampaignsBtn) {
        exportCampaignsBtn.onclick = async () => {
            try {
                const historySnap = await getDocs(collection(db, "offer_history"));
                const rows = [
                    ["Campaign Title", "Price Point", "Start Date", "End Date", "Enrollments", "Operatives Involved", "Description"]
                ];

                historySnap.forEach(doc => {
                    const h = doc.data();
                    const start = h.startedAt?.seconds ? new Date(h.startedAt.seconds * 1000).toISOString() : "N/A";
                    const end = h.endedAt?.seconds ? new Date(h.endedAt.seconds * 1000).toISOString() : "N/A";
                    const operatives = h.operatives ? h.operatives.join('; ') : "N/A";
                    
                    rows.push([
                        `"${h.title || "N/A"}"`,
                        `"${h.price || "N/A"}"`,
                        start,
                        end,
                        h.enrollments || 0,
                        `"${operatives.replace(/"/g, '""')}"`,
                        `"${(h.description || "").replace(/"/g, '""')}"`
                    ]);
                });

                downloadCSV(rows, "DSS_Campaign_History.csv");
            } catch (err) {
                console.error("Campaign Export Error:", err);
                alert("Failed to export campaigns: " + err.message);
            }
        };
    }
};

const downloadCSV = (rows, filename) => {
    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

// --- GLOBAL MODAL CONTROLS ---
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('close-modal') || e.target.closest('.close-modal')) {
        const modal = e.target.closest('.modal-overlay');
        if (modal) modal.style.display = 'none';
    }
    // Close modal when clicking on the background overlay
    if (e.target.classList.contains('modal-overlay')) {
        e.target.style.display = 'none';
    }
});

// Handle Phone Submission (Mandatory Modal)
const phoneForm = document.getElementById('mandatoryPhoneForm');
if (phoneForm) {
    phoneForm.onsubmit = async (e) => {
        e.preventDefault();
        const phone = document.getElementById('modalPhoneInput').value.trim();
        if (phone.length < 10) {
            alert("Please enter a valid contact number.");
            return;
        }

        try {
            const submitBtn = phoneForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';

            await updateDoc(doc(db, "users", auth.currentUser.uid), {
                phone: phone,
                updatedAt: serverTimestamp()
            });

            document.getElementById('mandatoryPhoneModal').style.display = 'none';
            alert("Operative profile finalized!");
        } catch (err) {
            alert("Failed to save phone: " + err.message);
        }
    };
}

// Dashboard Initialization Complete


// PDF Invoice Generator (Operative View)
function generatePDFInvoice(data) {
    const { jsPDF } = window.jspdf;
    if (!jsPDF) {
        alert("PDF Engine not loaded. Please refresh the page.");
        return;
    }
    const doc = new jsPDF();
    
    // Brand Header
    doc.setFillColor(5, 5, 5);
    doc.rect(0, 0, 210, 45, 'F');
    
    try {
        // Add Logo before text
        doc.addImage('../images/white-logo.png', 'PNG', 12, 10, 25, 25);
    } catch (e) {
        console.error("Logo failed to load for PDF:", e);
    }

    doc.setTextColor(255, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.text("DARK SPACE SECURITY", 40, 27);
    
    doc.setTextColor(200, 200, 200);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Official Payment Receipt | Security Intelligence Division", 40, 35);
    
    // Invoice Details
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE TO:", 15, 60);
    doc.setFont("helvetica", "normal");
    doc.text(data.customerName || "Operative", 15, 68);
    doc.text(data.customerEmail || "N/A", 15, 74);
    
    doc.setFont("helvetica", "bold");
    doc.text("PAYMENT INFO:", 135, 60);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Receipt ID: ${data.paymentId}`, 135, 68);
    doc.text(`Date: ${data.date}`, 135, 74);
    
    // Table Header
    doc.setFillColor(20, 20, 20);
    doc.rect(15, 90, 180, 10, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("Item Description", 20, 97);
    doc.text("Amount (INR)", 160, 97);
    
    // Table Body
    let y = 107;
    doc.setTextColor(0, 0, 0);
    data.items.forEach(item => {
        doc.setFont("helvetica", "normal");
        doc.text(item.name, 20, y);
        doc.text(parseFloat(item.price).toFixed(2), 160, y);
        y += 10;
    });
    
    // Totals Section
    y += 5;
    doc.setDrawColor(200, 200, 200);
    doc.line(15, y, 195, y);
    y += 12;
    
    doc.setFontSize(11);
    doc.text("Subtotal:", 125, y);
    doc.text(`INR ${parseFloat(data.subtotal).toFixed(2)}`, 160, y);
    
    y += 10;
    doc.text("Tax (18% GST):", 125, y);
    doc.text(`INR ${(data.total - data.subtotal).toFixed(2)}`, 160, y);
    
    y += 15;
    doc.setFillColor(255, 0, 0);
    doc.rect(120, y - 8, 75, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("GRAND TOTAL:", 125, y);
    doc.text(`INR ${parseFloat(data.total).toFixed(2)}`, 160, y);
    
    // Footer
    doc.setTextColor(150, 150, 150);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("This is a computer-generated receipt issued by DarkSpaceSecurity Systems.", 105, 275, { align: "center" });
    doc.text("Thank you for your investment in security intelligence. Stay vigilant.", 105, 282, { align: "center" });
    
    doc.save(`DSS_Invoice_Archive_${data.paymentId}.pdf`);
}

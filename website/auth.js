import { auth } from './firebase-config.js';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged,
    GoogleAuthProvider,
    signInWithPopup,
    GithubAuthProvider,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { db } from './firebase-config.js';
import { doc, setDoc, getDoc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Handle Signup
export const handleSignup = async (email, password, name, phone) => {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        await updateProfile(user, { displayName: name });
        await initializeUserDoc(user, name, email, phone, 'Email');
        alert("Account created successfully!");
        
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get('redirect');
        window.location.href = redirect || "dashboard.html";
    } catch (error) {
        console.error("Signup error:", error.message);
        alert("Error: " + error.message);
    }
};

// Handle Role-Based Redirection
const handleRoleRedirection = async (user, fallback = "dashboard.html") => {
    try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            const role = (userSnap.data().role || "").toLowerCase();
            if (role === "instructor") {
                // Ensure we are in the website directory for correct path
                const path = window.location.pathname;
                const prefix = path.includes('/website/') ? '' : 'website/';
                window.location.href = prefix + "instructor-dashboard.html";
                return true;
            }
        }
    } catch (e) {
        console.error("Redirection error:", e);
    }
    window.location.href = fallback;
    return false;
};

// Handle Login
export const handleLogin = async (email, password) => {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get('redirect');
        
        if (redirect) {
            window.location.href = redirect;
        } else {
            await handleRoleRedirection(user);
        }
    } catch (error) {
        console.error("Login error:", error.message);
        alert("Login failed: " + error.message);
    }
};

// social login lock
let isAuthInProgress = false;

// --- SOCIAL LOGIN FLOW WITH PRE-AUTH PHONE COLLECTION ---

const promptForPhone = () => {
    return new Promise((resolve) => {
        // Create dynamic modal for phone prompt
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.cssText = 'position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(5,5,5,0.9); backdrop-filter:blur(10px); display:flex; align-items:center; justify-content:center; z-index:20000;';
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width:400px; padding:30px; border:1px solid #ff0000; box-shadow:0 0 30px rgba(255,0,0,0.3);">
                <div class="modal-header" style="margin-bottom:20px; text-align:center;">
                    <h3 style="color:#ff0000; font-family:'Orbitron', sans-serif;"><i class="fas fa-shield-alt"></i> SECURITY CLEARANCE</h3>
                    <p style="color:#888; font-size:0.85rem; margin-top:10px;">Please provide your contact number to finalize your operative profile.</p>
                </div>
                <div class="form-group" style="margin-bottom:25px;">
                    <label style="color:#666; font-size:11px; text-transform:uppercase; letter-spacing:1px;">Contact Number</label>
                    <input type="tel" id="preAuthPhone" placeholder="+91 00000 00000" style="width:100%; background:rgba(255,0,0,0.05); border:1px solid rgba(255,0,0,0.3); padding:12px; color:#fff; border-radius:5px; margin-top:8px;">
                </div>
                <button id="confirmPhoneBtn" class="auth-btn btn-primary" style="width:100%;">CONTINUE TO LOGIN</button>
                <button id="cancelPhoneBtn" style="width:100%; background:transparent; border:none; color:#555; margin-top:15px; cursor:pointer; font-size:12px;">CANCEL</button>
            </div>
        `;

        document.body.appendChild(modal);
        const input = modal.querySelector('#preAuthPhone');
        input.focus();

        modal.querySelector('#confirmPhoneBtn').onclick = () => {
            const val = input.value.trim();
            if (val.length < 10) {
                alert("Please enter a valid contact number.");
                return;
            }
            sessionStorage.setItem('pendingSocialPhone', val);
            modal.remove();
            resolve(true);
        };

        modal.querySelector('#cancelPhoneBtn').onclick = () => {
            modal.remove();
            resolve(false);
        };
    });
};

export const loginWithGoogle = async () => {
    if (isAuthInProgress) return;
    isAuthInProgress = true;
    const provider = new GoogleAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        // Check if user already exists and has a phone number
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        let phone = null;

        if (!userSnap.exists() || !userSnap.data().phone || userSnap.data().phone === "N/A") {
            // Only prompt if missing
            const phoneConfirmed = await promptForPhone();
            if (phoneConfirmed) {
                phone = sessionStorage.getItem('pendingSocialPhone');
            }
        }

        await initializeUserDoc(user, user.displayName, user.email, phone, 'Google');
        sessionStorage.removeItem('pendingSocialPhone');
        
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get('redirect');
        
        if (redirect) {
            window.location.href = redirect;
        } else {
            await handleRoleRedirection(user);
        }
    } catch (error) {
        console.error("Google Auth Error:", error);
        if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
            alert("Google sign-in failed: " + error.message);
        }
    } finally {
        isAuthInProgress = false;
    }
};

export const loginWithGithub = async () => {
    if (isAuthInProgress) return;
    isAuthInProgress = true;
    const provider = new GithubAuthProvider();
    try {
        const result = await signInWithPopup(auth, provider);
        const user = result.user;

        // Check if user already exists and has a phone number
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        let phone = null;

        if (!userSnap.exists() || !userSnap.data().phone || userSnap.data().phone === "N/A") {
            // Only prompt if missing
            const phoneConfirmed = await promptForPhone();
            if (phoneConfirmed) {
                phone = sessionStorage.getItem('pendingSocialPhone');
            }
        }

        await initializeUserDoc(user, user.displayName, user.email, phone, 'GitHub');
        sessionStorage.removeItem('pendingSocialPhone');
        
        const urlParams = new URLSearchParams(window.location.search);
        const redirect = urlParams.get('redirect');
        
        if (redirect) {
            window.location.href = redirect;
        } else {
            await handleRoleRedirection(user);
        }
    } catch (error) {
        console.error("GitHub Auth Error:", error);
        if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
            alert("GitHub sign-in failed: " + error.message);
        }
    } finally {
        isAuthInProgress = false;
    }
};

// --- HELPER FUNCTIONS ---

const initializeUserDoc = async (user, name, email, phone, method = 'Email') => {
    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
        await setDoc(userRef, {
            name: name || "Operative",
            email: email || "N/A",
            phone: phone || "N/A",
            role: "Operative", // Default role
            authMethod: method,
            enrolledCourses: [],
            completedCourses: [],
            certificates: 0,
            expPoints: 0,
            createdAt: new Date().toISOString()
        });
    } else {
        const currentData = userDoc.data();
        const updates = {};
        
        // Ensure role exists even for legacy users
        if (!currentData.role) updates.role = "Operative";
        
        // Track the method used for this specific login session
        updates.lastAuthMethod = method;

        // Capture phone if missing
        if (phone && (!currentData.phone || currentData.phone === "N/A")) {
            updates.phone = phone;
        }

        if (Object.keys(updates).length > 0) {
            await updateDoc(userRef, updates);
        }
    }
};

export const handleLogout = async () => {
    try {
        await signOut(auth);
        
        // Calculate correct path to login.html
        const path = window.location.pathname;
        const isInWebsite = path.includes('/website/');
        const isSubdir = /\/(services|internships|courses|resources|about)\//.test(path);
        
        let loginPath = '';
        if (isInWebsite) {
            loginPath = isSubdir ? '../login.html' : 'login.html';
        } else {
            loginPath = 'website/login.html';
        }
        
        window.location.href = loginPath;
    } catch (error) {
        console.error("Logout error:", error);
    }
};

// Listen for Auth State Changes
onAuthStateChanged(auth, async (user) => {
    const loginBtns = document.querySelectorAll('.login');
    const signupBtns = document.querySelectorAll('.signup');
    
    if (user) {
        // --- REAL-TIME SYNC FOR ADMIN ADJUSTMENTS ---
        const userRef = doc(db, "users", user.uid);
        
        // Fetch role to determine dashboard link
        const userSnap = await getDoc(userRef);
        let dashboardPage = "dashboard.html";
        if (userSnap.exists()) {
            const role = (userSnap.data().role || "").toLowerCase();
            if (role === "instructor") dashboardPage = "instructor-dashboard.html";
            else if (role === "admin") dashboardPage = "dashboard.html";
        }

        const unsubscribe = onSnapshot(userRef, async (docSnap) => {
            if (docSnap.exists()) {
                const userData = docSnap.data();
                // ... (Sync logic remains same)
                if (userData.pendingPayment) {
                    const adj = userData.pendingPayment;
                    const tryAddToCart = async () => {
                        if (window.addToCartUI && window.Cart) {
                            if (adj.action === 'remove') window.Cart.remove(adj.id);
                            else if (adj.action === 'clear') window.Cart.clear();
                            else window.addToCartUI(null, adj.name, adj.price, adj.type, adj.id, adj.originalPrice);
                            await updateDoc(userRef, { pendingPayment: null });
                            return true;
                        }
                        return false;
                    };
                    if (!(await tryAddToCart())) setTimeout(tryAddToCart, 1000);
                }
            }
        });

        if (window.userDocListener) window.userDocListener();
        window.userDocListener = unsubscribe;

        if (loginBtns) loginBtns.forEach(btn => btn.style.display = 'none');
        if (signupBtns) {
            signupBtns.forEach(btn => {
                const path = window.location.pathname;
                const isInWebsite = path.includes('/website/');
                const isSubdir = /\/(services|internships|courses|resources|about)\//.test(path);
                
                let dashPrefix = '';
                if (isInWebsite) {
                    dashPrefix = isSubdir ? '../' : '';
                } else {
                    dashPrefix = 'website/';
                }

                const isDashboardPage = path.includes('dashboard.html') || path.includes('instructor-dashboard.html');
                const hasDashInParent = btn.parentNode.querySelector('.nav-dash-btn');
                
                if (!hasDashInParent && !isDashboardPage) {
                    const dashBtn = document.createElement('a');
                    dashBtn.href = dashPrefix + dashboardPage;
                    dashBtn.className = "nav-dash-btn";
                    dashBtn.innerText = "Dashboard";
                    btn.parentNode.insertBefore(dashBtn, btn);
                }

                btn.innerText = "Logout";
                btn.classList.add('logout-btn');
                btn.href = "#";
                btn.onclick = (e) => {
                    e.preventDefault();
                    handleLogout();
                };
            });
        }
    }
});

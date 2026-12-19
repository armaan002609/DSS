import { db, auth } from './firebase-config.js';
import { 
    collection, 
    addDoc, 
    serverTimestamp, 
    doc, 
    updateDoc, 
    arrayUnion, 
    getDoc,
    query, 
    orderBy, 
    getDocs, 
    deleteDoc
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Save Contact Query to Firestore
export const saveContactQuery = async (name, email, phone, query) => {
    try {
        const docRef = await addDoc(collection(db, "contact_queries"), {
            name,
            email,
            phone,
            query,
            timestamp: serverTimestamp()
        });
        console.log("Query saved with ID: ", docRef.id);
        return true;
    } catch (error) {
        console.error("Error saving query: ", error);
        alert("Error sending message: " + error.message);
        return false;
    }
};

// Enroll User in a Course
export const enrollInCourse = async (courseName, courseImage) => {
    const user = auth.currentUser;
    if (!user) {
        alert("Please login to enroll in courses.");
        window.location.href = "../login.html";
        return;
    }

    try {
        const userRef = doc(db, "users", user.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            const alreadyEnrolled = userData.enrolledCourses?.some(c => c.name === courseName);
            
            if (alreadyEnrolled) {
                alert("You are already enrolled in this course! Redirecting to dashboard...");
                window.location.href = "../dashboard.html";
                return;
            }
        }

        // Add to enrolledCourses and Intelligence Feed
        await updateDoc(userRef, {
            enrolledCourses: arrayUnion({
                name: courseName,
                image: courseImage,
                progress: 0,
                enrolledAt: new Date().toISOString()
            }),
            expPoints: (userDoc.data()?.expPoints || 0) + 100 // Award 100 XP for enrolling
        });

        alert(`Successfully enrolled in ${courseName}!`);
        window.location.href = "../dashboard.html";
    } catch (error) {
        console.error("Enrollment error:", error);
        alert("Enrollment failed: " + error.message);
    }
};

// --- BLOG SYSTEM ---

// ... (previous upload logic)

// Update an existing blog
export const updateBlog = async (id, data) => {
    try {
        const blogRef = doc(db, "blogs", id);
        await updateDoc(blogRef, data);
        return true;
    } catch (error) {
        console.error("Update error:", error);
        return false;
    }
};
// Convert Image File to Base64 String (Bypasses Firebase Storage Upgrade)
export const uploadBlogImage = (file, onProgress) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onprogress = (event) => {
            if (event.lengthComputable && onProgress) {
                const percent = Math.round((event.loaded / event.total) * 100);
                onProgress(percent);
            }
        };
        reader.onload = () => resolve(reader.result);
        reader.onerror = (error) => reject(error);
    });
};

// Add a new blog (Admin only)
export const addBlog = async (blogData) => {
    try {
        const docRef = await addDoc(collection(db, "blogs"), {
            ...blogData,
            createdAt: serverTimestamp(),
            timestamp: new Date().toISOString()
        });
        console.log("Blog added with ID: ", docRef.id);
        return true;
    } catch (error) {
        console.error("Error adding blog: ", error);
        alert("Error: " + error.message);
        return false;
    }
};

// Delete a blog (Admin only)
export const deleteBlog = async (blogId) => {
    if (!confirm("Are you sure you want to delete this blog? This action cannot be undone.")) return false;
    try {
        await deleteDoc(doc(db, "blogs", blogId));
        return true;
    } catch (error) {
        console.error("Error deleting blog:", error);
        alert("Delete failed: " + error.message);
        return false;
    }
};

export const getBlogs = async () => {
    try {
        const q = query(collection(db, "blogs"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        const blogs = [];
        querySnapshot.forEach((doc) => {
            blogs.push({ id: doc.id, ...doc.data() });
        });
        return blogs;
    } catch (error) {
        console.error("Error fetching blogs: ", error);
        // Fallback to unordered if index is missing
        try {
            const qBasic = query(collection(db, "blogs"));
            const snap = await getDocs(qBasic);
            const basicBlogs = [];
            snap.forEach(d => basicBlogs.push({ id: d.id, ...d.data() }));
            return basicBlogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        } catch (e) {
            return [];
        }
    }
};

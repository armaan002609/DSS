// Reusable Footer Component
(function() {
    // New logic for reorganized structure
    const path = window.location.pathname;
    let prefix = '';      // Path to reach root directory
    let pagesPrefix = ''; // Path to reach pages inside 'website/' folder

    // Improved logic for reorganized structure (works with or without 'website/' in URL)
    const isWebsiteDir = path.includes('/website/') || path.includes('/website');
    
    if (isWebsiteDir) {
        // We are inside the 'website/' directory or a virtual path mapping to it
        const contentPath = path.includes('/website/') ? path.split('/website/')[1] : path.split('/website')[1] || '';
        const parts = contentPath.split('/').filter(p => p !== '' && !p.endsWith('.html'));
        
        if (parts.length >= 1) {
            // Inside a subdirectory like website/courses/ or website/services/
            prefix = '../../';
            pagesPrefix = '../';
        } else {
            // Inside website/ root level (like website/courses.html)
            prefix = '../';
            pagesPrefix = '';
        }
    } else {
        // We are in the root (index.html)
        prefix = '';
        pagesPrefix = 'website/';
    }

    const footerHTML = `
    <!-- ================= GLOBAL FOOTER ================= -->
    <footer class="global-footer">
        <div class="footer-links">
            <div class="footer-col">
                <h3>Quick links</h3>
                <a href="${prefix}index.html">Home</a>
                <a href="${pagesPrefix}about/about.html">About</a>
                <a href="${pagesPrefix}internship.html">Internship</a>
                <a href="${pagesPrefix}services.html">Service</a>
            </div>

            <div class="footer-col">
                <h3>Useful</h3>
                <a href="${pagesPrefix}courses.html">Courses</a>
                <a href="${pagesPrefix}resources/blogs.html">Blog</a>
                <a href="${pagesPrefix}contact.html">Contact</a>
            </div>

            <div class="footer-col">
                <h3>Contact Us</h3>
                <p class="footer-contact">
                    <i class="fa-solid fa-envelope"></i>
                    DarkSpaceSecurity@darkspacesecurity.io
                </p>
                <p class="footer-contact">
                    <i class="fa-solid fa-phone"></i>
                    +91-9805569637
                </p>
            </div>
        </div>

        <!-- COPYRIGHT SECTION -->
        <div class="footer-bottom">
            <p>DarkSpaceSecurity &copy; 2024. All rights reserved.</p>
            <div class="footer-socials">
                <a href="https://www.linkedin.com/company/darkcyber-space/" target="_blank" aria-label="linkedin">
                    <i class="fa-brands fa-linkedin"></i>
                </a>
                <a href="https://www.instagram.com/dark_space_security" target="_blank" aria-label="Instagram">
                    <i class="fa-brands fa-instagram"></i>
                </a>
            </div>
        </div>
    </footer>

    <!-- Floating WhatsApp -->
    <a href="https://wa.me/9459534453" class="whatsapp-float" target="_blank">
        <i class="fa-brands fa-whatsapp"></i>
    </a>
    `;

    document.write(footerHTML);
})();



document.addEventListener('DOMContentLoaded', () => {
    // FAQ Accordion Toggle
    const faqHeaders = document.querySelectorAll('.faq-header');
    faqHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                if (otherItem !== item) otherItem.classList.remove('active');
            });
            item.classList.toggle('active');
        });
    });

    // Intersection Observer for Section Reveals
    const sections = document.querySelectorAll('.pt-section, .feature-card, .service-box, .fs-card, .fs-service-box, .step-box');
    const revealOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    sections.forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        revealObserver.observe(section);
    });
});

// Tools Modal System
window.openToolModal = function(toolKey) {
    const toolsData = {
        html: { title: "HTML5", icon: "fa-brands fa-html5", color: "#E34F26", desc: "The foundation of the web." },
        css: { title: "CSS3", icon: "fa-brands fa-css3-alt", color: "#1572B6", desc: "Styling the digital world." },
        js: { title: "JavaScript", icon: "fa-brands fa-js", color: "#F7DF1E", desc: "Interactive and dynamic behavior." },
        react: { title: "React", icon: "fa-brands fa-react", color: "#61DAFB", desc: "Modern UI library." },
        node: { title: "Node.js", icon: "fa-brands fa-node-js", color: "#339933", desc: "Scalable backend logic." },
        mongodb: { title: "MongoDB", icon: "fa-solid fa-database", color: "#47A248", desc: "Flexible NoSQL database." },
        github: { title: "GitHub", icon: "fa-brands fa-github", color: "#ffffff", desc: "Version control and collaboration." },
        aws: { title: "AWS", icon: "fa-brands fa-aws", color: "#FF9900", desc: "Cloud infrastructure." },
        // ... (Keep existing data)
    };
    const data = toolsData[toolKey];
    if(!data) return;
    document.getElementById('modalTitle').innerText = data.title;
    document.getElementById('modalDesc').innerText = data.desc;
    const iconEl = document.getElementById('modalIcon');
    iconEl.className = data.icon;
    iconEl.style.color = data.color;
    document.getElementById('toolModal').style.display = "flex";
};

window.closeToolModal = function() {
    document.getElementById('toolModal').style.display = "none";
};

window.initBuyDropdown = function(programSlug) {
    console.log("initBuyDropdown called for:", programSlug);
    const dropdown = document.getElementById("buyDropdown");
    const trigger = document.querySelector(".buy-now-trigger");
    console.log("Dropdown found:", !!dropdown, "Trigger found:", !!trigger);
    const heroImg = document.querySelector(".hero-right img")?.src || "../images/cyber-security.png";

    if (trigger) {
        trigger.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            dropdown.style.display = dropdown.style.display === "block" ? "none" : "block";
        };
    }

    document.querySelectorAll(".buy-option").forEach(option => {
        option.onclick = (e) => {
            e.preventDefault();
            const courseName = document.querySelector("h1").innerText.replace(/\n/g, ' ').trim();
            const duration = option.getAttribute('data-duration') + ' Weeks';
            const price = option.getAttribute('data-price');
            const itemName = `${courseName} - ${duration}`;
            
            if (window.addToCartUI) {
                window.addToCartUI(e, itemName, price, 'Program', programSlug + '_' + duration.replace(' ', ''));
            } else {
                window.location.href = `../payment.html?type=Program&item=${encodeURIComponent(itemName)}&price=${price}`;
            }
        };
    });

    window.addEventListener("click", (e) => {
        if (dropdown && !e.target.closest(".buy-dropdown") && !e.target.closest(".buy-now-trigger")) {
            dropdown.style.display = "none";
        }
    });
};

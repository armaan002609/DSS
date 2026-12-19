function toggleMenu() {
  document.getElementById("navMenu").classList.toggle("active");
  document.querySelector(".hamburger").classList.toggle("active");
}

// Initialize Premium Space Background
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById('space-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width, height, particles = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    initParticles();
  }

  function initParticles() {
    particles = [];
    const isMobile = width < 768;
    // Number of particles depends on screen size, much less on mobile
    const density = isMobile ? 12000 : 4000;
    const numParticles = Math.floor((width * height) / density);
    for(let i=0; i<numParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isMobile ? (Math.random() * 1.0 + 0.5) : (Math.random() * 1.5 + 0.5),
        speedY: Math.random() * 0.5 + 0.1,
        speedX: (Math.random() - 0.5) * 0.2,
        alpha: Math.random() * 0.8 + 0.2,
        color: Math.random() > 0.9 ? '#ff0000' : (Math.random() > 0.8 ? '#5a4bdc' : '#ffffff')
      });
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x -= p.speedX;
      
      if(p.y < 0) {
        p.y = height;
        p.x = Math.random() * width;
      }
      if(p.x < 0) p.x = width;
      if(p.x > width) p.x = 0;
      
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();

  // Also initialize Vanta.js NET on top with a transparent background
  if (typeof VANTA !== 'undefined') {
    const isMobileVanta = window.innerWidth < 768;
    VANTA.NET({
      el: "#vanta-bg",
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.00,
      minWidth: 200.00,
      scale: 1.00,
      scaleMobile: 0.70,
      color: 0xff0000,          
      backgroundColor: 0x050505,
      backgroundAlpha: 0.0, // Transparent so canvas shows through!
      points: isMobileVanta ? 8.00 : 15.00,
      maxDistance: isMobileVanta ? 18.00 : 24.00,
      spacing: isMobileVanta ? 26.00 : 18.00,
      showDots: true
    });
  }

  // Roadmap Reveal Logic
  const roadmapItems = document.querySelectorAll('.roadmap-preview-item');
  if (roadmapItems.length > 0) {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px"
    };
    
    const roadmapObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);
    
    roadmapItems.forEach(item => {
      roadmapObserver.observe(item);
    });
  }

  // --- SECURITY ENHANCEMENTS ---
  
  // 1. Disable Right-Click (Context Menu)
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // 2. Disable Developer Shortcuts
  document.addEventListener('keydown', (e) => {
    // Disable F12
    if (e.key === 'F12') {
      e.preventDefault();
    }
    // Disable Ctrl+Shift+I (Inspect), Ctrl+Shift+J (Console), Ctrl+Shift+C (Elements), Ctrl+U (Source)
    if (e.ctrlKey && (e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C') || e.key === 'u')) {
      e.preventDefault();
    }
  });

  // 3. Disable Text Selection via JS (Backup for CSS)
  document.onselectstart = () => false;
});

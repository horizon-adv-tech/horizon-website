/**
 * HORIZON ADV TECH — "PREMIUM TITANIUM" JAVASCRIPT
 * Features: Three.js Procedural Tank, GSAP Parallax, Magnetic Cursor
 */

'use strict';

// Ensure GSAP plugins are ready
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

/* ================================================================
   1. CUSTOM MAGNETIC CURSOR
   ================================================================ */
const cursorDot = document.getElementById('cursor-dot');
const cursorRing = document.getElementById('cursor-ring');
let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

function animateCursor() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    if (cursorDot) {
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
    }
    if (cursorRing) {
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;
    }
    requestAnimationFrame(animateCursor);
}
requestAnimationFrame(animateCursor);

document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-hover');
        el.style.transform = '';
    });
    el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const pull = 0.2;
        el.style.transform = `translate(${(e.clientX - cx) * pull}px, ${(e.clientY - cy) * pull}px)`;
    });
});

/* ================================================================
   2. STICKY NAV
   ================================================================ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

/* ================================================================
   3. THREE.JS PROCEDURAL 3D TANK
   ================================================================ */
function init3DTank() {
    if (typeof THREE === 'undefined') return;
    const canvas = document.getElementById('tank-canvas');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.set(25, 20, 35);
    camera.lookAt(0, 0, 0);

    // Group to hold the entire tank assembly
    const tankGroup = new THREE.Group();
    scene.add(tankGroup);

    // Materials - Titanium & Glass aesthetic
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0.1,
        roughness: 0.05,
        transmission: 0.9, 
        thickness: 0.5,
        transparent: true,
        opacity: 0.7
    });

    const solidMat = new THREE.MeshStandardMaterial({
        color: 0xebebed,
        metalness: 0.8,
        roughness: 0.2
    });

    const accentMat = new THREE.MeshStandardMaterial({
        color: 0x0066cc,
        metalness: 0.5,
        roughness: 0.1
    });

    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0066cc, transparent: true, opacity: 0.4 });
    const edgeDarkMat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.1 });

    // Helper to add edges to geometry
    function addEdges(mesh, material) {
        const edges = new THREE.EdgesGeometry(mesh.geometry);
        const line = new THREE.LineSegments(edges, material);
        mesh.add(line);
    }

    // --- Sub-components ---
    const coverGroup = new THREE.Group();
    const chassisGroup = new THREE.Group();
    const racksGroup = new THREE.Group();
    const manifoldGroup = new THREE.Group();

    tankGroup.add(coverGroup, chassisGroup, racksGroup, manifoldGroup);

    // 1. Chassis (Glassy main body)
    const chassisGeo = new THREE.BoxGeometry(20, 15, 12);
    const chassisMesh = new THREE.Mesh(chassisGeo, glassMat);
    chassisMesh.position.y = 0;
    addEdges(chassisMesh, edgeDarkMat);
    chassisGroup.add(chassisMesh);

    // 2. Cover (Solid top)
    const coverGeo = new THREE.BoxGeometry(21, 1.5, 13);
    const coverMesh = new THREE.Mesh(coverGeo, solidMat);
    coverMesh.position.y = 8.25;
    addEdges(coverMesh, edgeMat);
    coverGroup.add(coverMesh);

    // 3. Racks (Inside chassis)
    for (let i = 0; i < 4; i++) {
        const rackGeo = new THREE.BoxGeometry(3, 12, 8);
        const rackMesh = new THREE.Mesh(rackGeo, solidMat);
        rackMesh.position.set(-6.5 + (i * 4.33), -1, 0);
        addEdges(rackMesh, edgeMat);
        
        // Mock server blades inside rack
        for(let j=0; j<8; j++) {
            const bladeGeo = new THREE.BoxGeometry(2.8, 0.5, 7.8);
            const bladeMesh = new THREE.Mesh(bladeGeo, accentMat);
            bladeMesh.position.y = -5 + (j * 1.4);
            rackMesh.add(bladeMesh);
        }
        racksGroup.add(rackMesh);
    }

    // 4. Manifold (Pipes at bottom)
    const pipeGeo = new THREE.CylinderGeometry(0.8, 0.8, 18, 16);
    pipeGeo.rotateZ(Math.PI / 2);
    
    const pipe1 = new THREE.Mesh(pipeGeo, accentMat);
    pipe1.position.set(0, -6, 3);
    addEdges(pipe1, edgeDarkMat);
    manifoldGroup.add(pipe1);

    const pipe2 = new THREE.Mesh(pipeGeo, accentMat);
    pipe2.position.set(0, -6, -3);
    addEdges(pipe2, edgeDarkMat);
    manifoldGroup.add(pipe2);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0x0066cc, 1.2);
    backLight.position.set(-10, 10, -15);
    scene.add(backLight);

    // Resize handler
    function resize() {
        if (!canvas.parentElement) return;
        const width = canvas.parentElement.clientWidth;
        const height = canvas.parentElement.clientHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize);
    resize();

    // Mouse Interaction (Drag to rotate)
    let isDragging = false;
    let prevMouseX = 0;
    
    canvas.addEventListener('mousedown', (e) => {
        isDragging = true;
        prevMouseX = e.clientX;
        document.body.style.cursor = 'grabbing';
    });
    
    window.addEventListener('mouseup', () => {
        isDragging = false;
        document.body.style.cursor = 'none';
    });
    
    window.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaX = e.clientX - prevMouseX;
            tankGroup.rotation.y += deltaX * 0.01;
            prevMouseX = e.clientX;
        }
    });

    // Auto rotation & Render Loop
    function render() {
        if (!isDragging) {
            tankGroup.rotation.y += 0.002;
        }
        renderer.render(scene, camera);
        requestAnimationFrame(render);
    }
    requestAnimationFrame(render);

    // Expose groups for GSAP animations
    window.tankParts = {
        group: tankGroup,
        cover: coverGroup,
        chassis: chassisGroup,
        racks: racksGroup,
        manifold: manifoldGroup
    };
}
init3DTank();

/* ================================================================
   4. GSAP SCROLL ANIMATIONS & 3D TANK CONTROLLER
   ================================================================ */
function initGSAP() {
    if (typeof gsap === 'undefined') return;

    // ----- 3D Tank Scroll Interaction -----
    const steps = document.querySelectorAll('.anatomy-step');
    
    // Create a base timeline for the tank explosion
    if (window.tankParts) {
        const { cover, racks, manifold } = window.tankParts;

        // Reset positions
        gsap.set(cover.position, { y: 0 });
        gsap.set(racks.position, { y: 0 });
        gsap.set(manifold.position, { y: 0 });

        ScrollTrigger.create({
            trigger: "#anatomy",
            start: "top center",
            end: "bottom center",
            onUpdate: (self) => {
                const progress = self.progress;
                
                // Determine active step based on progress
                let activeIdx = 0;
                if (progress > 0.25) activeIdx = 1;
                if (progress > 0.5) activeIdx = 2;
                if (progress > 0.75) activeIdx = 3;

                steps.forEach((step, i) => {
                    step.classList.toggle('active', i === activeIdx);
                });

                // "Explode" the model safely based on progress
                // Cover lifts up
                gsap.to(cover.position, { y: progress * 6, duration: 0.5, ease: "power2.out", overwrite: "auto" });
                // Racks lift slightly
                gsap.to(racks.position, { y: progress * 3, duration: 0.5, ease: "power2.out", overwrite: "auto" });
                // Manifold drops
                gsap.to(manifold.position, { y: -progress * 4, duration: 0.5, ease: "power2.out", overwrite: "auto" });
            }
        });
    }

    // ----- Standard GSAP Reveals -----
    
    // Bento Cards delayed appearance
    gsap.fromTo('.bento-card', 
        { y: 50, opacity: 0 }, 
        { 
            y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out',
            scrollTrigger: {
                trigger: '.bento-grid',
                start: 'top 80%'
            }
        }
    );

    // General Reveal Utility
    const reveals = document.querySelectorAll('.reveal');
    reveals.forEach(el => {
        gsap.fromTo(el,
            { y: 30, opacity: 0 },
            {
                y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 85%'
                }
            }
        );
    });
}
// Init GSAP after a tiny delay so layout is complete
setTimeout(initGSAP, 100);

/* ================================================================
   5. FORM SUBMISSION HANDLER
   ================================================================ */
const form = document.getElementById('consultation-form');
const status = document.getElementById('form-status');

if (form && status) {
    form.addEventListener('submit', async e => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        const origText = btn.innerHTML;
        btn.innerHTML = `Sending... <span class="arrow-icon">↻</span>`;
        btn.disabled = true;

        try {
            const res = await fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { Accept: 'application/json' },
            });
            if (res.ok) {
                status.style.display = 'block';
                status.textContent = 'Request Received. Our engineering team will contact you shortly.';
                status.style.color = '#2e7d32';
                status.style.background = '#e8f5e9';
                form.reset();
            } else {
                throw new Error('server_error');
            }
        } catch {
            status.style.display = 'block';
            status.textContent = 'Connection failed. Please retry or email us directly.';
            status.style.color = '#c62828';
            status.style.background = '#ffebee';
        } finally {
            btn.innerHTML = origText;
            btn.disabled = false;
        }
    });
}
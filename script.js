var form = document.getElementById("consultation-form");
var statusMessage = document.getElementById("form-status");

async function handleSubmit(event) {
    event.preventDefault(); // Stops the page from redirecting
    
    var data = new FormData(event.target);
    
    // Change button text to show it's working
    var submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.innerText = "Sending Request...";
    submitBtn.disabled = true;

    fetch(event.target.action, {
        method: form.method,
        body: data,
        headers: {
            'Accept': 'application/json'
        }
    }).then(response => {
        if (response.ok) {
            // Show our custom success message
            statusMessage.style.display = "block";
            statusMessage.innerHTML = "Specification Request Received. Our engineering team will contact you shortly.";
            form.reset(); // Clear the form
            
            // Reset button
            submitBtn.innerText = "Submit Request";
            submitBtn.disabled = false;
        } else {
            response.json().then(data => {
                statusMessage.style.display = "block";
                statusMessage.style.backgroundColor = "#fce4e4";
                statusMessage.style.color = "#cc0000";
                statusMessage.style.borderLeftColor = "#cc0000";
                
                if (Object.hasOwn(data, 'errors')) {
                    statusMessage.innerHTML = data["errors"].map(error => error["message"]).join(", ");
                } else {
                    statusMessage.innerHTML = "Oops! There was a problem submitting your form.";
                }
                submitBtn.innerText = "Submit Request";
                submitBtn.disabled = false;
            })
        }
    }).catch(error => {
        statusMessage.style.display = "block";
        statusMessage.innerHTML = "Oops! There was a problem connecting to the server.";
        submitBtn.innerText = "Submit Request";
        submitBtn.disabled = false;
    });
}

form.addEventListener("submit", handleSubmit);

// --- Scroll Reveal Animation Logic ---
function reveal() {
    var reveals = document.querySelectorAll(".reveal");

    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        var elementVisible = 100; // How many pixels must show before animating

        if (elementTop < windowHeight - elementVisible) {
            reveals[i].classList.add("active");
        }
    }
}

// Check on scroll
window.addEventListener("scroll", reveal);

// Trigger once immediately so elements already on screen load in
reveal();

// --- Live Data Counter Animation ---
const counters = document.querySelectorAll('.counter');
const speed = 200; // The lower the number, the faster the counting

// We use an IntersectionObserver (Advanced JS) to only trigger when visible
const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                
                // Calculate the increment step
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 15); // Update every 15 milliseconds
                } else {
                    counter.innerText = target;
                }
            };
            
            updateCount();
            observer.unobserve(counter); // Stop observing once it finishes counting
        }
    });
}, {
    threshold: 0.5 // Trigger when 50% of the section is visible
});

// Attach the observer to each counter
counters.forEach(counter => {
    counterObserver.observe(counter);
});

// --- Interactive Hotspots (Mobile Tap Support) ---
const hotspots = document.querySelectorAll('.hotspot');

hotspots.forEach(hotspot => {
    hotspot.addEventListener('click', function(e) {
        // Prevent clicking the document body and immediately hiding it
        e.stopPropagation(); 
        
        // Close all other tooltips first
        hotspots.forEach(h => {
            if (h !== this) h.classList.remove('active');
        });
        
        // Toggle the one that was clicked
        this.classList.toggle('active');
    });
});

// Click anywhere else on the screen to close the tooltips
document.addEventListener('click', function() {
    hotspots.forEach(h => h.classList.remove('active'));
});
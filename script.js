/**
 * Indus Global Exports - Premium B2B Website Script
 * Sourcing Integrity, Delivered Globally.
 */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // 1. Sticky Header & Padding Shrink on Scroll
    // ==========================================================================
    const header = document.getElementById('header');
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initial execution in case of page refresh mid-way


    // ==========================================================================
    // 2. Fullscreen Mobile Navigation Menu Toggle
    // ==========================================================================
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    const navCtaBtn = document.getElementById('nav-cta-btn');

    const toggleMenu = () => {
        mobileToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Prevent body scrolling when mobile menu drawer is open
        if (navMenu.classList.contains('active')) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    };

    const closeMenu = () => {
        mobileToggle.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', toggleMenu);
    
    // Close menu when clicking individual navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    if (navCtaBtn) {
        navCtaBtn.addEventListener('click', closeMenu);
    }

    const mobileDrawerCta = document.querySelector('.mobile-drawer-cta');
    if (mobileDrawerCta) {
        mobileDrawerCta.addEventListener('click', closeMenu);
    }


    // ==========================================================================
    // 3. Scrollspy - Highlight Active Link on Scroll
    // ==========================================================================
    const sections = document.querySelectorAll('section');

    const highlightNavLink = () => {
        let scrollPosition = window.scrollY + 200; // Offset for header trigger zone

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    };

    window.addEventListener('scroll', highlightNavLink);


    // ==========================================================================
    // 4. Scroll Reveal Animations (Intersection Observer)
    // ==========================================================================
    // Add 'reveal' class dynamically to elements we want to animate on scroll
    const animatedElements = [
        '.section-header', 
        '.why-card', 
        '.product-card', 
        '.process-step', 
        '.about-content', 
        '.about-visual',
        '.badge-card',
        '.global-visual-map',
        '.global-reach-content',
        '.testimonial-card',
        '.contact-info-panel',
        '.contact-form-panel'
    ];

    animatedElements.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('reveal');
        });
    });

    const revealOnScroll = () => {
        const reveals = document.querySelectorAll('.reveal');
        
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    obs.unobserve(entry.target); // Animate once only for performance
                }
            });
        }, {
            threshold: 0.15, // Trigger when 15% of the element is visible
            rootMargin: '0px 0px -50px 0px'
        });

        reveals.forEach(reveal => {
            observer.observe(reveal);
        });
    };

    if ('IntersectionObserver' in window) {
        revealOnScroll();
    } else {
        // Fallback for older browsers
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('active'));
    }


    // ==========================================================================
    // 5. Interactive B2B Sourcing Form Submission & Validation
    // ==========================================================================
    const inquiryForm = document.getElementById('inquiry-form');
    const submitBtn = document.getElementById('submit-btn');
    const successOverlay = document.getElementById('form-success');
    const successResetBtn = document.getElementById('btn-success-reset');

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop page reload

            // Remove any existing error messages
            const existingError = inquiryForm.querySelector('.form-error-banner');
            if (existingError) {
                existingError.remove();
            }

            // Helper to render error messages dynamically inside the B2B form
            const showError = (message) => {
                const errorBanner = document.createElement('div');
                errorBanner.className = 'form-error-banner';
                errorBanner.style.backgroundColor = 'rgba(220, 38, 38, 0.12)';
                errorBanner.style.borderLeft = '4px solid #dc2626';
                errorBanner.style.color = '#fca5a5';
                errorBanner.style.padding = '12px 16px';
                errorBanner.style.borderRadius = '6px';
                errorBanner.style.fontSize = '0.9rem';
                errorBanner.style.marginBottom = '20px';
                errorBanner.style.lineHeight = '1.5';
                errorBanner.innerHTML = `<strong>Sourcing desk warning:</strong><br>▪ ${message}`;
                
                inquiryForm.insertBefore(errorBanner, inquiryForm.firstChild);
                errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            };

            // Active loading visual feedback state
            submitBtn.classList.add('loading');
            submitBtn.disabled = true;
            
            const btnText = submitBtn.querySelector('.btn-text');
            const originalText = btnText.textContent;
            btnText.textContent = "Transmitting Sourcing Parameters...";

            // Gather inputs mapped to PostgreSQL database schema fields
            const payload = {
                full_name: document.getElementById('form-name').value,
                company_name: document.getElementById('form-company').value,
                email: document.getElementById('form-email').value,
                phone: document.getElementById('form-phone').value,
                country: document.getElementById('form-country').value,
                product_interest: document.getElementById('form-interest').value,
                message: document.getElementById('form-message').value
            };

            // Resolve B2B API base URL dynamically (targets local backend in dev, absolute Render service URL in production)
            const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:';
            const apiBase = isLocal 
                ? 'http://localhost:5000' 
                : 'https://indus-global-exports-backend.onrender.com'; // ⚠️ Swap this URL with your actual deployed Render service URL

            // Conduct asynchronous handshake
            fetch(`${apiBase}/api/inquiry`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) {
                    const errMsg = data.errors 
                        ? data.errors.map(err => err.message).join('<br>▪ ')
                        : (data.message || 'Sourcing transmission failed.');
                    throw new Error(errMsg);
                }
                return data;
            })
            .then(() => {
                // Reset submit button state
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                btnText.textContent = originalText;

                // Show visual success overlay
                successOverlay.classList.add('active');
            })
            .catch((err) => {
                // Reset submit button state
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                btnText.textContent = originalText;

                // Display warnings
                showError(err.message);
            });
        });
    }

    if (successResetBtn) {
        successResetBtn.addEventListener('click', () => {
            // Dismiss success overlay
            successOverlay.classList.remove('active');
            // Remove any leftover error banners
            const existingError = inquiryForm.querySelector('.form-error-banner');
            if (existingError) {
                existingError.remove();
            }
            // Clear all input elements
            inquiryForm.reset();
        });
    }


    // ==========================================================================
    // 6. Interactive WhatsApp Floating Widget - Wiggle Prompt
    // ==========================================================================
    const whatsappWidget = document.getElementById('whatsapp-widget');

    if (whatsappWidget) {
        // Subtle periodic wiggle reminder to draw focus to direct trade chat desk
        setInterval(() => {
            const btn = whatsappWidget.querySelector('.whatsapp-btn');
            if (btn) {
                btn.style.transform = 'scale(1.1) rotate(5deg)';
                setTimeout(() => {
                    btn.style.transform = 'scale(1.1) rotate(-5deg)';
                    setTimeout(() => {
                        btn.style.transform = 'scale(1.1) rotate(5deg)';
                        setTimeout(() => {
                            btn.style.transform = '';
                        }, 100);
                    }, 100);
                }, 100);
            }
        }, 9000); // Triggers wiggle once every 9 seconds
    }
    
});

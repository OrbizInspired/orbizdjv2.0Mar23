/**
 * Neighborhood Pulse - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {

    // 1. Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const closeMenuBtn = document.getElementById('close-menu-btn');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function toggleMenu() {
        mobileMenuOverlay.classList.toggle('active');
        document.body.style.overflow = mobileMenuOverlay.classList.contains('active') ? 'hidden' : '';
    }

    if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMenu);
    if (closeMenuBtn) closeMenuBtn.addEventListener('click', toggleMenu);

    mobileLinks.forEach(link => {
        link.addEventListener('click', toggleMenu);
    });

    // 2. Sticky Navbar & active links
    const navbar = document.getElementById('navbar');
    const sections = document.querySelectorAll('section, header');
    const navLinks = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        // Sticky nav
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Active link highlight
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - 200)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // 3. Number Counter Animation for Hero Stats
    const counters = document.querySelectorAll('.counter');
    const speed = 200; // lower = faster

    const animateCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const inc = target / speed;

                if (count < target) {
                    counter.innerText = Math.ceil(count + inc);
                    setTimeout(updateCount, 20);
                } else {
                    counter.innerText = target;
                }
            };

            // Only animate if in viewport (simple check for hero area)
            updateCount();
        });
    }

    // Trigger on load for hero
    setTimeout(animateCounters, 500);

    // 4. Dummy Data for Deals Discoverability Engine
    const dummyDeals = [
        {
            id: 1,
            category: 'food',
            isFlash: true,
            merchant: "Bikanerwala Sweets",
            title: "BOGO Free Jalebi & Fafda",
            oldPrice: "₹240",
            newPrice: "₹120",
            img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=400",
            tag: "Restaurant",
            tagIcon: "fa-pizza-slice",
            timeEnd: "Ends in 2h 15m",
            badge: "Flash Deal"
        },
        {
            id: 2,
            category: 'retail',
            isFlash: false,
            merchant: "FabIndia Boutiques",
            title: "Summer Kurta Collection 30% Off",
            oldPrice: "Varies",
            newPrice: "-30%",
            img: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=400",
            tag: "Boutique",
            tagIcon: "fa-shirt",
            timeEnd: "Ends Tonight",
            badge: "Local Favorite"
        },
        {
            id: 3,
            category: 'service',
            isFlash: true,
            merchant: "Lakme Beauty Salon",
            title: "Walk-in Haircuts 40% Off",
            oldPrice: "₹500",
            newPrice: "₹300",
            img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=400",
            tag: "Beauty",
            tagIcon: "fa-scissors",
            timeEnd: "Next 3 Hours",
            badge: "Filling Slots"
        },
        {
            id: 4,
            category: 'food',
            isFlash: false,
            merchant: "Reliance Fresh",
            title: "Organic Mangoes 1Kg",
            oldPrice: "₹150",
            newPrice: "₹99",
            img: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&q=80&w=400",
            tag: "Grocery",
            tagIcon: "fa-leaf",
            timeEnd: "While supplies last",
            badge: "Fresh Produce"
        },
        {
            id: 5,
            category: 'retail',
            isFlash: true,
            merchant: "Crossword Bookstore",
            title: "Used Fiction Hardcovers BOGO",
            oldPrice: "₹400",
            newPrice: "₹200",
            img: "https://images.unsplash.com/photo-1524578974052-bbaf081917f1?auto=format&fit=crop&q=80&w=400",
            tag: "Bookstore",
            tagIcon: "fa-book",
            timeEnd: "Ends in 5h",
            badge: "Clearance"
        },
        {
            id: 6,
            category: 'service',
            isFlash: false,
            merchant: "TVS Auto Care",
            title: "₹200 Off Two-Wheeler Servicing",
            oldPrice: "₹600",
            newPrice: "₹400",
            img: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=400",
            tag: "Auto",
            tagIcon: "fa-car",
            timeEnd: "Valid this week",
            badge: "Maintenance"
        }
    ];

    const dealsGrid = document.getElementById('deals-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');

    const renderDeals = (filter = 'all') => {
        if (!dealsGrid) return;

        dealsGrid.innerHTML = '';

        const filteredDeals = dummyDeals.filter(deal => {
            if (filter === 'all') return true;
            if (filter === 'flash') return deal.isFlash;
            return deal.category === filter;
        });

        filteredDeals.forEach((deal, index) => {
            const delay = index * 100;
            const flashClass = deal.isFlash ? 'expiring' : '';
            const flashIcon = deal.isFlash ? 'fa-stopwatch text-danger' : 'fa-clock text-warning';

            const card = document.createElement('div');
            card.className = 'deal-card';
            card.innerHTML = `
                <div class="deal-img-container" style="background-image: url('${deal.img}');">
                    <div class="deal-badge">${deal.badge}</div>
                </div>
                <div class="deal-content">
                    <div class="merchant-name"><i class="fa-solid fa-store" style="font-size: 0.75rem;"></i> ${deal.merchant}</div>
                    <h3 class="deal-title">${deal.title}</h3>
                    
                    <div class="deal-meta" style="margin-bottom: 0;">
                        <span class="tag"><i class="fa-solid ${deal.tagIcon}"></i> ${deal.tag}</span>
                        <span class="shelf-life ${flashClass}"><i class="fa-solid ${flashIcon}"></i> ${deal.timeEnd}</span>
                    </div>
                    
                    <div class="deal-price-row">
                        <div class="price-container">
                            <span class="old-price">${deal.oldPrice}</span>
                            <span class="new-price">${deal.newPrice}</span>
                        </div>
                        <button class="btn btn-primary btn-sm">Claim</button>
                    </div>
                </div>
            `;

            dealsGrid.appendChild(card);

            // Re-trigger animation
            setTimeout(() => {
                card.classList.add('show');
            }, delay + 50);
        });
    };

    // Initial Render
    renderDeals();

    // Filter click events
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderDeals(btn.getAttribute('data-filter'));
        });
    });

    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function () {
            this.textContent = 'Loading...';
            setTimeout(() => {
                this.textContent = 'No more deals nearby today!';
                this.disabled = true;
                this.classList.remove('btn-outline');
                this.classList.add('btn-light');
            }, 1000);
        });
    }

    // 5. FAQ Tabs and Accordion
    const faqData = {
        'faq-users': [
            { q: "How do I claim a flash deal?", a: "Simply browse the 'Discover Deals' section on our app or website. When you find a deal you like, click 'Claim Deal' to reveal a unique QR code or barcode. Show this code to the merchant when you arrive." },
            { q: "Are the deals really real-time?", a: "Yes! The 'Shelf-Life' alerts are unique to Neighborhood Pulse. Merchants push a deal live instantly to clear inventory or bring in foot traffic, usually lasting for only 1-4 hours." },
            { q: "Is it free to use?", a: "Absolutely. Neighborhood Pulse is 100% free for community members to browse and claim deals. You only pay for the goods or services at the merchant's location." }
        ],
        'faq-merchants': [
            { q: "How much does it cost to post a deal?", a: "We offer a freemium model. Your first 5 flash deals per month are completely free. Standard subscriptions start at just ₹999/month for unlimited posts." },
            { q: "How quickly does my deal go live?", a: "Instantly. As soon as you hit 'Publish' on your Merchant Dashboard, a push notification is sent to users within a defined radius (e.g., 2 miles) who have opted into your category." },
            { q: "How do I communicate with customers?", a: "You can integrate your WhatsApp Business number directly into your profile. Customers can tap to chat with you for reservations, inventory checks, or custom orders." }
        ]
    };

    const faqTabs = document.querySelectorAll('.faq-tab');
    const faqWrapper = document.getElementById('faq-wrapper');

    const renderFaq = (targetId) => {
        if (!faqWrapper || !faqData[targetId]) return;

        faqWrapper.innerHTML = '';

        faqData[targetId].forEach((item, index) => {
            const faqEl = document.createElement('div');
            faqEl.className = 'faq-item';
            if (index === 0) faqEl.classList.add('active'); // First one open

            faqEl.innerHTML = `
                <button class="faq-question">
                    ${item.q}
                    <i class="fa-solid fa-chevron-down faq-icon"></i>
                </button>
                <div class="faq-answer">
                    <p style="padding-bottom: 1.5rem;">${item.a}</p>
                </div>
            `;

            // Accordion logic
            const questionBtn = faqEl.querySelector('.faq-question');
            questionBtn.addEventListener('click', () => {
                const isActive = faqEl.classList.contains('active');

                // Close all
                document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));

                // Toggle current
                if (!isActive) {
                    faqEl.classList.add('active');
                }
            });

            faqWrapper.appendChild(faqEl);
        });
    };

    // Init FAQ
    renderFaq('faq-users');

    faqTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            faqTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Reset animation
            faqWrapper.classList.remove('reveal-up', 'active');
            void faqWrapper.offsetWidth; // trigger reflow
            faqWrapper.classList.add('reveal-up', 'active');

            renderFaq(tab.getAttribute('data-target'));
        });
    });

    // 6. Scroll Reveal Animations (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Optional: stop observing once revealed
                // observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // 7. Form submission placeholder
    const newsletterForm = document.getElementById('newsletter-form');
    const formFeedback = document.getElementById('form-feedback');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            formFeedback.textContent = "Thanks for subscribing! Check your inbox soon.";
            formFeedback.style.color = "var(--success)";
            formFeedback.style.marginTop = "0.5rem";
            formFeedback.style.fontSize = "0.875rem";
            newsletterForm.reset();
        });
    }

});

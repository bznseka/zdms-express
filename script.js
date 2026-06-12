document.addEventListener('DOMContentLoaded', () => {
    // 1. Navigation Mobile
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Fermer le menu au clic sur un lien
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // 2. Changement de style du header au scroll
    const header = document.getElementById('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Mettre à jour la classe active sur les liens de navigation
        updateActiveNavLink();
    });

    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section, footer');
        let scrollPosition = window.scrollY + 120;

        sections.forEach(section => {
            if (section.id) {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${section.id}`) {
                            link.classList.add('active');
                        }
                    });
                }
            }
        });
    }

    // 3. Système d'Onglets de la WebApp (Calculateur / Suivi)
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Retirer la classe active de tous les boutons et panels
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));
            
            // Activer l'onglet sélectionné
            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });

    // 4. Simulateur de Tarif (Kinshasa)
    const selectDep = document.getElementById('selectDeparture');
    const selectArr = document.getElementById('selectArrival');
    const selectWeight = document.getElementById('selectWeight');
    const selectSpeed = document.getElementById('selectSpeed');
    const priceDisplay = document.getElementById('priceDisplay');
    const timeDisplay = document.getElementById('timeDisplay');
    const btnRequestDelivery = document.getElementById('btnRequestDelivery');

    // Zones géographiques de Kinshasa
    const zones = {
        // Zone 1: Centre / Nord (Proches de la Gombe)
        'gombe': 1, 'lingwala': 1, 'barumbu': 1, 'kinshasa_c': 1, 'kintambo': 1,
        // Zone 2: Ouest / Résidentiel
        'ngaliema': 2, 'bandal': 2,
        // Zone 3: Sud / Est Proche
        'limete': 3, 'lemba': 3, 'kasa_vubu': 3, 'matete': 3,
        // Zone 4: Périphérie / Est Lointain & Mont-Ngafula
        'ndjili': 4, 'masina': 4, 'kimbanseke': 4, 'm_ngafula': 4
    };

    function calculatePrice() {
        if (!selectDep || !selectArr) return;

        const dep = selectDep.value;
        const arr = selectArr.value;
        const weight = selectWeight.value;
        const speed = parseFloat(selectSpeed.value);

        if (!dep || !arr) {
            priceDisplay.textContent = '--';
            timeDisplay.textContent = 'Sélectionnez le départ et la destination';
            return;
        }

        const zoneDep = zones[dep];
        const zoneArr = zones[arr];
        
        // Tarif de base en CDF
        let basePrice = 3000; 
        
        // Distance géographique relative
        const zoneDiff = Math.abs(zoneDep - zoneArr);
        
        if (zoneDiff === 0) {
            basePrice += 1000; // Même zone
        } else if (zoneDiff === 1) {
            basePrice += 2000; // Zones adjacentes
        } else if (zoneDiff === 2) {
            basePrice += 4000; // Zones intermédiaires
        } else {
            basePrice += 6000; // Zones éloignées (ex: Gombe à Ndjili / Kimbanseke)
        }

        // Ajout surcoût selon le poids
        let weightPrice = 0;
        if (weight === 'medium') weightPrice = 1500;
        if (weight === 'heavy') weightPrice = 3500;

        // Calcul final avec facteur vitesse
        let finalPrice = (basePrice + weightPrice) * speed;

        // Arrondi au 500 CDF supérieur ou inférieur
        finalPrice = Math.round(finalPrice / 500) * 500;

        // Temps estimé
        let deliveryTime = "1h30 - 2h30";
        if (speed === 1.5) { // Mode Express
            deliveryTime = zoneDiff <= 1 ? "30 - 45 min" : "45 - 60 min";
        } else { // Mode Standard
            deliveryTime = zoneDiff <= 1 ? "1h - 1h30" : "1h30 - 2h30";
        }

        // Taux de change approximatif de 2800 CDF pour 1 USD
        const priceUSD = (finalPrice / 2800).toFixed(1);

        // Affichage animé du prix
        animateValue(priceDisplay, 0, finalPrice, 400, priceUSD);
        timeDisplay.innerHTML = `<i class="fas fa-clock"></i> Temps estimé : <strong>${deliveryTime}</strong> (Disponible 24h/24)`;
    }

    // Animation de progression numérique
    function animateValue(obj, start, end, duration, usdValue) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const current = Math.floor(progress * (end - start) + start);
            obj.innerHTML = `${current.toLocaleString('fr-FR')} <span>CDF (~${usdValue} $)</span>`;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    if (selectDep && selectArr) {
        [selectDep, selectArr, selectWeight, selectSpeed].forEach(el => {
            el.addEventListener('change', calculatePrice);
        });
    }

    // 5. Simulateur de Suivi de Colis en Temps Réel
    const trackingBtn = document.getElementById('btnTrack');
    const trackingInput = document.getElementById('inputTrack');
    const trackingTimeline = document.getElementById('trackingTimeline');
    const timelineProgress = document.getElementById('timelineProgress');
    const timelineItems = document.querySelectorAll('.timeline-item');

    // Colis simulés préconfigurés
    const mockPackages = {
        'ZDMS-4521': {
            status: 3, // Livré (Étape 4)
            history: [
                { title: 'Colis Reçu (10:15)', desc: 'Colis enregistré au hub principal de Gombe.' },
                { title: 'En Transit (10:45)', desc: 'Le coursier ZDMS a pris en charge le pli.' },
                { title: 'En cours de livraison (11:10)', desc: 'Coursier en cours de trajet dans la commune de Limete.' },
                { title: 'Livré (11:35)', desc: 'Colis remis en main propre contre signature.' }
            ]
        },
        'ZDMS-8890': {
            status: 1, // En transit (Étape 2)
            history: [
                { title: 'Colis Reçu (14:30)', desc: 'Enregistrement effectué au hub de Ngaliema.' },
                { title: 'En Transit (15:05)', desc: 'Colis en route vers la commune de Bandalungwa.' },
                { title: 'En cours de livraison', desc: 'En attente de répartition locale.' },
                { title: 'Livré', desc: 'En attente.' }
            ]
        },
        'ZDMS-KINO': {
            status: 2, // En cours de livraison (Étape 3)
            history: [
                { title: 'Colis Reçu (08:00)', desc: 'Colis reçu au centre de tri central.' },
                { title: 'En Transit (08:30)', desc: 'Transfert effectué vers la commune de Gombe.' },
                { title: 'En cours de livraison (09:15)', desc: 'Coursier en route sur le Boulevard du 30 Juin.' },
                { title: 'Livré', desc: 'En attente de signature du destinataire.' }
            ]
        }
    };

    if (trackingBtn && trackingInput) {
        trackingBtn.addEventListener('click', () => {
            const trackingCode = trackingInput.value.trim().toUpperCase();
            
            if (trackingCode === '') {
                alert('Veuillez entrer un numéro de suivi valide.');
                return;
            }

            // Spinner animation
            trackingBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Recherche...';
            trackingBtn.disabled = true;

            setTimeout(() => {
                trackingBtn.innerHTML = '<i class="fas fa-search"></i> Rechercher';
                trackingBtn.disabled = false;

                const packageData = mockPackages[trackingCode] || {
                    status: 1,
                    history: [
                        { title: 'Colis Reçu (Il y a 1h)', desc: `Colis enregistré sous le code unique ${trackingCode}.` },
                        { title: 'En Transit (Il y a 30m)', desc: 'En cours d\'acheminement par notre service de coursiers.' },
                        { title: 'En cours de livraison', desc: 'Déploiement en cours.' },
                        { title: 'Livré', desc: 'En attente.' }
                    ]
                };

                displayTrackingResult(packageData);
            }, 1000);
        });
    }

    function displayTrackingResult(data) {
        trackingTimeline.classList.add('active');
        
        timelineItems.forEach((item, index) => {
            const stepData = data.history[index];
            const titleEl = item.querySelector('h4');
            const descEl = item.querySelector('p');
            
            if (stepData) {
                titleEl.textContent = stepData.title;
                descEl.textContent = stepData.desc;
            }

            item.classList.remove('completed', 'active');

            if (index < data.status) {
                item.classList.add('completed');
            } else if (index === data.status) {
                item.classList.add('active');
            }
        });

        // Calcul hauteur barre de progression
        setTimeout(() => {
            const totalSteps = timelineItems.length - 1;
            const progressPercent = (data.status / totalSteps) * 100;
            timelineProgress.style.height = `${progressPercent}%`;
        }, 150);
    }

    // 6. Remplir le calculateur par défaut au chargement
    if (selectDep) {
        calculatePrice();
    }

    // 7. Animations au défilement (Observer d'intersection)
    const fadeElements = document.querySelectorAll('.step-card, .pricing-card, .testimonial-card, .webapp-card');
    
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -40px 0px'
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        fadeElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
            observer.observe(el);
        });
    }

    // 8. Gestion de la modale de contact & Devis
    const contactModal = document.getElementById('contactModal');
    const contactNavLink = document.getElementById('contactNavLink');
    const closeContactModal = document.getElementById('closeContactModal');
    const btnDevisList = document.querySelectorAll('.btn-devis');
    const contactForm = document.getElementById('contactForm');
    const contactSuccess = document.getElementById('contactSuccess');
    const btnRequestDeliveryFromCalc = document.getElementById('btnRequestDelivery');

    function openModal() {
        if (contactModal) {
            contactModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal() {
        if (contactModal) {
            contactModal.classList.remove('active');
            document.body.style.overflow = '';
            
            // Réinitialisation après transition de fermeture
            setTimeout(() => {
                if (contactForm && contactSuccess) {
                    contactForm.style.display = 'block';
                    contactSuccess.style.display = 'none';
                    contactForm.reset();
                }
            }, 300);
        }
    }

    if (contactNavLink) {
        contactNavLink.addEventListener('click', (e) => {
            e.preventDefault();
            openModal();
        });
    }

    btnDevisList.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const messageArea = document.getElementById('contactMessage');
            if (messageArea) {
                messageArea.value = "Bonjour, je souhaite obtenir un devis personnalisé pour l'offre 'Utilitaire / Business'. Merci de me recontacter.";
            }
            openModal();
        });
    });

    if (btnRequestDeliveryFromCalc) {
        btnRequestDeliveryFromCalc.addEventListener('click', (e) => {
            e.preventDefault();
            const departure = selectDep.options[selectDep.selectedIndex].text;
            const arrival = selectArr.options[selectArr.selectedIndex].text;
            const speed = selectSpeed.options[selectSpeed.selectedIndex].text;
            const messageArea = document.getElementById('contactMessage');
            if (messageArea) {
                messageArea.value = `Bonjour, je souhaite réserver une livraison Express ZDMS.\n- Départ : ${departure}\n- Destination : ${arrival}\n- Option : ${speed}`;
            }
            openModal();
        });
    }

    if (closeContactModal) {
        closeContactModal.addEventListener('click', closeModal);
    }

    if (contactModal) {
        contactModal.addEventListener('click', (e) => {
            if (e.target === contactModal) {
                closeModal();
            }
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enregistrement...';
            submitBtn.disabled = true;

            setTimeout(() => {
                submitBtn.innerHTML = originalBtnHtml;
                submitBtn.disabled = false;
                
                contactForm.style.display = 'none';
                contactSuccess.style.display = 'block';

                // Fermeture de la modale automatique après 2.5 secondes
                setTimeout(closeModal, 2500);
            }, 1200);
        });
    }
});

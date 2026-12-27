const viewHeight = () => document.querySelector('.focus-pin')?.offsetHeight || window.innerHeight;
    (() => {
      const stage = document.querySelector('.stage');
      const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (stage && !reducedMotion && matchMedia('(pointer: fine)').matches) {
        stage.addEventListener('pointermove', (event) => {
          const box = stage.getBoundingClientRect();
          stage.style.setProperty('--mx', `${event.clientX - box.left}px`);
          stage.style.setProperty('--my', `${event.clientY - box.top}px`);
          stage.classList.add('has-pointer');
        }, { passive: true });
        stage.addEventListener('pointerleave', () => {
          stage.style.setProperty('--mx', '50%');
          stage.style.setProperty('--my', '50%');
          stage.classList.remove('has-pointer');
        }, { passive: true });
      }
      const siteHeader = document.querySelector('.site-header');
      const navToggle = siteHeader?.querySelector('.nav-toggle');
      const siteNav = siteHeader?.querySelector('.site-nav');
      const navLinks = siteNav ? [...siteNav.querySelectorAll('a[href^="#"]')] : [];
      const setMenuOpen = (isOpen) => {
        siteHeader?.classList.toggle('is-open', isOpen);
        navToggle?.setAttribute('aria-expanded', String(isOpen));
        navToggle?.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      };
      navToggle?.addEventListener('click', () => {
        setMenuOpen(navToggle.getAttribute('aria-expanded') !== 'true');
      });
      navLinks.forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
      });
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && siteHeader?.classList.contains('is-open')) {
          setMenuOpen(false);
          navToggle?.focus();
        }
      });
      const mobileNavigation = matchMedia('(max-width: 820px)');
      mobileNavigation.addEventListener?.('change', () => setMenuOpen(false));
      const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
      if ('IntersectionObserver' in window && sections.length) {
        const sectionObserver = new IntersectionObserver((entries) => {
          const visibleSection = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visibleSection) return;
          navLinks.forEach((link) => {
            if (link.hash === `#${visibleSection.target.id}`) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        }, { rootMargin: '-24% 0px -56% 0px', threshold: [0, .2, .5, .8] });
        sections.forEach((section) => sectionObserver.observe(section));
      }
      const contact = document.querySelector('.contact');
      const contactNodes = contact ? [...contact.querySelectorAll('.contact-node[data-character]')] : [];
      const contactPortraits = contact ? [...contact.querySelectorAll('[data-portrait]')] : [];
      if (contact && contactNodes.length && contactPortraits.length) {
        let resetTimer = 0;
        const showPortrait = (key) => {
          contact.classList.toggle('has-hover', Boolean(key));
          contactPortraits.forEach((portrait) => portrait.classList.toggle('is-visible', portrait.dataset.portrait === (key || 'default')));
        };
        const scheduleDefault = () => {
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(() => showPortrait(null), 720);
        };
        contactNodes.forEach((node) => {
          const activate = () => {
            window.clearTimeout(resetTimer);
            showPortrait(node.dataset.character);
          };
          node.addEventListener('pointerenter', activate);
          node.addEventListener('focus', activate);
          node.addEventListener('pointerdown', activate);
          node.addEventListener('pointerleave', () => { if (!node.matches(':focus-visible')) scheduleDefault(); });
          node.addEventListener('blur', () => { if (!node.matches(':hover')) scheduleDefault(); });
        });
        const resumeDialog = contact.querySelector('#resume-viewer');
        contact.querySelector('[data-action="resume"]')?.addEventListener('click', (event) => {
          if (!resumeDialog?.showModal) return;
          event.preventDefault();
          resumeDialog.showModal();
        });
        resumeDialog?.querySelector('[data-close-resume]')?.addEventListener('click', () => resumeDialog.close());
        resumeDialog?.addEventListener('click', (event) => { if (event.target === resumeDialog) resumeDialog.close(); });
      }

      const typeText = (element, interval = 9, onComplete = () => {}, addAccessibleCopy = true) => {
        if (!element) return;
        const fullText = element.textContent;
        const animatedText = document.createElement('span');
        animatedText.className = 'typing-animated';
        animatedText.setAttribute('aria-hidden', 'true');
        while (element.firstChild) animatedText.append(element.firstChild);
        element.replaceChildren(animatedText);
        if (addAccessibleCopy) {
          const accessibleText = document.createElement('span');
          accessibleText.className = 'visually-hidden';
          accessibleText.textContent = fullText;
          element.append(accessibleText);
          element.setAttribute('aria-busy', 'true');
        }
        const walker = document.createTreeWalker(animatedText, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        while (walker.nextNode()) textNodes.push(walker.currentNode);
        const characters = [];
        textNodes.forEach((textNode) => {
          const fragment = document.createDocumentFragment();
          [...textNode.textContent].forEach((character) => {
            const span = document.createElement('span');
            span.className = 'typing-char';
            span.textContent = character;
            characters.push(span);
            fragment.append(span);
          });
          textNode.replaceWith(fragment);
        });
        if (reducedMotion) {
          characters.forEach((character) => character.classList.add('is-typed'));
          element.removeAttribute('aria-busy');
          onComplete();
          return;
        }
        let index = 0;
        const revealNext = () => {
          characters[index++]?.classList.add('is-typed');
          if (index < characters.length) window.setTimeout(revealNext, interval);
          else {
            element.removeAttribute('aria-busy');
            onComplete();
          }
        };
        revealNext();
      };
      const observeOnce = (element, callback) => {
        if (!element) return;
        if (!('IntersectionObserver' in window)) { callback(); return; }
        const observer = new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            callback();
          }
        }, { threshold: .2 });
        observer.observe(element);
      };
      const aboutCopy = document.querySelector('.about-copy');
      observeOnce(aboutCopy, () => typeText(aboutCopy, 8));
      const contactEyebrow = document.querySelector('[data-contact-typing]');
      const contactQuestion = document.querySelector('.contact-question');
      const contactTitle = document.querySelector('.contact-title');
      observeOnce(contact, () => {
        contactTitle?.classList.add('is-popped');
        typeText(contactEyebrow, 26, () => contactQuestion?.classList.add('is-popped'), false);
      });

      const gallery = document.querySelector('.about-focus');
      const viewport = gallery?.querySelector('.topic-viewport');
      const track = viewport?.querySelector('.topic-track');
      const cards = viewport ? [...viewport.querySelectorAll('.topic-card')] : [];
      const focusControls = gallery?.querySelector('.focus-controls');
      const focusCounter = focusControls?.querySelector('.focus-counter');
      const focusButtons = focusControls ? [...focusControls.querySelectorAll('[data-focus-step]')] : [];
      if (gallery && viewport && track && cards.length && focusControls && focusCounter) {
        let activeIndex = 0;
        let frame = 0;
        let animationFrame = 0;
        let travel = 0;
        let displayedOffset = 0;
        let targetOffset = 0;
        let cardStops = [];
        let wheelLocked = false;
        let wheelLockTimer = 0;
        let touchStartY = 0;
        let touchHandled = false;
        const isGalleryPinned = () => {
          const bounds = gallery.getBoundingClientRect();
          return bounds.top <= 1 && bounds.bottom >= window.innerHeight - 1;
        };
        const lockForScrollStep = () => {
          wheelLocked = true;
          window.clearTimeout(wheelLockTimer);
          wheelLockTimer = window.setTimeout(() => {
            wheelLocked = false;
          }, reducedMotion ? 180 : 750);
        };
        const setActiveCard = (index) => {
          activeIndex = Math.max(0, Math.min(cards.length - 1, index));
          cards.forEach((card, cardIndex) => card.classList.toggle('is-active', cardIndex === activeIndex));
          focusCounter.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
          focusCounter.setAttribute('aria-label', `Focus ${activeIndex + 1} of ${cards.length}: ${cards[activeIndex].querySelector('h3')?.textContent.trim() || ''}`);
          focusButtons.forEach((button) => {
            button.disabled = Number(button.dataset.focusStep) < 0
              ? activeIndex === 0
              : activeIndex === cards.length - 1;
          });
        };
        const scrollToCard = (index) => {
          const nextIndex = Math.max(0, Math.min(cards.length - 1, index));
          const range = Math.max(gallery.offsetHeight - viewHeight(), 0);
          const sectionTop = gallery.getBoundingClientRect().top + window.scrollY;
          const progress = cards.length > 1 ? nextIndex / (cards.length - 1) : 0;
          window.scrollTo({
            top: sectionTop + progress * range,
            behavior: reducedMotion ? 'auto' : 'smooth'
          });
          setActiveCard(nextIndex);
        };
        focusButtons.forEach((button) => {
          button.addEventListener('click', () => scrollToCard(activeIndex + Number(button.dataset.focusStep)));
        });
        viewport.addEventListener('keydown', (event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault();
            scrollToCard(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
          }
        });
        const updateGallery = () => {
          const range = Math.max(gallery.offsetHeight - viewHeight(), 1);
          const rect = gallery.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, -rect.top / range));
          const nextIndex = Math.round(progress * (cards.length - 1));
          if (nextIndex !== activeIndex) setActiveCard(nextIndex);
          targetOffset = cardStops[nextIndex] || 0;
          if (reducedMotion) displayedOffset = targetOffset;
          else {
            displayedOffset += (targetOffset - displayedOffset) * .2;
            if (Math.abs(targetOffset - displayedOffset) < .5) displayedOffset = targetOffset;
          }
          track.style.transform = `translate3d(${-displayedOffset}px,0,0)`;
          if (!reducedMotion && displayedOffset !== targetOffset && !animationFrame) {
            animationFrame = requestAnimationFrame(() => {
              animationFrame = 0;
              updateGallery();
            });
          }
        };
        const requestGalleryUpdate = () => {
          if (frame) return;
          frame = requestAnimationFrame(() => {
            frame = 0;
            updateGallery();
          });
        };
        const handleWheel = (event) => {
          if (!event.deltaY || !isGalleryPinned()) return;
          if (wheelLocked) {
            event.preventDefault();
            return;
          }
          const range = Math.max(gallery.offsetHeight - viewHeight(), 1);
          const progress = Math.max(0, Math.min(1, -gallery.getBoundingClientRect().top / range));
          const currentIndex = Math.round(progress * (cards.length - 1));
          const nextIndex = currentIndex + (event.deltaY > 0 ? 1 : -1);
          if (nextIndex < 0 || nextIndex >= cards.length) return;
          event.preventDefault();
          lockForScrollStep();
          scrollToCard(nextIndex);
        };
        gallery.addEventListener('touchstart', (event) => {
          touchStartY = event.touches[0]?.clientY || 0;
          touchHandled = false;
        }, { passive: true });
        gallery.addEventListener('touchmove', (event) => {
          if (!event.touches.length || touchHandled || !isGalleryPinned()) return;
          const deltaY = touchStartY - event.touches[0].clientY;
          if (Math.abs(deltaY) < 24) return;
          if (wheelLocked) {
            event.preventDefault();
            touchHandled = true;
            return;
          }
          const range = Math.max(gallery.offsetHeight - viewHeight(), 1);
          const progress = Math.max(0, Math.min(1, -gallery.getBoundingClientRect().top / range));
          const currentIndex = Math.round(progress * (cards.length - 1));
          const nextIndex = currentIndex + (deltaY > 0 ? 1 : -1);
          if (nextIndex < 0 || nextIndex >= cards.length) return;
          event.preventDefault();
          touchHandled = true;
          lockForScrollStep();
          scrollToCard(nextIndex);
        }, { passive: false });
        const resizeGallery = () => {
          const firstCard = cards[0];
          const sideSpace = Math.max((viewport.clientWidth - firstCard.offsetWidth) / 2, 0);
          track.style.paddingInline = `${sideSpace}px`;
          track.style.transform = 'none';
          travel = Math.max(track.scrollWidth - viewport.clientWidth, 0);
          const trackRect = track.getBoundingClientRect();
          cardStops = cards.map((card) => {
            const rect = card.getBoundingClientRect();
            return Math.max(0, Math.min(travel, rect.left - trackRect.left + rect.width / 2 - viewport.clientWidth / 2));
          });
          viewport.style.overflowX = 'hidden';
          viewport.style.scrollSnapType = 'none';
          gallery.style.height = `calc(max(100svh, 620px) * ${cards.length})`;
          const range = Math.max(gallery.offsetHeight - viewHeight(), 1);
          const progress = Math.max(0, Math.min(1, -gallery.getBoundingClientRect().top / range));
          const index = Math.round(progress * (cards.length - 1));
          setActiveCard(index);
          displayedOffset = cardStops[index] || 0;
          targetOffset = displayedOffset;
          track.style.transform = `translate3d(${-displayedOffset}px,0,0)`;
          updateGallery();
        };
        resizeGallery();
        window.addEventListener('resize', resizeGallery, { passive: true });
        window.addEventListener('scroll', requestGalleryUpdate, { passive: true });
        window.addEventListener('wheel', handleWheel, { passive: false });
      }

      const skills = document.querySelector('.skills');
      const skillGrid = skills?.querySelector('.skills-grid');
      if (skills && skillGrid && matchMedia('(min-width:821px)').matches && (matchMedia('(any-pointer: fine)').matches || matchMedia('(pointer: fine)').matches)) {
        const magnifier = document.createElement('div');
        const lens = document.createElement('div');
        const magnifiedGrid = skillGrid.cloneNode(true);
        const lensRadius = 108;
        const zoom = 1.8;

        magnifier.className = 'skills-magnifier';
        magnifier.setAttribute('aria-hidden', 'true');
        lens.className = 'skills-magnifier-lens';
        magnifiedGrid.classList.add('skills-magnifier-content');
        magnifiedGrid.setAttribute('aria-hidden', 'true');
        magnifiedGrid.setAttribute('inert', '');
        lens.append(magnifiedGrid);
        magnifier.append(lens);
        skills.append(magnifier);

        const moveMagnifier = (event) => {
          if (event.pointerType === 'touch') return;
          const sectionRect = skills.getBoundingClientRect();
          const gridRect = skillGrid.getBoundingClientRect();
          const pointerX = event.clientX - sectionRect.left;
          const pointerY = event.clientY - sectionRect.top;
          const gridX = gridRect.left - sectionRect.left;
          const gridY = gridRect.top - sectionRect.top;
          lens.style.left = `${pointerX - lensRadius}px`;
          lens.style.top = `${pointerY - lensRadius}px`;
          magnifiedGrid.style.width = `${gridRect.width}px`;
          magnifiedGrid.style.transform = `translate(${lensRadius + (gridX - pointerX) * zoom}px,${lensRadius + (gridY - pointerY) * zoom}px) scale(${zoom})`;
        };
        skillGrid.addEventListener('pointerenter', (event) => {
          if (event.pointerType === 'touch') return;
          skills.classList.add('is-magnifying');
          moveMagnifier(event);
        });
        skillGrid.addEventListener('pointermove', moveMagnifier, { passive: true });
        skillGrid.addEventListener('pointerleave', () => skills.classList.remove('is-magnifying'));
      }
    })();


// Cross-fade sections into each other as they scroll past
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const list = [...document.querySelectorAll('main > section:not(.hero)')];
  const ease = (v) => { const t = Math.max(0, Math.min(1, v)); return t * t * (3 - 2 * t); };
  let queued = false;
  const paint = () => {
    queued = false;
    const h = window.innerHeight;
    list.forEach((s) => {
      const r = s.getBoundingClientRect();
      const enter = ease((h - r.top) / (h * 0.5));
      const leave = s.id === 'contact' ? 1 : ease(r.bottom / (h * 0.45));
      s.style.opacity = Math.min(enter, leave).toFixed(3);
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  paint();
})();

// Internship roadmap: draw the road and reveal each stop
(() => {
  const road = document.querySelector('.road');
  if (!road || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { road?.style.setProperty('--fill', 1); return; }
  road.classList.add('armed');
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  road.querySelectorAll('li').forEach((li) => seen.observe(li));
  const draw = () => { const r = road.getBoundingClientRect(); road.style.setProperty('--fill', Math.max(0, Math.min(1, (window.innerHeight * 0.7 - r.top) / r.height)).toFixed(3)); };
  addEventListener('scroll', draw, { passive: true });
  draw();
})();

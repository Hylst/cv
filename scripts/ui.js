/**
 * =============================================================================
 * UI.JS - L'Interface du Heros
 * =============================================================================
 * Module responsable de tout l'affichage dynamique.
 * C'est ici que les donnees deviennent pixels, comme la magie devient realite.
 * Chaque fonction est un enchantement qui transforme le DOM.
 * 
 * Auteur: Geoffroy Streit (barde du code qui chante les exploits en HTML)
 * =============================================================================
 */

import { processText, activateRetroMode } from './utils.js';

// Stockage local des projets pour les modales - evite de polluer window
let projectsData = [];

/**
 * =============================================================================
 * SECTION COMPETENCES - L'Arbre de Talents
 * =============================================================================
 */

/**
 * renderSkills - Materialisation de l'Arbre de Competences
 * 
 * Comme dans tout bon RPG, on affiche les skills du personnage.
 * Chaque categorie est une branche, chaque competence une feuille.
 * 
 * @param {Array} skills - Le bestiaire des competences
 */
/**
 * renderSkillItems - La liste de tags d'une (sous-)section de competences
 *
 * Commune aux categories avec sous-sections (ex: "Front-End", "Back-End")
 * et aux categories simples - seul le conteneur autour differe.
 */
function renderSkillItems(items) {
    return `
        <div class="skill-items-list">
            ${items.map(item => `
                <div class="skill-item">
                    <span class="skill-tag status-${item.status}">
                        ${item.name}
                    </span>
                    ${item.desc ? `<p class="skill-desc">${item.desc}</p>` : ''}
                </div>
            `).join('')}
        </div>
    `;
}

export function renderSkills(skills) {
    const container = document.getElementById('skills-list');
    if (!container) return; // Pas de container, pas de quete

    // La legende, indispensable comme un tuto dans un jeu From Software.
    // Deux axes independants cohabitent et il faut le dire, sinon le visiteur
    // voit des liseres de couleur sans cle de lecture : les asterisques disent
    // la PROFONDEUR de la connaissance, le lisere dit ou j'en suis (acquis ou
    // en cours). On peut tres bien avoir acquis des notions.
    const legendHtml = `
        <div class="skills-legend">
            <span class="legend-item"><em>* Bases</em></span>
            <span class="legend-item"><em>** Notions</em></span>
            <span class="legend-item legend-swatch status-acquired">Acquis</span>
            <span class="legend-item legend-swatch status-learning">En cours d'apprentissage</span>
        </div>
    `;

    // On genere le HTML pour chaque categorie - template literals FTW
    const skillsHtml = skills.map(category => {
        // Structure avec sous-sections (comme les specs dans WoW) ou simple
        // (comme une liste d'inventaire) : seul le regroupement change.
        const content = category.sections
            ? category.sections.map(section => `
                <div class="skill-section">
                    <h4 class="skill-section-title">${section.title}</h4>
                    ${renderSkillItems(section.items)}
                </div>
            `).join('')
            : renderSkillItems(category.items);

        // Chaque categorie est pliable comme un parchemin antique
        return `
        <details class="skill-category">
            <summary><h3><i class="icon-${category.icon}"></i> ${category.category}</h3></summary>
            <div class="skill-content">
                ${content}
            </div>
        </details>
        `;
    }).join('');

    container.innerHTML = legendHtml + '<div class="skills-grid">' + skillsHtml + '</div>';

    // On anime les nouveaux elements - spell de revelation
    observeElements(container.querySelectorAll('.skill-category'));
}

/**
 * =============================================================================
 * SECTION PROJETS - Portail, plateformes et applications
 * =============================================================================
 */

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function renderAppCard(app) {
    const image = escapeHtml(app.image || '');
    const title = escapeHtml(app.title || '');
    const description = escapeHtml(app.description || '');
    const url = escapeHtml(app.url || '#');
    const status = app.status
        ? `<span class="app-status">${escapeHtml(app.status)}</span>`
        : '';

    return `
        <a class="app-card" href="${url}" target="_blank" rel="noopener noreferrer"
           aria-label="${title} : ouvrir l'application (nouvelle fenêtre)">
            <div class="app-image">
                <img src="${image}" alt="" width="800" height="400" loading="lazy" decoding="async">
            </div>
            <div class="app-body">
                <div class="app-header">
                    <h4 class="app-title">${title}</h4>
                    ${status}
                </div>
                <p class="app-desc">${description}</p>
                <span class="app-link">Ouvrir l'application <span aria-hidden="true">↗</span></span>
            </div>
        </a>
    `;
}

function renderPlatformAccordion(platform) {
    const count = platform.apps.length;
    const label = count > 1 ? 'applications' : 'application';
    const status = platform.status
        ? `<span class="platform-status">${escapeHtml(platform.status)}</span>`
        : '';

    return `
        <details class="platform-accordion reveal">
            <summary>
                <img class="platform-thumb" src="${escapeHtml(platform.image)}" alt="" width="112" height="59" loading="lazy" decoding="async">
                <h3 class="platform-title">${escapeHtml(platform.name)} <span class="platform-domain">${escapeHtml(platform.domain)}</span></h3>
                <span class="platform-kicker">${escapeHtml(platform.kicker)}</span>
                <span class="platform-meta">
                    ${status}
                    <span class="platform-count">${count} ${label}</span>
                </span>
            </summary>
            <div class="platform-body">
                <p class="platform-desc">${processText(escapeHtml(platform.description))}</p>
                <div class="apps-grid">
                    ${platform.apps.map(renderAppCard).join('')}
                </div>
            </div>
        </details>
    `;
}

function renderOtherPlatformCard(platform) {
    const title = escapeHtml(platform.name || '');
    const description = escapeHtml(platform.description || '');
    const url = escapeHtml(platform.url || '#');
    const image = escapeHtml(platform.image || '');
    const label = platform.label
        ? `<span class="app-status app-status-info">${escapeHtml(platform.label)}</span>`
        : '';

    return `
        <a class="app-card other-platform-card" href="${url}" target="_blank" rel="noopener noreferrer"
           aria-label="${title} : ouvrir le site (nouvelle fenêtre)">
            <div class="app-image">
                <img src="${image}" alt="" width="800" height="400" loading="lazy" decoding="async">
            </div>
            <div class="app-body">
                <div class="app-header">
                    <h4 class="app-title">${title}</h4>
                    ${label}
                </div>
                <p class="app-desc">${description}</p>
                <span class="app-link">Découvrir <span class="app-domain-inline">${escapeHtml(platform.domain || '')}</span> <span aria-hidden="true">↗</span></span>
            </div>
        </a>
    `;
}

function renderLegacyProjectCard(project) {
    const title = escapeHtml(project.title || '');
    return `
        <article class="project-card" data-id="${escapeHtml(project.id)}" role="button" tabindex="0"
                 aria-label="${title} - ouvrir le détail">
            <div class="project-image">
                <img src="${escapeHtml(project.image)}" alt="" loading="lazy" decoding="async" width="800" height="400">
            </div>
            <div class="project-content">
                <h3 class="project-title">${title}</h3>
                <p class="project-desc">${processText(project.description)}</p>
                <div class="project-tags">
                    ${project.tech.map(t => `<span class="project-tag">${escapeHtml(t)}</span>`).join('')}
                </div>
            </div>
        </article>
    `;
}

/**
 * renderProjects - Projets en cours : portail, plateformes et applications
 *
 * Affiche le portail hylst.fr en tête, puis une accordéon par plateforme
 * (contenu replié par défaut, progressif) avec ses applications en cartes.
 * Une section repliable « Autres plateformes » évoque Games, Lab et GS
 * Solutions Numériques, puis « Autres projets » conserve le stage et les
 * projets historiques (ouverts en modale).
 */
export function renderProjects(portal, platforms, otherPlatforms, otherProjects) {
    const container = document.getElementById('projects-list');
    if (!container) return;

    projectsData = otherProjects || [];

    const portalHtml = portal ? `
        <a class="portal-banner reveal" href="${escapeHtml(portal.url)}" target="_blank" rel="noopener noreferrer"
           aria-label="${escapeHtml(portal.name)} : ${escapeHtml(portal.linkLabel)} (nouvelle fenêtre)">
            <span class="portal-banner-label">${escapeHtml(portal.label)}</span>
            <span class="portal-banner-title">${escapeHtml(portal.name)} <span class="portal-banner-domain">${escapeHtml(portal.domain)}</span></span>
            <span class="portal-banner-desc">${escapeHtml(portal.description)}</span>
            <span class="portal-banner-cta">${escapeHtml(portal.linkLabel)} <span aria-hidden="true">↗</span></span>
        </a>
    ` : '';

    const platformsHtml = (platforms || []).map(renderPlatformAccordion).join('');

    const otherPlatformsHtml = (otherPlatforms && otherPlatforms.length) ? `
        <details class="platform-accordion other-platforms-accordion reveal">
            <summary>
                <h3 class="platform-title">Autres plateformes</h3>
                <span class="platform-kicker">Hylst Games, Hylst Lab et GS Solutions Numériques</span>
                <span class="platform-meta">
                    <span class="platform-count">${otherPlatforms.length} plateformes</span>
                </span>
            </summary>
            <div class="platform-body">
                <div class="apps-grid other-platforms-grid">
                    ${otherPlatforms.map(renderOtherPlatformCard).join('')}
                </div>
            </div>
        </details>
    ` : '';

    const otherProjectsHtml = (otherProjects && otherProjects.length) ? `
        <details class="platform-accordion other-projects-accordion reveal">
            <summary>
                <h3 class="platform-title">Autres projets</h3>
                <span class="platform-kicker">Stage, projets historiques et archives</span>
                <span class="platform-meta">
                    <span class="platform-count">${otherProjects.length} projets</span>
                </span>
            </summary>
            <div class="platform-body">
                <div class="projects-grid">
                    ${otherProjects.map(renderLegacyProjectCard).join('')}
                </div>
            </div>
        </details>
    ` : '';

    container.innerHTML = `
        <div class="projects-root">
            ${portalHtml}
            <div class="platforms-list">
                ${platformsHtml}
                ${otherPlatformsHtml}
                ${otherProjectsHtml}
            </div>
        </div>
    `;

    // Les cartes « Autres projets » ouvrent la modale existante, au clic et au clavier.
    container.querySelectorAll('.project-card').forEach(card => {
        const open = () => openModal(card.dataset.id);
        card.addEventListener('click', open);
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
                e.preventDefault();
                open();
            }
        });
    });

    observeElements(container.querySelectorAll('.portal-banner, .platform-accordion'));
}

/**
 * =============================================================================
 * SECTION DOCUMENTS - La Bibliotheque des Parchemins
 * =============================================================================
 */

/**
 * renderDocLink - Le lien (ou les deux liens) d'un document
 *
 * Un document a 4 combinaisons possibles link/file (lien externe seul, PDF
 * seul, les deux, ou ni l'un ni l'autre - juste un nom affiche). Isole ici
 * pour ne plus dupliquer cette logique entre le rendu categorise et le plat.
 *
 * @param {Object} item - { name, link?, file? }
 * @param {string} basePath - Le chemin de base pour les PDFs
 */
function renderDocLink(item, basePath) {
    // RGAA 7.3.4 : on previent les lecteurs d'ecran (et les puristes du clavier)
    // quand un lien ouvre une nouvelle fenetre ou telecharge un fichier.
    const newWindow = '<span class="visually-hidden"> (nouvelle fenêtre)</span>';
    if (item.link && item.file) {
        return `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="doc-link"><i class="fas fa-external-link-alt"></i> ${item.name}${newWindow}</a><a href="${basePath}${item.file}" target="_blank" rel="noopener noreferrer" class="doc-link-icon" title="Télécharger PDF"><i class="fas fa-file-pdf"></i><span class="visually-hidden"> (PDF, nouvelle fenêtre)</span></a>`;
    }
    if (item.link) {
        return `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="doc-link"><i class="fas fa-external-link-alt"></i> ${item.name}${newWindow}</a>`;
    }
    if (item.file) {
        return `<a href="${basePath}${item.file}" target="_blank" rel="noopener noreferrer" class="doc-link"><i class="fas fa-file-pdf"></i> ${item.name}<span class="visually-hidden"> (PDF)</span></a>`;
    }
    return `<span class="doc-link">${item.name}</span>`;
}

/**
 * renderDocList - La liste <ul> de documents, commune aux deux formats
 */
function renderDocList(items, basePath) {
    return `
        <ul class="doc-list">
            ${items.map(item => `
                <li>
                    <div class="doc-links">${renderDocLink(item, basePath)}</div>
                </li>
            `).join('')}
        </ul>
    `;
}

/**
 * renderDocuments - Affichage des Certifications et Diplomes
 *
 * Les preuves ecrites de nos accomplissements.
 * Comme les medailles d'un veteran ou les badges Steam.
 *
 * @param {Array} data - Les donnees des documents
 * @param {string} containerId - L'ID du conteneur cible
 * @param {string} basePath - Le chemin de base pour les PDFs
 */
export function renderDocuments(data, containerId, basePath) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Detection du format: categorise (avec sous-sections) ou plat
    const isCategorized = data.length > 0 && data[0].category;

    container.innerHTML = isCategorized
        // Format categorise - comme les chapitres d'un livre
        ? data.map(cat => `
            <details class="collapsible-card">
                <summary><h3>${cat.category}</h3></summary>
                <div class="collapsible-content">${renderDocList(cat.items, basePath)}</div>
            </details>
        `).join('')
        // Format plat - une liste simple comme un inventaire
        : `<div class="collapsible-card doc-card-padding">${renderDocList(data, basePath)}</div>`;
}

/**
 * =============================================================================
 * SECTION TIMELINE - Le Parchemin du Temps
 * =============================================================================
 */

/**
 * setupTimelineView - Configuration de la Vue Chronologique
 * 
 * Permet de basculer entre vue chronologique et categorisee.
 * Comme choisir entre une ligne du temps et des onglets de classe.
 */
export function setupTimelineView(timelineData) {
    const btnChrono = document.getElementById('view-chronological');
    const btnCat = document.getElementById('view-categorical');

    if (!btnChrono || !btnCat) return;

    // Bouton vue chronologique - le temps lineaire, version Interstellar
    btnChrono.addEventListener('click', () => {
        btnChrono.classList.add('active');
        btnCat.classList.remove('active');
        // aria-pressed : la classe .active ne parle qu'aux yeux, un lecteur
        // d'ecran a aussi le droit de savoir quel bouton est enfonce
        btnChrono.setAttribute('aria-pressed', 'true');
        btnCat.setAttribute('aria-pressed', 'false');
        renderTimeline(timelineData, 'chronological');
    });

    // Bouton vue categorisee - trier par type, version Pokedex
    btnCat.addEventListener('click', () => {
        btnCat.classList.add('active');
        btnChrono.classList.remove('active');
        btnCat.setAttribute('aria-pressed', 'true');
        btnChrono.setAttribute('aria-pressed', 'false');
        renderTimeline(timelineData, 'categorical');
    });

    // Rendu initial en mode chronologique
    renderTimeline(timelineData, 'chronological');
}

/**
 * renderTimeline - Le Tisseur de Chroniques
 * 
 * Affiche les evenements de la timeline dans le mode choisi.
 */
function renderTimeline(timeline, mode = 'chronological') {
    const container = document.getElementById('timeline-list');
    if (!container) return;

    // Template pour chaque evenement - comme une entree de journal de quete
    const renderCard = (item) => `
        <details class="timeline-card">
            <summary>
                <div class="timeline-header">
                    <span class="timeline-year">${item.year}</span>
                    <div class="timeline-title-group">
                        ${item.logo ? `<img src="${item.logo}" alt="Logo" class="timeline-logo" onerror="this.style.display='none'">` : ''}
                        <h3 class="timeline-title-text">${item.title}</h3>
                    </div>
                </div>
            </summary>
            <div class="timeline-content">
                ${processText(item.description)}
                ${item.url ? `<div class="timeline-footer"><a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">En savoir plus<span class="visually-hidden"> (nouvelle fenêtre)</span></a></div>` : ''}
            </div>
        </details>
    `;

    if (mode === 'categorical') {
        // Mode categorise - on separe formations et experiences
        const education = timeline.filter(item => item.type === 'education');
        const experience = timeline.filter(item => item.type === 'experience');

        container.innerHTML = `
            <div class="timeline-category-section">
                <h3 class="category-title">Formations</h3>
                ${education.map(renderCard).join('')}
            </div>
            <div class="timeline-category-section">
                <h3 class="category-title">Expériences Professionnelles</h3>
                ${experience.map(renderCard).join('')}
            </div>
        `;
    } else {
        // Mode chronologique - le temps s'ecoule comme la riviere de Heraclite
        container.innerHTML = timeline.map(renderCard).join('');
    }

    // Animation des cartes
    observeElements(container.querySelectorAll('.timeline-card'));
}

/**
 * =============================================================================
 * GESTION DES THEMES - Le Changeur de Dimension
 * =============================================================================
 */

/**
 * setupThemeToggle - Configuration du Basculeur de Theme
 * 
 * Permet de passer du mode clair au mode sombre.
 * Comme passer du Monde Normal au Monde Inverse (Stranger Things vibes).
 */
export function setupThemeToggle() {
    const btn = document.getElementById('theme-btn');
    if (!btn) return;

    /**
     * applyTheme - Applique un theme et synchronise l'etat accessible du bouton.
     * Le bouton est un interrupteur : aria-pressed dit s'il est enclenche,
     * aria-label dit ce que fera le prochain clic. Sans ca, un lecteur d'ecran
     * annonce une lune ou un soleil, ce qui ne veut rien dire.
     */
    const applyTheme = (theme) => {
        const isDark = theme === 'dark';
        document.documentElement.setAttribute('data-theme', theme);
        btn.textContent = isDark ? '☀️' : '🌙';
        btn.setAttribute('aria-pressed', String(isDark));
        btn.setAttribute('aria-label', isDark ? 'Activer le mode clair' : 'Activer le mode sombre');
    };

    // Choix initial : la preference enregistree l'emporte, sinon on suit le
    // reglage du systeme d'exploitation (et non un mode sombre impose).
    const stored = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(stored || (prefersDark ? 'dark' : 'light'));

    // On branche l'evenement click
    btn.addEventListener('click', () => {
        const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        announce(newTheme === 'dark' ? 'Mode sombre activé.' : 'Mode clair activé.');
    });

    // Si l'utilisateur n'a jamais choisi, on suit les changements systeme a la volee
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) applyTheme(e.matches ? 'dark' : 'light');
    });
}

/**
 * announce - Le Heraut Discret
 *
 * Envoie un message dans la zone aria-live pour les lecteurs d'ecran.
 * Utile quand une action change l'etat de la page sans deplacer le focus.
 *
 * @param {string} message - Ce qu'il faut annoncer
 */
export function announce(message) {
    const region = document.getElementById('live-region');
    if (!region) return;
    region.textContent = '';
    // Un reflow force la re-annonce meme si le texte est identique
    void region.offsetWidth;
    region.textContent = message;
}

/**
 * =============================================================================
 * GESTION DES MODALES - Les Fenetres Magiques
 * =============================================================================
 */

/**
 * setupModalListeners - Configuration des Ecouteurs de Modales
 * 
 * Les modales sont comme des inventaires popup dans les jeux.
 * On peut les fermer avec le bouton X ou la touche Echap (comme tout bon menu).
 */
// Element qui avait le focus avant l'ouverture : on doit le lui rendre a la
// fermeture, sinon l'utilisateur au clavier est renvoye en haut de la page.
let lastFocusedElement = null;

/**
 * closeModal - Le Sort de Renvoi
 * Ferme la modale et restitue le focus a son point de depart.
 */
export function closeModal() {
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer || !modalContainer.classList.contains('active')) return;

    modalContainer.classList.remove('active');
    modalContainer.setAttribute('aria-hidden', 'true');

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
    }
    lastFocusedElement = null;
}

export function setupModalListeners() {
    const modalContainer = document.getElementById('modal-container');
    if (!modalContainer) return;

    // Boutons de fermeture - le X classique et le clic sur le fond
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (e) => {
        if (!modalContainer.classList.contains('active')) return;

        // Touche Echap - la touche universelle de "laisse-moi tranquille"
        if (e.key === 'Escape') {
            closeModal();
            return;
        }

        // Piege a focus : tant que la modale est ouverte, Tab tourne en boucle
        // a l'interieur. Sans ca, on tabule derriere la modale sans le voir.
        if (e.key !== 'Tab') return;

        const focusables = modalContainer.querySelectorAll(
            'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    });
}

/**
 * openModal - Ouverture de la Modale Projet
 * 
 * Ouvre une modale avec les details d'un projet.
 * C'est comme consulter la page wiki d'un boss avant de l'affronter.
 */
export function openModal(projectId) {
    const project = projectsData.find(p => p.id === projectId);
    if (!project) return; // Projet introuvable, 404 heroique

    const modalBody = document.getElementById('modal-body');
    const modalContainer = document.getElementById('modal-container');

    // Un lien reel ou rien : un bouton "Voir le projet" qui pointe vers "#"
    // fait plus de degats que pas de bouton du tout.
    const hasLink = project.link && project.link !== '#';

    // On remplit la modale avec les infos du projet
    modalBody.innerHTML = `
        <h2 id="modal-title">${project.title}</h2>
        <img src="${project.image}" alt="" loading="lazy" class="modal-image">
        <p><strong>Statut :</strong> ${project.status}</p>
        <p>${processText(project.description)}</p>
        <div class="modal-tech-margin">
            <strong>Technologies :</strong>
            <div class="skill-tags modal-tech-tags">
                ${project.tech.map(t => `<span class="skill-tag">${t}</span>`).join('')}
            </div>
        </div>
        ${hasLink
            ? `<a href="${project.link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">Voir le projet <i class="fas fa-external-link-alt"></i><span class="visually-hidden"> (nouvelle fenêtre)</span></a>`
            : `<p class="modal-no-link"><i class="fas fa-lock"></i> Pas de lien public pour ce projet.</p>`}
    `;

    // On memorise d'ou l'on vient pour y revenir a la fermeture
    lastFocusedElement = document.activeElement;

    // On affiche la modale
    modalContainer.classList.add('active');
    modalContainer.setAttribute('aria-hidden', 'false');
    modalContainer.querySelector('.modal-content').focus();
};

/**
 * =============================================================================
 * ANIMATIONS - La Magie du Scroll
 * =============================================================================
 */

// Configuration de l'observateur - les yeux invisibles qui surveillent le scroll
const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1 // 10% visible = on declenche l'animation
};

// L'Observateur - comme le Eye of Sauron mais bienveillant
const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // On pourrait unobserve ici, mais on garde la possibilite de re-trigger
        }
    });
}, observerOptions);

/**
 * observeElements - Observateur d'elements
 * Ajoute la classe 'reveal' et commence a surveiller
 */
export function observeElements(elements) {
    elements.forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });
}

/**
 * setupScrollReveal - Initialisation des Animations au Scroll
 * 
 * Configure les elements statiques pour qu'ils apparaissent progressivement.
 * Comme les objets qui se materialisent quand on s'approche dans un jeu.
 */
export function setupScrollReveal() {
    // On observe les elements statiques qui existent deja dans le HTML
    const staticElements = document.querySelectorAll('.section, .timeline-item, .interest-card');
    observeElements(staticElements);
}

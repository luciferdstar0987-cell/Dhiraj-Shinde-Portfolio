(function () {
  "use strict";

  const projectsPanels = document.getElementById("projects-panels");
  const filterBar = document.getElementById("work-filters");
  const modal = document.getElementById("video-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalMeta = document.getElementById("modal-meta");
  const modalGoal = document.getElementById("modal-goal");
  const modalPlayerWrap = document.getElementById("modal-player-wrap");
  const modalCloseBtn = document.getElementById("modal-close");
  const yearEl = document.getElementById("year");

  const STORAGE_KEY = "portfolio-custom-projects";
  let activeFilter = "All";
  let lastFocusedEl = null;
  const isHost = detectHostMode();
  let customProjects = isHost ? loadCustomProjects() : [];
  let sessionObjectUrls = [];

  function detectHostMode() {
    const host = window.location.hostname;
    return (
      window.location.protocol === "file:" ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "[::1]"
    );
  }

  function loadCustomProjects() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCustomProjects() {
    try {
      // Persist link-based custom projects (blob: URLs expire on reload)
      const persistable = customProjects.filter(
        (p) => !String(p.videoUrl || "").startsWith("blob:")
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
    } catch {
      // Ignore storage errors
    }
  }

  function getAllProjects() {
    return [...customProjects, ...PROJECTS].filter(
      (p) => p && typeof p.videoUrl === "string" && p.videoUrl.trim() !== ""
    );
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Dark / Light theme toggle
  const themeToggle = document.getElementById("theme-toggle");
  function syncThemeUI(theme) {
    if (!themeToggle) return;
    const isLight = theme === "light";
    const icon = themeToggle.querySelector(".theme-icon");
    const label = themeToggle.querySelector(".theme-label");
    if (icon) icon.textContent = isLight ? "🌙" : "☀️";
    if (label) label.textContent = isLight ? "Dark" : "Light";
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Switch to dark mode" : "Switch to light mode"
    );
    themeToggle.setAttribute("aria-pressed", String(isLight));
  }

  function initTheme() {
    const current =
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    syncThemeUI(current);
    if (!themeToggle) return;
    themeToggle.addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("portfolio-theme", next);
      } catch {
        // Ignore storage errors in restricted environments
      }
      syncThemeUI(next);
    });
  }

  // Mobile navigation toggle
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      primaryNav.classList.toggle("is-open", !expanded);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
      });
    });

    // Smooth active-tab indicator based on visible section
    const navLinks = Array.from(primaryNav.querySelectorAll('a[href^="#"]'));
    const sections = navLinks
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const href = link.getAttribute("href");
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === href));
      });
    });

    if ("IntersectionObserver" in window && sections.length > 0) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              navLinks.forEach((a) => {
                a.classList.toggle("is-active", a.getAttribute("href") === id);
              });
            }
          });
        },
        { rootMargin: "-80px 0px -65% 0px", threshold: 0 }
      );
      sections.forEach((sec) => navObserver.observe(sec));
    }
  }

  // Parse YouTube ID from watch, youtu.be, or shorts URLs
  function extractYouTubeId(url) {
    if (!url) return null;
    try {
      const parsed = new URL(url, window.location.href);
      const host = parsed.hostname.replace(/^www\./, "");
      if (host === "youtu.be") {
        return parsed.pathname.slice(1).split("/")[0] || null;
      }
      if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
        if (parsed.pathname.startsWith("/shorts/")) {
          return parsed.pathname.split("/")[2] || null;
        }
        if (parsed.pathname.startsWith("/embed/")) {
          return parsed.pathname.split("/")[2] || null;
        }
        return parsed.searchParams.get("v");
      }
    } catch {
      return null;
    }
    return null;
  }

  // Initialize hero showreel (muted, looping, autoplay, playsinline)
  function initShowreel() {
    const embedContainer = document.getElementById("showreel-embed");
    if (!embedContainer || !SITE_CONFIG.showreelUrl) return;

    const ytId = extractYouTubeId(SITE_CONFIG.showreelUrl);
    if (ytId) {
      const iframe = document.createElement("iframe");
      iframe.src =
        `https://www.youtube.com/embed/${ytId}` +
        `?autoplay=1&mute=1&loop=1&playlist=${ytId}&playsinline=1&start=1&rel=0&modestbranding=1`;
      iframe.title = `${SITE_CONFIG.name} Showreel`;
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.allowFullscreen = true;
      embedContainer.appendChild(iframe);
    } else {
      const video = document.createElement("video");
      video.src = SITE_CONFIG.showreelUrl;
      video.poster = SITE_CONFIG.showreelPoster || "";
      video.muted = true;
      video.loop = true;
      video.autoplay = true;
      video.playsInline = true;
      embedContainer.appendChild(video);
    }
  }

  // Configure contact links & hide blank optional buttons
  function initContact() {
    const linkedinBtn = document.getElementById("contact-linkedin");
    if (linkedinBtn) {
      if (SITE_CONFIG.linkedinUrl && SITE_CONFIG.linkedinUrl.trim() !== "") {
        linkedinBtn.href = SITE_CONFIG.linkedinUrl.trim();
        linkedinBtn.hidden = false;
      } else {
        linkedinBtn.hidden = true;
      }
    }
  }

  // Render filter buttons (hide filters that have 0 matching projects)
  function renderFilters() {
    filterBar.innerHTML = "";
    const allProjects = getAllProjects();
    const availableFilters = FILTER_CATEGORIES.filter((category) => {
      if (category === "All") return allProjects.length > 0;
      return allProjects.some((project) => project.tags.includes(category));
    });

    if (!availableFilters.includes(activeFilter)) {
      activeFilter = "All";
    }

    availableFilters.forEach((category) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (category === activeFilter ? " is-active" : "");
      btn.textContent = category;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(category === activeFilter));
      btn.addEventListener("click", () => {
        activeFilter = category;
        renderFilters();
        renderProjects();
      });
      filterBar.appendChild(btn);
    });
  }

  function createProjectCard(project) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "project-card";
    card.setAttribute("aria-label", `Play ${project.title}`);

    const ratioClass = project.orientation === "16:9" ? "ratio-16-9" : "ratio-9-16";
    const hasThumb = project.thumbnail && project.thumbnail.trim() !== "";
    const ytId = extractYouTubeId(project.videoUrl);
    const resolvedThumb = hasThumb
      ? project.thumbnail.trim()
      : ytId
      ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
      : "";

    const thumbWrap = document.createElement("div");
    thumbWrap.className = `project-thumb-wrap ${ratioClass}`;

    if (project.isCustom && isHost) {
      const removeBtn = document.createElement("span");
      removeBtn.className = "card-remove-btn";
      removeBtn.role = "button";
      removeBtn.tabIndex = 0;
      removeBtn.textContent = "Remove";
      removeBtn.setAttribute("aria-label", `Remove ${project.title}`);
      const doRemove = (e) => {
        e.stopPropagation();
        customProjects = customProjects.filter((p) => p.id !== project.id);
        saveCustomProjects();
        renderFilters();
        renderProjects();
      };
      removeBtn.addEventListener("click", doRemove);
      removeBtn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          doRemove(e);
        }
      });
      thumbWrap.appendChild(removeBtn);
    }

    if (resolvedThumb) {
      const img = document.createElement("img");
      img.src = resolvedThumb;
      img.alt = `${project.title} thumbnail`;
      img.className = "project-thumb";
      img.loading = "lazy";
      thumbWrap.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "project-thumb-placeholder";
      placeholder.innerHTML =
        `<span class="placeholder-inline">Thumbnail Placeholder (${project.orientation})</span>` +
        `<span>Add thumbnail in <code>projects.js</code></span>`;
      thumbWrap.appendChild(placeholder);
    }

    const playPill = document.createElement("span");
    playPill.className = "play-pill";
    playPill.innerHTML = `<span class="play-pill-icon" aria-hidden="true">▶</span> ${
      project.videoUrl && project.videoUrl.trim() !== "" ? "Watch" : "Details"
    }`;
    thumbWrap.appendChild(playPill);

    const body = document.createElement("div");
    body.className = "project-body";

    const tagsRow = document.createElement("div");
    tagsRow.className = "project-tags";
    project.tags.forEach((tag) => {
      const chip = document.createElement("span");
      chip.className = "tag-chip";
      chip.textContent = tag;
      tagsRow.appendChild(chip);
    });

    const title = document.createElement("h3");
    title.className = "project-title";
    title.textContent = project.title;

    const role = document.createElement("p");
    role.className = "project-role";
    if (project.role && project.role.trim() !== "") {
      role.textContent = `Role: ${project.role.trim()}`;
    } else {
      role.innerHTML = `Role: <span class="placeholder-inline">[Role not added]</span>`;
    }

    const goal = document.createElement("p");
    goal.className = "project-goal";
    goal.textContent = project.goal;

    body.appendChild(tagsRow);
    body.appendChild(title);
    body.appendChild(role);
    body.appendChild(goal);

    card.appendChild(thumbWrap);
    card.appendChild(body);
    card.addEventListener("click", () => openModal(project, card));
    return card;
  }

  // Render work panels directly category-wise
  function renderProjects() {
    projectsPanels.innerHTML = "";
    const allProjects = getAllProjects();
    const categoriesToShow = FILTER_CATEGORIES.filter((cat) => {
      if (cat === "All") return false;
      if (activeFilter !== "All" && cat !== activeFilter) return false;
      return allProjects.some((p) => p.tags.includes(cat));
    });

    categoriesToShow.forEach((category) => {
      const matching = allProjects.filter((p) => p.tags.includes(category));
      if (matching.length === 0) return;

      const panel = document.createElement("section");
      panel.className = "category-panel";
      panel.setAttribute("aria-label", `${category} projects`);

      const head = document.createElement("div");
      head.className = "category-panel-head";

      const heading = document.createElement("h3");
      heading.className = "category-panel-title";
      heading.textContent = category;

      const count = document.createElement("span");
      count.className = "category-count";
      count.textContent = `${matching.length} ${matching.length === 1 ? "Video" : "Videos"}`;

      head.appendChild(heading);
      head.appendChild(count);

      const grid = document.createElement("div");
      grid.className = "projects-grid";
      matching.forEach((project) => {
        grid.appendChild(createProjectCard(project));
      });

      panel.appendChild(head);
      panel.appendChild(grid);
      projectsPanels.appendChild(panel);
    });
  }

  // Generate thumbnail frame from a dropped local video file
  function captureVideoThumbnail(objectUrl) {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.src = objectUrl;
      video.muted = true;
      video.playsInline = true;
      video.currentTime = 0.5;
      const done = (dataUrl) => {
        video.removeAttribute("src");
        resolve(dataUrl);
      };
      video.addEventListener("loadeddata", () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth || 360;
          canvas.height = video.videoHeight || 640;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          done(canvas.toDataURL("image/jpeg", 0.75));
        } catch {
          done("");
        }
      });
      video.addEventListener("error", () => done(""));
    });
  }

  // Upload Panel (Drag & Drop + Link) — visible only on local host
  function initUploadPanel() {
    const toggleBtn = document.getElementById("toggle-upload-btn");
    const closeBtn = document.getElementById("close-upload-btn");
    const panel = document.getElementById("upload-panel");
    const form = document.getElementById("add-video-form");
    const modeBtns = document.querySelectorAll("[data-source-mode]");
    const fileWrap = document.getElementById("source-file-wrap");
    const linkWrap = document.getElementById("source-link-wrap");
    const dropZone = document.getElementById("drop-zone");
    const fileInput = document.getElementById("video-file-input");
    const selectedFileName = document.getElementById("selected-file-name");
    const videoUrlInput = document.getElementById("input-video-url");
    const titleInput = document.getElementById("input-title");
    const roleInput = document.getElementById("input-role");
    const goalInput = document.getElementById("input-goal");
    const orientationInput = document.getElementById("input-orientation");
    const thumbUrlInput = document.getElementById("input-thumb-url");
    const copySnippetBtn = document.getElementById("copy-snippet-btn");
    const feedback = document.getElementById("upload-feedback");

    if (!toggleBtn || !panel || !form) return;

    if (!isHost) {
      toggleBtn.hidden = true;
      panel.hidden = true;
      return;
    }

    toggleBtn.hidden = false;

    let sourceMode = "file";
    let droppedFile = null;

    function setPanelOpen(open) {
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
    }

    toggleBtn.addEventListener("click", () => setPanelOpen(panel.hidden));
    if (closeBtn) closeBtn.addEventListener("click", () => setPanelOpen(false));

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        sourceMode = btn.getAttribute("data-source-mode");
        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        fileWrap.hidden = sourceMode !== "file";
        linkWrap.hidden = sourceMode !== "link";
      });
    });

    function handleSelectedFile(file) {
      if (!file) return;
      droppedFile = file;
      selectedFileName.textContent = `Selected: ${file.name}`;
      selectedFileName.hidden = false;
      if (!titleInput.value.trim()) {
        titleInput.value = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      }
    }

    dropZone.addEventListener("click", () => fileInput.click());
    dropZone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) {
        handleSelectedFile(fileInput.files[0]);
      }
    });

    ["dragenter", "dragover"].forEach((evt) => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZone.classList.remove("is-dragover");
      });
    });
    dropZone.addEventListener("drop", (e) => {
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleSelectedFile(file);
    });

    function getSelectedTags() {
      const checked = Array.from(
        document.querySelectorAll('#input-tags input[type="checkbox"]:checked')
      ).map((cb) => cb.value);
      return checked.length > 0 ? checked : ["Reels"];
    }

    function buildProjectDraft() {
      const title = titleInput.value.trim() || "Untitled Video";
      const tags = getSelectedTags();
      const role = roleInput.value.trim();
      const goal = goalInput.value.trim() || "Showcase video edit";
      const orientation = orientationInput.value || "9:16";
      const thumb = thumbUrlInput.value.trim();
      let videoUrl = "";

      if (sourceMode === "file" && droppedFile) {
        videoUrl = URL.createObjectURL(droppedFile);
        sessionObjectUrls.push(videoUrl);
      } else if (sourceMode === "link") {
        videoUrl = videoUrlInput.value.trim();
      }

      return {
        id: `custom-${Date.now()}`,
        title,
        tags,
        role,
        goal,
        videoUrl,
        thumbnail: thumb,
        orientation,
        isCustom: true
      };
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (sourceMode === "file" && !droppedFile) {
        feedback.textContent = "Please drop or select a video file (or switch to Paste Video Link).";
        return;
      }
      if (sourceMode === "link" && !videoUrlInput.value.trim()) {
        feedback.textContent = "Please paste a YouTube, Shorts, or MP4 link.";
        return;
      }

      const project = buildProjectDraft();
      if (sourceMode === "file" && !project.thumbnail && project.videoUrl) {
        project.thumbnail = await captureVideoThumbnail(project.videoUrl);
      }

      customProjects.unshift(project);
      saveCustomProjects();
      renderFilters();
      renderProjects();

      feedback.textContent = `Added "${project.title}" to ${project.tags.join(", ")}.`;
      form.reset();
      droppedFile = null;
      selectedFileName.hidden = true;
    });

    if (copySnippetBtn) {
      copySnippetBtn.addEventListener("click", async () => {
        const draft = buildProjectDraft();
        const snippet = JSON.stringify(
          {
            id: draft.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "new-video",
            title: draft.title,
            tags: draft.tags,
            role: draft.role,
            goal: draft.goal,
            videoUrl:
              sourceMode === "file" && droppedFile
                ? `videos/${droppedFile.name}`
                : videoUrlInput.value.trim(),
            thumbnail: draft.thumbnail,
            orientation: draft.orientation
          },
          null,
          2
        );
        try {
          await navigator.clipboard.writeText(snippet + ",");
          feedback.textContent = "Copied projects.js block to clipboard!";
        } catch {
          feedback.textContent = "Copy failed — check browser clipboard permission.";
        }
      });
    }
  }

  function openModal(project, triggerEl) {
    lastFocusedEl = triggerEl || document.activeElement;
    modalTitle.textContent = project.title;

    const roleText =
      project.role && project.role.trim() !== "" ? project.role.trim() : "[Role not added]";
    modalMeta.textContent = `${project.tags.join(" • ")} — Role: ${roleText}`;
    modalGoal.textContent = `Goal: ${project.goal}`;

    const ratioClass = project.orientation === "16:9" ? "ratio-16-9" : "ratio-9-16";
    modalPlayerWrap.className = `modal-player-wrap ${ratioClass}`;
    modalPlayerWrap.innerHTML = "";

    const rawUrl = (project.videoUrl || "").trim();
    const ytId = extractYouTubeId(rawUrl);

    if (ytId) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&playsinline=1`;
      iframe.title = project.title;
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.allowFullscreen = true;
      modalPlayerWrap.appendChild(iframe);
    } else if (rawUrl !== "") {
      const video = document.createElement("video");
      video.src = rawUrl;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      modalPlayerWrap.appendChild(video);
    } else {
      const empty = document.createElement("div");
      empty.className = "modal-empty-state";
      empty.innerHTML =
        `<p class="placeholder-inline">Video Link Placeholder</p>` +
        `<p>Paste your YouTube, Shorts, or local MP4 path into <code>videoUrl</code> in <code>projects.js</code> to play this video here.</p>`;
      modalPlayerWrap.appendChild(empty);
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeModal() {
    if (modal.hidden) return;
    // Stop any active playback immediately
    modalPlayerWrap.innerHTML = "";
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  modalCloseBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target && event.target.getAttribute("data-close-modal") === "true") {
      closeModal();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) {
      closeModal();
    }
  });

  // Subtle scroll reveal (respects prefers-reduced-motion)
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => observer.observe(el));
  }

  initTheme();
  initShowreel();
  initContact();
  initUploadPanel();
  renderFilters();
  renderProjects();
  initReveal();
})();

(function () {
  "use strict";

  const config = window.LADAPS_CONTROL_CONFIG || {};
  const state = {
    activeView: "overview",
    records: { messages: [], partnerships: [], registrations: [] },
    activeRecord: null,
    search: "",
    statusFilter: "all",
    loading: false,
    role: null,
    permissions: [],
    currentUser: null,
    analytics: null,
    recovering: false,
    acceptingInvite: new URLSearchParams(window.location.search).get("set-password") === "1"
  };

  const sections = {
    messages: {
      table: "contact_messages",
      title: "Messages",
      description: "Messages et sollicitations reçus via le formulaire de contact.",
      primary: function (r) { return r.full_name || "Contact sans nom"; },
      secondary: function (r) { return r.subject || "—"; },
      statuses: ["new", "read", "in_progress", "closed", "spam"],
      fields: [
        ["Nom", "full_name"], ["Adresse e-mail", "email"], ["Téléphone", "phone"],
        ["Objet", "subject"], ["Message", "message", true], ["Adresse de destination", "destination_email"]
      ]
    },
    partnerships: {
      table: "partnership_requests",
      title: "Partenariats",
      description: "Propositions de collaboration adressées à LADAPS-RDC.",
      primary: function (r) { return r.organization_name || "Organisation"; },
      secondary: function (r) { return r.contact_name || r.email || "—"; },
      statuses: ["new", "read", "in_progress", "closed", "spam"],
      fields: [
        ["Organisation", "organization_name"], ["Personne de contact", "contact_name"],
        ["Adresse e-mail", "email"], ["Téléphone", "phone"], ["Site web", "website"],
        ["Domaine de collaboration", "collaboration_area"], ["Proposition", "proposal", true],
        ["Adresse de destination", "destination_email"]
      ]
    },
    registrations: {
      table: "activity_registrations",
      title: "Inscriptions",
      description: "Inscriptions et manifestations d’intérêt pour les activités.",
      primary: function (r) { return r.full_name || "Participant"; },
      secondary: function (r) { return r.activity_name || "Activité"; },
      statuses: ["new", "read", "in_progress", "confirmed", "cancelled", "spam"],
      fields: [
        ["Activité", "activity_name"], ["Nom complet", "full_name"], ["Adresse e-mail", "email"],
        ["Téléphone", "phone"], ["Organisation", "organization_name"], ["Message", "message", true],
        ["Consentement au contact", "consent_to_contact"], ["Adresse de destination", "destination_email"]
      ]
    }
  };

  const statusNames = {
    new: "Nouveau", read: "Lu", in_progress: "En cours", closed: "Clôturé",
    confirmed: "Confirmé", cancelled: "Annulé", spam: "Indésirable"
  };

  const $ = function (selector, parent) { return (parent || document).querySelector(selector); };
  const $$ = function (selector, parent) { return Array.from((parent || document).querySelectorAll(selector)); };
  const loginScreen = $("#login-screen");
  const appShell = $("#app-shell");
  const bootScreen = $("#boot-screen");
  const loginForm = $("#login-form");
  const loginFeedback = $("#login-feedback");
  const loginSubmit = $("#login-submit");
  const detailPanel = $("#detail-panel");
  const detailBackdrop = $("#detail-backdrop");
  let client = null;
  let toastTimer = null;

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function formatDate(value, withTime) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat("fr-FR", withTime
      ? { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
      : { day: "2-digit", month: "short", year: "numeric" }).format(date);
  }

  function initials(value) {
    return String(value || "L").trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0).toUpperCase();
    }).join("") || "L";
  }

  function statusBadge(status) {
    const klass = {
      new: "badge-new", read: "badge-read", in_progress: "badge-progress",
      closed: "badge-closed", confirmed: "badge-confirmed",
      cancelled: "badge-cancelled", spam: "badge-spam"
    }[status] || "badge-read";
    return '<span class="status-badge ' + klass + '">' + escapeHtml(statusNames[status] || status || "Inconnu") + "</span>";
  }

  function showToast(message, type) {
    const region = $("#toast-region");
    const item = document.createElement("div");
    item.className = "toast " + (type || "");
    item.textContent = message;
    region.appendChild(item);
    window.setTimeout(function () {
      item.style.opacity = "0";
      item.style.transform = "translateY(6px)";
      window.setTimeout(function () { item.remove(); }, 220);
    }, 3600);
  }

  function setLoginFeedback(message, type) {
    loginFeedback.textContent = message || "";
    loginFeedback.className = "feedback" + (type ? " " + type : "");
  }

  function showLogin(message) {
    bootScreen.hidden = true;
    appShell.hidden = true;
    loginScreen.hidden = false;
    if (message) setLoginFeedback(message, "error");
  }

  function showApp(user) {
    bootScreen.hidden = true;
    loginScreen.hidden = true;
    appShell.hidden = false;
    state.currentUser = user;
    $("#profile-email").textContent = user.app_metadata?.full_name || user.email || "Compte autorisé";
    const teamLink = $(".admin-only[data-view=team]");
    if (teamLink) teamLink.hidden = state.role !== "ladaps_admin";
    $("#profile-avatar").textContent = initials(user.email);
    $("#profile-role").textContent = state.role === "ladaps_admin" ? "Administrateur général" : (user.app_metadata?.position || "Responsable de service");
    $("#topbar-date").textContent = new Intl.DateTimeFormat("fr-FR", {
      weekday: "short", day: "2-digit", month: "short", year: "numeric"
    }).format(new Date());
    $("#year").textContent = String(new Date().getFullYear());
    $("#year-list").textContent = String(new Date().getFullYear());
  }

  function accessProfile(user) {
    const metadata = user && user.app_metadata ? user.app_metadata : {};
    const role = metadata.role || "";
    if (role === "ladaps_admin") {
      return { allowed: true, role: role, permissions: Object.keys(sections) };
    }
    if (role === "ladaps_manager" && Array.isArray(metadata.permissions)) {
      const permissions = metadata.permissions.filter(function (permission) {
        return Object.prototype.hasOwnProperty.call(sections, permission);
      });
      return { allowed: permissions.length > 0, role: role, permissions: permissions };
    }
    return { allowed: false, role: role, permissions: [] };
  }

  function hasAccess(sectionKey) {
    return state.role === "ladaps_admin" || state.permissions.includes(sectionKey);
  }

  async function authorizeCurrentSession() {
    const result = await client.auth.getUser();
    if (result.error || !result.data || !result.data.user) {
      await client.auth.signOut();
      showLogin("Votre session a expiré. Connectez-vous à nouveau.");
      return false;
    }
    const access = accessProfile(result.data.user);
    if (!access.allowed) {
      await client.auth.signOut();
      showLogin("Ce compte n’a pas encore reçu d’autorisation pour l’espace de contrôle. Contactez l’administrateur général de LADAPS-RDC.");
      return false;
    }
    state.role = access.role;
    state.permissions = access.permissions;
    showApp(result.data.user);
    await loadAllData();
    return true;
  }

  async function loadTable(sectionKey) {
    const meta = sections[sectionKey];
    const result = await client.from(meta.table).select("*").order("created_at", { ascending: false }).limit(500);
    if (result.error) throw new Error(meta.title + " : " + result.error.message);
    state.records[sectionKey] = result.data || [];
  }


  function renderBreakdown(containerId, rows, labelKey) {
    const container = $("#" + containerId);
    if (!container) return;
    if (!rows || !rows.length) {
      container.innerHTML = '<p class="analytics-empty">Aucune donnée pour le moment.</p>';
      return;
    }
    const max = Math.max.apply(null, rows.map(function (row) { return Number(row.views) || 0; }).concat([1]));
    container.innerHTML = rows.map(function (row) {
      const label = String(row[labelKey] || "Inconnu");
      const value = Number(row.views) || 0;
      const width = Math.max(2, Math.round(value / max * 100));
      return '<div class="analytics-row"><div class="analytics-row-label"><span>' + escapeHtml(label) + '</span><strong>' + value.toLocaleString("fr-FR") + '</strong></div><div class="analytics-track"><i style="width:' + width + '%"></i></div></div>';
    }).join("");
  }

  function renderAnalytics(data) {
    state.analytics = data || null;
    if (!data) return;
    ["total_views", "unique_browsers", "today_views", "week_views", "month_views"].forEach(function (key) {
      const map = { total_views:"analytics-total", unique_browsers:"analytics-unique", today_views:"analytics-today", week_views:"analytics-week", month_views:"analytics-month" };
      const node = $("#" + map[key]);
      if (node) node.textContent = Number(data[key] || 0).toLocaleString("fr-FR");
    });
    const chart = $("#analytics-chart");
    const days = Array.isArray(data.daily) ? data.daily : [];
    if (chart) {
      const max = Math.max.apply(null, days.map(function (item) { return Number(item.views) || 0; }).concat([1]));
      chart.innerHTML = days.map(function (item) {
        const value = Number(item.views) || 0;
        const height = Math.max(3, Math.round(value / max * 100));
        const date = new Date(item.day + "T12:00:00");
        const label = new Intl.DateTimeFormat("fr-FR", { day:"2-digit", month:"short" }).format(date);
        return '<div class="analytics-bar-column" title="' + escapeHtml(label + " : " + value + " visites") + '"><strong>' + value + '</strong><div class="analytics-bar-track"><i style="height:' + height + '%"></i></div><small>' + escapeHtml(label) + '</small></div>';
      }).join("") || '<p class="analytics-empty">Aucune visite enregistrée.</p>';
    }
    renderBreakdown("analytics-pages", data.pages, "page");
    renderBreakdown("analytics-devices", data.devices, "device");
    renderBreakdown("analytics-sources", data.sources, "source");
  }

  async function loadAnalytics() {
    const section = $("#analytics-section");
    if (!section) return;
    section.hidden = state.role !== "ladaps_admin";
    if (state.role !== "ladaps_admin") return;
    const result = await client.rpc("get_ladaps_site_analytics");
    if (result.error) {
      const chart = $("#analytics-chart");
      if (chart) chart.innerHTML = '<p class="analytics-empty">Statistiques temporairement indisponibles.</p>';
      return;
    }
    renderAnalytics(result.data || {});
  }

  async function loadAllData() {
    state.loading = true;
    $("#refresh-button").disabled = true;
    try {
      const allowedSections = Object.keys(sections).filter(hasAccess);
      const deniedSections = Object.keys(sections).filter(function (key) { return !hasAccess(key); });
      deniedSections.forEach(function (key) { state.records[key] = []; });
      await Promise.all(allowedSections.map(loadTable));
      if (state.role === "ladaps_admin") await loadAnalytics();
      updateNavCounts();
      renderOverview();
      if (state.activeView !== "overview") renderRecords();
    } catch (error) {
      showToast(error.message || "Impossible de charger les données.", "error");
    } finally {
      state.loading = false;
      $("#refresh-button").disabled = false;
    }
  }

  function allRecords() {
    return Object.keys(sections).filter(hasAccess).reduce(function (list, key) {
      const meta = sections[key];
      return list.concat(state.records[key].map(function (record) {
        return Object.assign({ __section: key, __title: meta.title }, record);
      }));
    }, []).sort(function (a, b) {
      return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
    });
  }

  function updateNavCounts() {
    ["messages", "partnerships", "registrations"].forEach(function (key) {
      const link = $('.nav-link[data-view="' + key + '"]');
      const count = $("#nav-" + key);
      const allowed = hasAccess(key);
      if (link) link.hidden = !allowed;
      if (count) count.textContent = String(state.records[key].length);
    });
    const messagesShortcut = $('.text-button[data-view="messages"]');
    if (messagesShortcut) messagesShortcut.hidden = !hasAccess("messages");
  }

  function renderOverview() {
    const messages = state.records.messages;
    const partnerships = state.records.partnerships;
    const registrations = state.records.registrations;
    const all = allRecords();
    const newCount = all.filter(function (r) { return r.status === "new"; }).length;
    const progressCount = all.filter(function (r) { return r.status === "in_progress"; }).length;
    const doneCount = all.filter(function (r) { return r.status === "closed" || r.status === "confirmed"; }).length;

    $("#stat-messages").textContent = String(messages.length);
    $("#stat-partnerships").textContent = String(partnerships.length);
    $("#stat-registrations").textContent = String(registrations.length);
    $("#stat-new").textContent = String(newCount);
    $("#summary-new").textContent = String(newCount);
    $("#summary-progress").textContent = String(progressCount);
    $("#summary-done").textContent = String(doneCount);

    const recent = all.slice(0, 6);
    const recentList = $("#recent-list");
    if (!recent.length) {
      recentList.innerHTML = '<div class="empty-state"><div class="empty-symbol">✧</div><strong>Aucune demande pour le moment</strong><p>Les nouvelles demandes apparaîtront ici dès leur réception.</p></div>';
      return;
    }
    recentList.innerHTML = recent.map(function (record) {
      const meta = sections[record.__section];
      const title = meta.primary(record);
      const subtitle = meta.secondary(record);
      return '<div class="recent-item" data-record-id="' + escapeHtml(record.id) + '" data-section="' + record.__section + '">' +
        '<div class="recent-avatar">' + escapeHtml(initials(title)) + '</div>' +
        '<div class="recent-copy"><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(meta.title + " · " + subtitle) + '</small></div>' +
        '<div class="recent-meta"><span class="recent-date">' + escapeHtml(formatDate(record.created_at, false)) + '</span>' + statusBadge(record.status) + '</div>' +
        '</div>';
    }).join("");
  }

  function setActiveView(view) {
    if (view === "team" && state.role !== "ladaps_admin") { showToast("Accès réservé à l’administrateur.", "error"); return; }
    if (view !== "overview" && view !== "team" && !hasAccess(view)) {
      showToast("Vous ne disposez pas de l’autorisation pour cet espace.", "error");
      return;
    }
    state.activeView = view;
    state.search = "";
    state.statusFilter = "all";
    $$(".nav-link").forEach(function (button) {
      button.classList.toggle("active", button.dataset.view === view);
    });
    $("#view-overview").classList.toggle("active", view === "overview");
    $("#view-records").classList.toggle("active", view !== "overview" && view !== "team");
    $("#view-team").classList.toggle("active", view === "team");
    $("#sidebar").classList.remove("open");

    const title = view === "overview" ? "Vue d’ensemble" : view === "team" ? "Équipe et accès" : sections[view].title;
    $("#breadcrumb-current").textContent = title;
    if (view === "team") return;
    if (view !== "overview") {
      const meta = sections[view];
      $("#list-title").textContent = meta.title;
      $("#list-description").textContent = meta.description;
      $("#list-eyebrow").textContent = "GESTION · " + meta.title.toUpperCase();
      $("#search-records").value = "";
      $("#status-filter").value = "all";
      renderRecords();
    } else {
      renderOverview();
    }
  }

  function matchingRecords() {
    const meta = sections[state.activeView];
    if (!meta || !hasAccess(state.activeView)) return [];
    const query = state.search.trim().toLowerCase();
    return state.records[state.activeView].filter(function (record) {
      const matchesStatus = state.statusFilter === "all" || record.status === state.statusFilter;
      const matchesSearch = !query || Object.keys(record).some(function (key) {
        const value = record[key];
        return value != null && String(value).toLowerCase().includes(query);
      });
      return matchesStatus && matchesSearch;
    });
  }

  function renderRecords() {
    const meta = sections[state.activeView];
    if (!meta) return;
    const records = matchingRecords();
    const container = $("#records-table-wrap");
    $("#records-count").textContent = records.length + (records.length > 1 ? " demandes affichées" : " demande affichée");

    if (!records.length) {
      container.innerHTML = '<div class="empty-state"><div class="empty-symbol">⌕</div><strong>Aucun résultat</strong><p>Modifiez les filtres ou attendez une nouvelle demande.</p></div>';
      return;
    }

    const contactValue = function (record) {
      return record.email || "—";
    };
    const tableRows = records.map(function (record) {
      return '<tr data-record-id="' + escapeHtml(record.id) + '">' +
        '<td><span class="record-primary">' + escapeHtml(meta.primary(record)) + '</span><span class="record-secondary">' + escapeHtml(contactValue(record)) + '</span></td>' +
        '<td><span class="record-subject">' + escapeHtml(meta.secondary(record)) + '</span></td>' +
        '<td>' + statusBadge(record.status) + '</td>' +
        '<td>' + escapeHtml(formatDate(record.created_at, true)) + '</td>' +
        '<td><span class="record-primary">Ouvrir&nbsp; ↗</span></td>' +
        '</tr>';
    }).join("");

    container.innerHTML = '<table class="records-table"><thead><tr><th>Contact / Organisation</th><th>Objet / Activité</th><th>Statut</th><th>Reçue le</th><th></th></tr></thead><tbody>' + tableRows + '</tbody></table>';
  }

  function detailValue(record, key) {
    const value = record[key];
    if (key === "consent_to_contact") return value ? "Oui" : "Non";
    return value == null || value === "" ? "Non renseigné" : String(value);
  }

  function openDetail(sectionKey, recordId) {
    const meta = sections[sectionKey];
    const record = state.records[sectionKey].find(function (item) { return item.id === recordId; });
    if (!record || !meta || !hasAccess(sectionKey)) return;
    state.activeRecord = { section: sectionKey, id: recordId };
    const fieldsHtml = meta.fields.map(function (field) {
      const full = Boolean(field[2]);
      const value = detailValue(record, field[1]);
      return '<div class="detail-field' + (full ? ' full' : '') + '"><label>' + escapeHtml(field[0]) + '</label><p' + (full ? ' class="detail-message"' : '') + '>' + escapeHtml(value) + '</p></div>';
    }).join("");
    const statusOptions = meta.statuses.map(function (status) {
      return '<option value="' + status + '"' + (record.status === status ? " selected" : "") + '>' + escapeHtml(statusNames[status]) + '</option>';
    }).join("");
    const note = record.admin_notes || "";
    const primary = meta.primary(record);

    detailPanel.innerHTML =
      '<div class="detail-header"><div><p class="eyebrow">' + escapeHtml(meta.title.toUpperCase()) + '</p><h2>Détail de la demande</h2></div><button class="icon-button" data-close-detail aria-label="Fermer">×</button></div>' +
      '<div class="detail-body">' +
        '<div class="detail-intro"><strong>' + escapeHtml(primary) + '</strong><p>Reçue le ' + escapeHtml(formatDate(record.created_at, true)) + ' · Référence ' + escapeHtml(String(record.id).slice(0, 8).toUpperCase()) + '</p></div>' +
        '<h3 class="detail-section-title">Informations reçues</h3><div class="detail-fields">' + fieldsHtml + '</div>' +
        '<h3 class="detail-section-title">Suivi administratif</h3>' +
        '<form id="detail-form" class="detail-form">' +
          '<div><label for="detail-status">Statut du dossier</label><select id="detail-status" name="status">' + statusOptions + '</select></div>' +
          '<div><label for="detail-notes">Notes internes</label><textarea id="detail-notes" name="admin_notes" maxlength="5000" placeholder="Ajouter une note de suivi réservée à l’équipe…">' + escapeHtml(note) + '</textarea></div>' +
          '<div class="detail-actions"><button class="btn btn-primary" id="save-record" type="submit">Enregistrer les modifications</button></div>' +
        '</form>' +
        '<h3 class="detail-section-title">Informations techniques</h3><div class="detail-fields">' +
          '<div class="detail-field"><label>État de notification</label><p>' + escapeHtml(record.notification_status || "Non renseigné") + '</p></div>' +
          '<div class="detail-field"><label>Dernière mise à jour</label><p>' + escapeHtml(formatDate(record.updated_at, true)) + '</p></div>' +
        '</div>' +
      '</div>';

    detailPanel.classList.add("open");
    detailPanel.setAttribute("aria-hidden", "false");
    detailBackdrop.hidden = false;
    document.body.classList.add("detail-open");
    $("#detail-form").addEventListener("submit", saveRecord);
  }

  function closeDetail() {
    detailPanel.classList.remove("open");
    detailPanel.setAttribute("aria-hidden", "true");
    detailBackdrop.hidden = true;
    document.body.classList.remove("detail-open");
    state.activeRecord = null;
  }

  async function saveRecord(event) {
    event.preventDefault();
    if (!state.activeRecord || !hasAccess(state.activeRecord.section)) return;
    const form = event.currentTarget;
    const submit = $("#save-record", form);
    const sectionKey = state.activeRecord.section;
    const recordId = state.activeRecord.id;
    const meta = sections[sectionKey];
    const status = form.elements.status.value;
    const notes = form.elements.admin_notes.value.trim();

    submit.disabled = true;
    submit.textContent = "Enregistrement…";
    const result = await client.from(meta.table)
      .update({ status: status, admin_notes: notes || null, updated_at: new Date().toISOString() })
      .eq("id", recordId)
      .select("*")
      .single();

    if (result.error) {
      submit.disabled = false;
      submit.textContent = "Enregistrer les modifications";
      showToast("Modification refusée : " + result.error.message, "error");
      return;
    }

    const index = state.records[sectionKey].findIndex(function (item) { return item.id === recordId; });
    if (index >= 0) state.records[sectionKey][index] = result.data;
    closeDetail();
    updateNavCounts();
    renderOverview();
    if (state.activeView !== "overview") renderRecords();
    showToast("Dossier mis à jour.", "success");
  }

  function exportCsv() {
    const meta = sections[state.activeView];
    if (!meta || !hasAccess(state.activeView)) {
      showToast("Vous ne disposez pas de l’autorisation pour exporter cet espace.", "error");
      return;
    }
    const records = matchingRecords();
    if (!meta || !records.length) {
      showToast("Aucune donnée à exporter.", "error");
      return;
    }
    const keys = meta.fields.map(function (field) { return field[1]; }).concat(["status", "admin_notes", "created_at"]);
    const labels = meta.fields.map(function (field) { return field[0]; }).concat(["Statut", "Notes internes", "Date de réception"]);
    const csvCell = function (value) {
      const text = String(value == null ? "" : value).replace(/"/g, '""');
      return '"' + text + '"';
    };
    const lines = [labels.map(csvCell).join(";")];
    records.forEach(function (record) {
      lines.push(keys.map(function (key) {
        return csvCell(key === "created_at" ? formatDate(record[key], true) : key === "status" ? (statusNames[record[key]] || record[key]) : record[key]);
      }).join(";"));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ladaps-" + state.activeView + "-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Export CSV préparé.", "success");
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!client) {
      setLoginFeedback("Le service de connexion n’est pas disponible. Réessayez plus tard.");
      return;
    }
    const email = loginForm.elements.email.value.trim();
    const password = loginForm.elements.password.value;
    loginSubmit.disabled = true;
    loginSubmit.innerHTML = "Vérification…";
    setLoginFeedback("");

    const result = await client.auth.signInWithPassword({ email: email, password: password });
    if (result.error) {
      setLoginFeedback("Connexion impossible. Vérifiez l’adresse e-mail et le mot de passe.");
      loginSubmit.disabled = false;
      loginSubmit.innerHTML = 'Ouvrir ma session <span>↗</span>';
      return;
    }

    const accepted = await authorizeCurrentSession();
    if (!accepted) loginForm.elements.password.value = "";
    loginSubmit.disabled = false;
    loginSubmit.innerHTML = 'Ouvrir ma session <span>↗</span>';
  });


  const inviteForm = $("#invite-form");
  if (inviteForm) inviteForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (state.role !== "ladaps_admin") return;
    const permissions = Array.from(inviteForm.querySelectorAll('input[name="permissions"]:checked')).map(function (input) { return input.value; });
    if (!permissions.length) { $("#invite-feedback").textContent = "Sélectionnez au moins un accès."; return; }
    const submit = $("#invite-submit"); submit.disabled = true; $("#invite-feedback").textContent = "";
    try {
      const payload = { full_name: $("#invite-name").value.trim(), email: $("#invite-email").value.trim(), position: $("#invite-position").value.trim(), permissions: permissions };
      const result = await client.functions.invoke("invite-ladaps-user", { body: payload });
      if (result.error) throw result.error;
      $("#invite-feedback").textContent = "Invitation envoyée.";
      $("#invite-feedback").className = "feedback success";
      inviteForm.reset();
    } catch (error) {
      $("#invite-feedback").textContent = error.message || "Impossible d’envoyer l’invitation.";
    } finally { submit.disabled = false; }
  });

  $("#forgot-password").addEventListener("click", async function () {
    const email = $("#login-email").value.trim();
    if (!email) { setLoginFeedback("Saisissez votre adresse e-mail."); return; }
    const button = $("#forgot-password"); button.disabled = true;
    const result = await client.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + window.location.pathname });
    setLoginFeedback(result.error ? "Impossible d’envoyer le lien. Vérifiez l’adresse puis réessayez." : "Si cette adresse correspond à un compte, un e-mail de réinitialisation sera envoyé.", result.error ? "error" : "success");
    button.disabled = false;
  });

  $("#recovery-form").addEventListener("submit", async function (event) {
    event.preventDefault();
    const password = $("#recovery-password").value, confirm = $("#recovery-confirm").value;
    if (password.length < 10 || password !== confirm) { $("#recovery-feedback").textContent = "Vérifiez les deux mots de passe (10 caractères minimum)."; return; }
    const result = await client.auth.updateUser({ password: password });
    $("#recovery-feedback").textContent = result.error ? "Le mot de passe n’a pas pu être modifié." : "Mot de passe modifié. Vous pouvez vous connecter.";
    if (!result.error) { await client.auth.signOut(); state.recovering = false; state.acceptingInvite = false; history.replaceState({}, "", window.location.pathname); $("#recovery-form").hidden = true; $("#login-form").hidden = false; }
  });

  document.addEventListener("click", function (event) {
    const nav = event.target.closest("[data-view]");
    if (nav) {
      const view = nav.dataset.view;
      if (view === "team" && state.role === "ladaps_admin") setActiveView(view);
      else if (view === "overview" || sections[view]) setActiveView(view);
      return;
    }
    const row = event.target.closest("[data-record-id]");
    if (row) {
      openDetail(row.dataset.section || state.activeView, row.dataset.recordId);
      return;
    }
    if (event.target.closest("[data-close-detail]")) closeDetail();
  });

  $("#search-records").addEventListener("input", function (event) {
    state.search = event.target.value;
    renderRecords();
  });
  $("#status-filter").addEventListener("change", function (event) {
    state.statusFilter = event.target.value;
    renderRecords();
  });
  $("#export-button").addEventListener("click", exportCsv);
  $("#refresh-button").addEventListener("click", loadAllData);
  $("#logout-button").addEventListener("click", async function () {
    await client.auth.signOut();
    closeDetail();
    showLogin("Session fermée.");
  });
  $("#mobile-menu").addEventListener("click", function () {
    $("#sidebar").classList.toggle("open");
  });
  detailBackdrop.addEventListener("click", closeDetail);

  async function start() {
    if (!window.supabase || !window.supabase.createClient) {
      showLogin("La bibliothèque de connexion n’a pas pu être chargée. Vérifiez votre connexion Internet.");
      return;
    }
    if (!config.supabaseUrl || !config.publishableKey) {
      showLogin("La configuration Supabase est incomplète.");
      return;
    }
    client = window.supabase.createClient(config.supabaseUrl, config.publishableKey, {
      auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
    });

    client.auth.onAuthStateChange(function (event) {
      if (event === "PASSWORD_RECOVERY" || (event === "SIGNED_IN" && state.acceptingInvite)) {
        state.recovering = true;
        loginScreen.hidden = false;
        appShell.hidden = true;
        $("#login-form").hidden = true;
        $("#recovery-form").hidden = false;
        bootScreen.hidden = true;
      }
      if (event === "SIGNED_OUT") {
        closeDetail();
        showLogin("Session fermée.");
      }
    });

    const sessionResult = await client.auth.getSession();
    if (sessionResult.error) {
      showLogin("Impossible de vérifier la session. Connectez-vous à nouveau.");
      return;
    }
    if (sessionResult.data.session && state.acceptingInvite) {
      state.recovering = true;
      loginScreen.hidden = false; appShell.hidden = true; bootScreen.hidden = true;
      $("#login-form").hidden = true; $("#recovery-form").hidden = false;
    } else if (sessionResult.data.session && !state.recovering) {
      await authorizeCurrentSession();
    } else {
      showLogin();
    }
  }

  start().catch(function () {
    showLogin("Une erreur inattendue est survenue lors de l’initialisation.");
  });
})();

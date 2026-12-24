const domains = [
 {id:"gouvernance",n:"01",icon:"◇",title:"Bonne gouvernance et redevabilité citoyenne",short:"Renforcer la transparence, la participation citoyenne et la confiance entre les institutions et les populations.",intro:"Une gouvernance responsable repose sur l’information, la participation et la capacité des citoyens à demander des comptes.",body:"LADAPS-RDC entend contribuer à une vie publique plus transparente et participative. Cet axe encourage une citoyenneté informée, capable de connaître ses droits, de participer aux décisions qui concernent la communauté et de demander des comptes dans le respect des mécanismes prévus.",actions:["Sensibilisation aux droits et aux mécanismes de participation citoyenne.","Séances d’information et de formation sur les instruments juridiques.","Espaces de dialogue entre citoyens et acteurs publics.","Promotion de la transparence et de la redevabilité dans la gestion publique."]},
 {id:"vbg",n:"02",icon:"✳",title:"Protection et lutte contre les violences basées sur le genre",short:"Promouvoir l’égalité, la prévention des violences et la protection des personnes exposées aux risques.",intro:"La protection et l’égalité exigent une action collective, attentive à la dignité et à la sécurité de chaque personne.",body:"La protection de la femme, de l’enfant et des personnes en situation de vulnérabilité demande une démarche de prévention, d’information et d’orientation vers des mécanismes adaptés, dans le respect de la confidentialité et de la dignité de chaque personne.",actions:["Sensibilisation communautaire à l’égalité et aux droits.","Information sur les mécanismes de prévention et de protection.","Promotion d’environnements respectueux et non discriminatoires.","Orientation vers les services compétents lorsque cela est approprié."]},
 {id:"psychosocial",n:"03",icon:"○",title:"Soutien psycho-social et réinsertion socio-économique des survivants",short:"Favoriser le mieux-être, la résilience et le retour progressif à l’autonomie.",intro:"La reconstruction demande une écoute respectueuse, un accompagnement adapté et des possibilités de retrouver sa place dans la communauté.",body:"L’accompagnement psycho-social figure au cœur de la dénomination et de l’objet de LADAPS-RDC. L’organisation vise à soutenir les personnes affectées par les violences, les conflits ou les chocs sociaux et à favoriser leur réintégration sociale. Toute intervention doit respecter la confidentialité, le consentement et la dignité des personnes concernées.",actions:["Écoute et accompagnement psycho-social adaptés.","Information et orientation vers les services spécialisés.","Soutien à la réintégration sociale et communautaire.","Appui aux initiatives favorisant l’autonomie socio-économique."]},
 {id:"paix",n:"04",icon:"⌁",title:"Paix, cohésion sociale et transformation des conflits",short:"Encourager le dialogue, la médiation et la résolution pacifique des différends.",intro:"La paix durable se construit lorsque les communautés disposent d’espaces sûrs pour se parler et résoudre leurs différends.",body:"LADAPS-RDC entend favoriser une culture de dialogue et de non-violence, en encourageant la prévention des conflits, la médiation et la recherche de solutions adaptées aux réalités des communautés.",actions:["Organisation de dialogues et de rencontres communautaires.","Sensibilisation à la non-violence et à la tolérance.","Promotion de la médiation et de la justice réparatrice.","Appui aux initiatives locales de cohésion sociale."]},
 {id:"jeunesse",n:"05",icon:"↗",title:"Éducation, leadership et autonomisation des jeunes",short:"Renforcer les connaissances, les compétences et la participation des jeunes à la vie citoyenne.",intro:"Les jeunes peuvent contribuer pleinement au développement lorsqu’ils disposent de connaissances, de confiance et d’espaces de participation.",body:"Cet axe valorise l’éducation aux droits, le leadership responsable et l’autonomisation des jeunes comme leviers de participation citoyenne et de transformation sociale.",actions:["Ateliers de formation et de sensibilisation aux droits.","Initiatives de leadership et de participation citoyenne des jeunes.","Promotion de compétences utiles à l’autonomie et à l’engagement communautaire.","Espaces d’échange, d’apprentissage et de dialogue intergénérationnel."]},
 {id:"environnement",n:"06",icon:"⌂",title:"Santé, Développement communautaire durable et justice environnementale",short:"Contribuer à l’amélioration de la santé communautaire, de l’accès à l’eau potable, de l’assainissement et des conditions de vie.",intro:"La santé et le développement durable des communautés sont étroitement liés à l’accès à l’eau potable, à l’hygiène, à l’assainissement et à un environnement sain.",body:"Cet axe vise à accompagner les communautés dans l’amélioration de leur cadre de vie, en mettant l’accent sur la promotion de la santé, la prévention, l’accès durable à l’eau potable, l’hygiène et l’assainissement. Il encourage également les initiatives locales et la gestion responsable des ressources naturelles, avec la participation des populations concernées.",actions:["Sensibilisation à la santé communautaire, à l’hygiène et à la prévention des maladies.","Promotion de l’accès à l’eau potable et de la gestion durable des points d’eau.","Appui aux initiatives d’assainissement et d’amélioration du cadre de vie.","Sensibilisation à la protection de l’environnement et des ressources naturelles.","Mobilisation communautaire autour des infrastructures et services essentiels.","Promotion d’initiatives locales de développement durable et de résilience."]}
];

const articles = [
  {
    id: "eau-et-developpement-local",
    category: "Développement communautaire · Eau et assainissement",
    title: "L’eau et l’assainissement, des enjeux essentiels pour les communautés",
    lead: "L’accès à des ouvrages adaptés et bien entretenus contribue à améliorer les conditions de vie et à renforcer la résilience des communautés.",
    excerpt: "Les infrastructures de proximité répondent à des besoins quotidiens. Leur utilité dépend autant de leur conception que de leur entretien et de l’implication des personnes qui les utilisent.",
    body: [
      "L’eau et l’assainissement occupent une place importante dans la santé, la dignité et le développement local. Les ouvrages de proximité peuvent faciliter la vie quotidienne lorsqu’ils répondent aux besoins des populations et tiennent compte des réalités du milieu.",
      "La durabilité d’une infrastructure repose sur plusieurs éléments : une planification adaptée, une réalisation de qualité, un suivi régulier et une organisation claire pour son entretien. La participation des communautés contribue à identifier les priorités et à préserver les équipements dans le temps.",
      "Le développement communautaire gagne à associer les besoins exprimés sur le terrain, l’accès à l’information et la gestion responsable des ressources. Ces principes favorisent des solutions mieux comprises et plus durables."
    ],
    image: "assets/photos/terrain-02.webp",
    imageAlt: "Véhicule et personnes présents sur un site d’intervention communautaire"
  },
  {
    id: "ouvrages-de-proximite",
    category: "Infrastructures communautaires · Développement local",
    title: "Des ouvrages de proximité au service du quotidien",
    lead: "Une infrastructure communautaire prend tout son sens lorsqu’elle répond à un besoin réel et reste accessible à celles et ceux auxquels elle est destinée.",
    excerpt: "Les équipements locaux peuvent soutenir l’amélioration des conditions de vie. Leur suivi, leur entretien et la participation des usagers sont déterminants pour préserver leur utilité.",
    body: [
      "Les infrastructures de proximité constituent un élément visible du développement communautaire. Qu’il s’agisse d’ouvrages liés à l’eau, à l’assainissement ou à d’autres services essentiels, leur pertinence dépend de leur adaptation aux besoins du milieu.",
      "La participation des populations aide à définir les priorités, à comprendre les usages et à identifier les responsabilités liées à l’entretien. Elle contribue également à renforcer l’appropriation collective des équipements.",
      "Un ouvrage durable ne se limite pas à sa construction. Il demande un suivi, une attention aux conditions d’utilisation et une organisation qui permette de maintenir le service dans le temps."
    ],
    image: "assets/photos/terrain-04.webp",
    imageAlt: "Ouvrage communautaire en béton dans un espace ouvert"
  },
  {
    id: "suivi-de-terrain",
    category: "Suivi de terrain · Participation communautaire",
    title: "Le suivi de terrain, un lien essentiel avec les réalités locales",
    lead: "Les visites de terrain permettent de mieux comprendre les besoins, d’observer les ouvrages et d’échanger avec les personnes concernées.",
    excerpt: "Observer les conditions réelles d’utilisation aide à mieux apprécier les besoins et à identifier les améliorations possibles. Le suivi prend tout son sens lorsqu’il s’accompagne d’une écoute attentive.",
    body: [
      "Le suivi de terrain rapproche les démarches de développement des réalités quotidiennes. Il offre l’occasion d’observer les installations, de recueillir les préoccupations et de comprendre les contraintes rencontrées par les communautés.",
      "Une visite utile ne se limite pas à constater l’état d’un ouvrage. Elle peut aussi permettre de dialoguer avec les personnes concernées, de clarifier les besoins et de faire remonter les informations nécessaires à la prise de décision.",
      "L’écoute, la participation et la circulation de l’information contribuent à améliorer la qualité des interventions et à renforcer la confiance entre les acteurs impliqués."
    ],
    image: "assets/photos/terrain-03.webp",
    imageAlt: "Personne intervenant sur un ouvrage de proximité"
  },
  {
    id: "durabilite-des-infrastructures",
    category: "Durabilité · Gestion communautaire",
    title: "Préserver les infrastructures pour inscrire les résultats dans la durée",
    lead: "La durabilité d’un ouvrage dépend de son entretien, de son suivi et de la capacité des acteurs locaux à s’organiser autour de son utilisation.",
    excerpt: "Anticiper les besoins d’entretien, partager les responsabilités et assurer un suivi régulier contribue à préserver les équipements et les services qu’ils rendent possibles.",
    body: [
      "Une infrastructure répond durablement à un besoin lorsque les conditions de son utilisation et de son entretien sont prises en compte dès le départ. La qualité des matériaux et de la réalisation est importante, mais elle ne suffit pas à garantir la continuité du service.",
      "L’organisation locale, la circulation de l’information et la répartition des responsabilités aident à prévenir les dégradations et à identifier rapidement les interventions nécessaires. Ces éléments sont particulièrement importants pour les ouvrages utilisés au quotidien.",
      "La gestion durable des équipements s’inscrit dans une démarche plus large de développement communautaire : renforcer les capacités, encourager la participation et rechercher des solutions adaptées aux ressources disponibles."
    ],
    image: "assets/photos/terrain-06.webp",
    imageAlt: "Réservoir communautaire en béton sur un site de terrain"
  }
];

const app=document.getElementById("app");
const views=[...document.querySelectorAll(".view")];
const nav=[...document.querySelectorAll("[data-route]")];
const menu=document.querySelector(".menu-toggle"), navBox=document.querySelector(".main-nav");

function domainIcon(id) {
  const paths = {
    gouvernance: `<path d="M3 10h18M5 10v9m4-9v9m6-9v9m4-9v9M3 21h18M12 3 3 8h18L12 3z"/>`,
    vbg: `<path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z"/>`,
    psychosocial: `<path d="M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z"/><path d="M8 12h8m-4-4v8"/>`,
    paix: `<circle cx="12" cy="12" r="9"/><path d="M7 12h10M12 7v10"/>`,
    jeunesse: `<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.5-5 6-5s6 2 6 5m1-9 2 2 4-5"/>`,
    environnement: `<path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 8-8 8-16z"/><path d="M4 21c3-5 6-8 12-11"/>`
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[id] || '<circle cx="12" cy="12" r="9"/>'}</svg>`;
}

function card(d){
  return `<a class="domain-card" href="#domaine/${d.id}"><span class="domain-no">${d.n} / 06</span><span class="domain-icon">${domainIcon(d.id)}</span><h3>${d.title}</h3><p>${d.short}</p><span class="domain-arrow">↗</span></a>`;
}
function imageBlock(article, extraClass=""){
  return `<div class="blog-image ${extraClass}">
    <img src="${article.image}" alt="${article.imageAlt}" loading="lazy">
  </div>`;
}
function newsCard(article, featured=false){
  return `<article class="${featured ? "journal-feature-card" : "journal-card"}">
    <a class="journal-image-link" href="#article/${article.id}" aria-label="Lire : ${article.title}">
      ${imageBlock(article)}
    </a>
    <div class="journal-copy">
      <p class="journal-category">${article.category}</p>
      <h3><a href="#article/${article.id}">${article.title}</a></h3>
      <p class="journal-excerpt">${featured ? article.lead : article.excerpt}</p>
      <a class="journal-read" href="#article/${article.id}">Lire l’article <span>↗</span></a>
    </div>
  </article>`;
}

document.getElementById("home-domains").innerHTML=domains.map(card).join("");
document.getElementById("all-domains").innerHTML=domains.map(card).join("");

document.getElementById("news-feature").innerHTML = newsCard(articles[0], true);
document.getElementById("news-grid").innerHTML = articles.slice(1).map(a => newsCard(a)).join("");

function openArticle(article){
  document.getElementById("article-category").textContent=article.category;
  document.getElementById("article-title").textContent=article.title;
  document.getElementById("article-lead").textContent=article.lead;
  const img=document.getElementById("article-image");
  img.src=article.image;
  img.alt=article.imageAlt;
  img.hidden=false;
  img.onerror=()=>{img.hidden=true;};
  document.getElementById("article-body").innerHTML =
    `<p class="lead">${article.excerpt}</p>` +
    article.body.map(paragraph=>`<p>${paragraph}</p>`).join("");
}

function show(route){
  let id=route.replace(/^#/,"")||"accueil";
  const article = id.startsWith("article/") ? articles.find(a=>a.id===id.split("/")[1]) : null;
  const detail=id.startsWith("domaine/")?domains.find(d=>d.id===id.split("/")[1]):null;

  views.forEach(v=>v.classList.remove("active"));
  if(detail){
    document.querySelector('[data-view="detail"]').classList.add("active");
    document.getElementById("detail-title").textContent=detail.title;
    document.getElementById("detail-kicker").textContent=`Domaine ${detail.n} · Nos interventions`;
    document.getElementById("detail-intro").textContent=detail.intro;
    document.getElementById("detail-body").textContent=detail.body;
    document.getElementById("detail-actions").innerHTML=detail.actions.map(x=>`<li>${x}</li>`).join("");
  }else if(article){
    openArticle(article);
    document.querySelector('[data-view="article"]').classList.add("active");
  }else{
    const validViews=["accueil","organisation","domaines","approche","actualites","partenaires","ressources","contact"];
    if(id.startsWith("article/")) id="actualites";
    const target=views.find(v=>v.dataset.view===(validViews.includes(id)?id:"accueil"));
    (target||views[0]).classList.add("active");
  }

  const activeRoute=article?"actualites":(detail?"domaines":id);
  nav.forEach(a=>a.classList.toggle("active",a.dataset.route===activeRoute));
  navBox.classList.remove("open");
  menu.setAttribute("aria-expanded","false");
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange",()=>show(location.hash));
menu.addEventListener("click",()=>{
  const open=navBox.classList.toggle("open");
  menu.setAttribute("aria-expanded",String(open));
});
document.getElementById("year").textContent=new Date().getFullYear();
show(location.hash);


/* Mesure de fréquentation anonyme, activée uniquement après consentement. */
(function initAnonymousAnalytics(){
  const config = window.LADAPS_SUPABASE_CONFIG || {};
  if (!config.url || !config.publishableKey) return;
  const consentKey = "ladaps_analytics_consent";
  const visitorKey = "ladaps_analytics_visitor";
  const trackedPrefix = "ladaps_analytics_page_";

  function getConsent(){ try { return localStorage.getItem(consentKey); } catch (_) { return null; } }
  function setConsent(value){ try { localStorage.setItem(consentKey,value); } catch (_) {} }
  function getVisitorId(){
    try {
      let id = localStorage.getItem(visitorKey);
      if (!id) {
        id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==="x"?r:(r&3|8)).toString(16);});
        localStorage.setItem(visitorKey,id);
      }
      return id;
    } catch (_) { return null; }
  }
  function deviceType(){
    const ua = navigator.userAgent || "";
    if (/iPad|Tablet/i.test(ua)) return "tablet";
    if (/Mobi|Android|iPhone/i.test(ua)) return "mobile";
    return "desktop";
  }
  function pagePath(){
    const route = (location.hash || "#accueil").slice(1).split("?")[0];
    return "/" + (route || "accueil").replace(/[^a-zA-Z0-9/_-]/g,"").slice(0,150);
  }
  async function track(){
    if (getConsent() !== "accepted") return;
    const visitorId = getVisitorId();
    if (!visitorId) return;
    const path = pagePath();
    try { const last = Number(sessionStorage.getItem(trackedPrefix + path) || 0); if (Date.now() - last < 30000) return; } catch (_) {}
    const referrer = document.referrer ? (()=>{try{const host=new URL(document.referrer).hostname;return host && host !== location.hostname ? host : null;}catch(_){return null;}})() : null;
    try {
      const response = await fetch(config.url + "/rest/v1/site_analytics_events", {
        method:"POST",
        headers:{"Content-Type":"application/json","apikey":config.publishableKey,"Authorization":"Bearer "+config.publishableKey,"Prefer":"return=minimal"},
        body:JSON.stringify({visitor_id:visitorId,page_path:path,referrer_host:referrer,device_type:deviceType()})
      });
      if (response.ok) { try { sessionStorage.setItem(trackedPrefix + path,String(Date.now())); } catch (_) {} }
    } catch (_) {}
  }
  function showConsent(){
    if (getConsent()) return;
    const banner=document.createElement("aside");
    banner.className="ladaps-analytics-consent";
    banner.setAttribute("role","dialog");
    banner.setAttribute("aria-label","Préférences de mesure d’audience");
    banner.innerHTML='<div><strong>Mesure de fréquentation</strong><p>Avec votre accord, LADAPS-RDC enregistre des statistiques de fréquentation avec un identifiant aléatoire pseudonyme. Aucun e-mail ni adresse IP n’est collecté. Vous pouvez refuser.</p></div><div class="ladaps-consent-actions"><button type="button" data-choice="rejected" class="ladaps-consent-decline">Refuser</button><button type="button" data-choice="accepted" class="ladaps-consent-accept">Accepter</button></div>';
    banner.addEventListener("click",event=>{
      const button=event.target.closest("[data-choice]");
      if(!button)return;
      setConsent(button.dataset.choice);
      banner.remove();
      if(button.dataset.choice==="accepted") track();
    });
    document.body.appendChild(banner);
  }
  showConsent();
  if(getConsent()==="accepted") track();
  window.addEventListener("hashchange",track);
})();

// Formulaires LADAPS-RDC connectés à la fonction Supabase sécurisée.
(function initLadapsForms(){
  const config = window.LADAPS_SUPABASE_CONFIG;
  const forms = [...document.querySelectorAll("[data-ladaps-form]")];
  const switches = [...document.querySelectorAll("[data-form-switch]")];
  if (!forms.length) return;

  function activateForm(type){
    forms.forEach(form => { form.hidden = form.dataset.ladapsForm !== type; });
    switches.forEach(button => {
      const active = button.dataset.formSwitch === type;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  switches.forEach(button => button.addEventListener("click", () => activateForm(button.dataset.formSwitch)));

  function formData(form){
    const data = {};
    for (const [key, value] of new FormData(form).entries()) {
      if (key !== "website_check") data[key] = typeof value === "string" ? value.trim() : value;
    }
    if (form.elements.consent_to_contact) data.consent_to_contact = form.elements.consent_to_contact.checked;
    return data;
  }

  forms.forEach(form => form.addEventListener("submit", async event => {
    event.preventDefault();
    const status = form.querySelector(".form-status");
    const submit = form.querySelector(".form-submit");
    const data = formData(form);
    const honeypot = form.elements.website_check?.value || "";

    if (!config?.submitFunctionUrl || !config?.publishableKey) {
      status.textContent = "Le formulaire n’est pas encore configuré. Contactez LADAPS-RDC par e-mail.";
      status.className = "form-status error";
      return;
    }

    submit.disabled = true;
    submit.textContent = "Envoi en cours…";
    status.textContent = "";
    status.className = "form-status";

    try {
      const response = await fetch(config.submitFunctionUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": config.publishableKey
        },
        body: JSON.stringify({
          form_type: form.dataset.ladapsForm,
          data,
          website_check: honeypot
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || "L’envoi n’a pas abouti. Réessayez.");

      form.reset();
      const successMessages = {
        contact: "Votre message a bien été reçu. Merci de votre confiance.",
        partnership: "Votre proposition a bien été reçue. Merci de l’intérêt porté à LADAPS-RDC.",
        activity_registration: "Votre inscription a bien été reçue. Merci pour votre intérêt."
      };
      status.textContent = successMessages[form.dataset.ladapsForm] || "Votre demande a bien été reçue.";
      status.className = "form-status success";
    } catch (error) {
      status.textContent = error.message || "Une erreur est survenue. Vous pouvez aussi nous écrire directement par e-mail.";
      status.className = "form-status error";
    } finally {
      submit.disabled = false;
      const labels = {
        contact: "Envoyer le message ↗",
        partnership: "Envoyer la proposition ↗",
        activity_registration: "Envoyer l’inscription ↗"
      };
      submit.textContent = labels[form.dataset.ladapsForm] || "Envoyer ↗";
    }
  }));
})();

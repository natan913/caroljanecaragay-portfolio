/* ==========================================================
   YOUR DETAILS - edit these once, every page updates.
   Leave a social link empty ("") to keep it hidden.
   ========================================================== */
const SITE = {
  email: "caroljanecaragay90@gmail.com",
  social: {
    Behance: "",
    LinkedIn: "",
    Facebook: "",
    Instagram: ""
  }
};

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/* Email address and social links */
/* Computers: opens a new Gmail message. Phones: opens the email app. */
const onPhone = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
$$("[data-email]").forEach((a) => {
  a.textContent = SITE.email;
  if (onPhone) {
    a.href = "mailto:" + SITE.email;
  } else {
    a.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(SITE.email);
    a.target = "_blank";
    a.rel = "noopener";
  }
});
$$("[data-social]").forEach((nav) => {
  for (const [name, url] of Object.entries(SITE.social)) {
    if (!url) continue;
    const a = document.createElement("a");
    a.href = url;
    a.textContent = name;
    a.target = "_blank";
    a.rel = "noopener";
    nav.append(a);
  }
});
$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* Header line on scroll */
const header = $(".header");
const onScroll = () => header.classList.toggle("stuck", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mobile menu */
const menu = $(".menu");
const nav = $(".nav");
const setMenu = (open) => {
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
  document.body.style.overflow = open ? "hidden" : "";
};
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
});
matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

/* Project filters */
const filters = $$(".filters button");
filters.forEach((btn) => btn.addEventListener("click", () => {
  filters.forEach((b) => b.setAttribute("aria-pressed", b === btn));
  $$(".project[data-type]").forEach((p) => {
    p.hidden = btn.value !== "all" && p.dataset.type !== btn.value;
  });
}));

/* Project details window */
const openProject = (id) => {
  const d = id && document.getElementById(id);
  if (d instanceof HTMLDialogElement && !d.open) {
    d.showModal();
    d.scrollTop = 0;
    document.body.style.overflow = "hidden";
  }
};
$$("[data-open]").forEach((b) => b.addEventListener("click", () => openProject(b.dataset.open)));
$$("dialog").forEach((d) => {
  $(".close", d).addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  d.addEventListener("close", () => {
    document.body.style.overflow = "";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  });
});
openProject(location.hash.slice(1));

/* Contact form: prepares the message, then lets the client choose where to send it */
const form = $("#inquiry");
if (form) {
  const wanted = new URLSearchParams(location.search).get("service");
  const match = [...form.service.options].find((o) => o.value === wanted);
  if (match) form.service.value = wanted;

  let message = "";
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const subject = `Project inquiry: ${f.service} - ${f.name}`;
    const body = [
      `Name: ${f.name}`,
      `Email: ${f.email}`,
      `Business: ${f.business || "-"}`,
      `Service: ${f.service}`,
      `Deadline: ${f.deadline || "-"}`,
      "",
      f.message
    ].join("\r\n");
    const to = encodeURIComponent(SITE.email);
    const su = encodeURIComponent(subject);
    const bo = encodeURIComponent(body);
    $("#send-gmail").href = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${su}&body=${bo}`;
    $("#send-outlook").href = `https://outlook.live.com/mail/0/deeplink/compose?to=${to}&subject=${su}&body=${bo}`;
    $("#send-app").href = `mailto:${SITE.email}?subject=${su}&body=${bo}`;
    message = `To: ${SITE.email}\nSubject: ${subject}\n\n${body}`;
    $("#send-status").textContent = "";
    $("#send-with").showModal();
  });

  $("#send-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(message);
      $("#send-status").textContent = `Copied. Paste it into an email to ${SITE.email}.`;
    } catch {
      $("#send-status").textContent = `Copying is blocked in this browser. Please write to ${SITE.email}.`;
    }
  });
}
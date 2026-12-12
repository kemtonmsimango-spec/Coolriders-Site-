'use strict';
const WHATSAPP_NUMBER = '27796753908';
const whatsappUrl = message => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
// Populate direct links without making them depend on JavaScript for basic navigation.
document.querySelectorAll('a[data-message]').forEach(link => {
  link.href = whatsappUrl(link.dataset.message);
});
const nav = document.getElementById('site-nav');
const toggle = document.getElementById('menu-toggle');
function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {if (event.key === 'Escape' && nav.classList.contains('open')) {setMenu(false);toggle.focus();}});
document.addEventListener('click', event => {if (!event.target.closest('.nav-shell')) setMenu(false);});
const desktop = window.matchMedia('(min-width: 851px)');
desktop.addEventListener('change', () => setMenu(false));
// Highlight the section in view, including the FAQ under About.
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const sectionIds = ['home','reviews','services','fleet','tours','about','faq','booking'];
let scrollPending = false;
function updateActiveNav(){
  const offset = document.getElementById('header').offsetHeight + 100;
  let current = 'home';
  for (const id of sectionIds) {if (document.getElementById(id).getBoundingClientRect().top <= offset) current = id;}
  if (current === 'faq' || current === 'booking') current = 'about';
  navLinks.forEach(a => {const active = a.hash === `#${current}`;a.classList.toggle('active',active);if(active) a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  scrollPending = false;
}
window.addEventListener('scroll', () => {if(!scrollPending){scrollPending=true;requestAnimationFrame(updateActiveNav);}}, {passive:true});
window.addEventListener('resize',updateActiveNav);updateActiveNav();
// Wine tour builder: nothing is submitted or stored on the website.
const wineForm = document.getElementById('wine-form');
const wineError = document.getElementById('wine-error');
wineForm.addEventListener('change', () => {if(wineForm.querySelector('input:checked')) wineError.hidden = true;});
wineForm.addEventListener('submit', event => {
  event.preventDefault();
  const estates = new FormData(wineForm).getAll('winery');
  wineError.hidden = estates.length > 0;
  if (!estates.length) {wineForm.querySelector('input').focus();return;}
  window.location.href = whatsappUrl(`Hi Coolriders, I'd like to arrange a wine tour.\n\nPreferred estates:\n- ${estates.join('\n- ')}\n\nPlease let me know availability and pricing.`);
});
// Use South African calendar date, not UTC, when setting the minimum booking date.
const bookingForm = document.getElementById('booking-form');
const dateField = bookingForm.elements.date;
const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Johannesburg',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const dateParts = Object.fromEntries(today.map(p=>[p.type,p.value]));
dateField.min = `${dateParts.year}-${dateParts.month}-${dateParts.day}`;
bookingForm.addEventListener('submit',event=>{
  event.preventDefault();
  if(!bookingForm.reportValidity())return;
  const data = new FormData(bookingForm);
  const pickup=String(data.get('pickup')).trim(),destination=String(data.get('destination')).trim();
  if(!pickup || !destination){const field=bookingForm.elements[!pickup?'pickup':'destination'];field.setCustomValidity('Please enter a location.');field.reportValidity();return;}
  const [year,month,day]=String(data.get('date')).split('-');
  const details = [`Hi Coolriders, I'd like to request a ride.`, '', `Pickup: ${pickup}`, `Destination: ${destination}`, `Date: ${day}/${month}/${year}`, `Pickup time: ${data.get('time')}`, `Passengers: ${data.get('passengers')}`, `Journey: ${data.get('journey')}`];
  const notes=String(data.get('notes')||'').trim();if(notes) details.push(`Extra details: ${notes}`);
  details.push('', 'Please confirm availability and the fare.');
  window.location.href=whatsappUrl(details.join('\n'));
});
['pickup','destination'].forEach(name=>bookingForm.elements[name].addEventListener('input',event=>event.target.setCustomValidity('')));
// Optional real fleet photographs replace the clearly labelled illustrations automatically.
document.querySelectorAll('.fleet-photo').forEach(img=>{const show=()=>{if(img.naturalWidth){img.hidden=false;img.closest('.fleet-art').classList.add('has-photo');}};img.addEventListener('load',show);if(img.complete)show();});
document.getElementById('year').textContent=new Intl.DateTimeFormat('en-ZA',{timeZone:'Africa/Johannesburg',year:'numeric'}).format(new Date());

// Optional customer photographs: initials remain visible until the image successfully loads.
document.querySelectorAll('.review-photo').forEach(img=>{
  const show=()=>{if(img.naturalWidth)img.hidden=false;};
  img.addEventListener('load',show);
  img.addEventListener('error',()=>{img.hidden=true;});
  if(img.complete)show();
});
// Reveal Read more only for longer review text, keeping short cards uncluttered.
document.querySelectorAll('.review-card').forEach(card=>{
  const quote=card.querySelector('.review-quote'), more=card.querySelector('.review-more');
  if(!quote||!more)return;
  const check=()=>{
    if(more.getAttribute('aria-expanded')==='true')return;
    quote.classList.add('is-collapsed');
    const overflow=quote.scrollHeight>quote.clientHeight+1;
    more.hidden=!overflow;
    if(!overflow)quote.classList.remove('is-collapsed');
  };
  more.addEventListener('click',()=>{
    const expanded=more.getAttribute('aria-expanded')==='true';
    more.setAttribute('aria-expanded',String(!expanded));
    more.textContent=expanded?'Read more':'Read less';
    quote.classList.toggle('is-collapsed',expanded);
    if(expanded)check();
  });
  check();window.addEventListener('resize',check);
  if(document.fonts)document.fonts.ready.then(check);
});

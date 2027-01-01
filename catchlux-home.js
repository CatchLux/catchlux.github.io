document.querySelectorAll("a[href^='#']").forEach(link => {
  link.addEventListener("click", e => {
    const target = document.querySelector(link.getAttribute("href"));
    if(!target) return;
    e.preventDefault();
    target.scrollIntoView({behavior:"smooth"});
  });
});

const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector("#primary-nav");

if(navToggle && primaryNav){
  navToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", isOpen);
  });
  primaryNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    primaryNav.classList.remove("open");
    navToggle.classList.remove("open");
    navToggle.setAttribute("aria-expanded","false");
  }));
}

const siteHeader=document.querySelector(".site-header");
if(siteHeader){
  let previousScrollY=Math.max(0,window.scrollY);
  let downwardTravel=0;
  let scrollFramePending=false;
  const updateHeader=()=>{
    const currentY=Math.max(0,window.scrollY);
    const menuOpen=primaryNav && primaryNav.classList.contains("open");
    const headerFocused=siteHeader.contains(document.activeElement);
    const delta=currentY-previousScrollY;
    if(currentY<=siteHeader.offsetHeight || menuOpen || headerFocused){
      siteHeader.classList.remove("nav-hidden");
      downwardTravel=0;
    }else if(delta<0){
      siteHeader.classList.remove("nav-hidden");
      downwardTravel=0;
    }else if(delta>0){
      downwardTravel+=delta;
      if(downwardTravel>=300) siteHeader.classList.add("nav-hidden");
    }
    previousScrollY=currentY;
    scrollFramePending=false;
  };
  window.addEventListener("scroll",()=>{
    if(!scrollFramePending){
      scrollFramePending=true;
      window.requestAnimationFrame(updateHeader);
    }
  },{passive:true});
  siteHeader.addEventListener("focusin",()=>{
    siteHeader.classList.remove("nav-hidden");
    downwardTravel=0;
    previousScrollY=Math.max(0,window.scrollY);
  });
  updateHeader();
}

const sessions = [
["2026-10-05",false],["2026-10-12",false],["2026-10-19",false],["2026-10-26",false],
["2026-11-02",true],["2026-11-09",true],["2026-11-16",false],["2026-11-23",false],["2026-11-30",false],
["2026-12-07",false],["2026-12-14",false],["2026-12-21",true],["2026-12-28",true],
["2027-01-04",false],["2027-01-11",false],["2027-01-18",false],["2027-01-25",false],
["2027-02-01",false],["2027-02-08",true],["2027-02-15",false],["2027-02-22",false],
["2027-03-01",false],["2027-03-08",false],["2027-03-15",false],["2027-03-22",false],["2027-03-29",true],
["2027-04-05",true],["2027-04-12",false],["2027-04-19",false],["2027-04-26",false],
["2027-05-03",false],["2027-05-10",false],["2027-05-17",true],["2027-05-24",false],["2027-05-31",true],
["2027-06-07",false],["2027-06-14",false],["2027-06-21",false],["2027-06-28",false]
];

const mondaySelect=document.querySelector("#monday");
function luxembourgToday(now=new Date()){
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Luxembourg",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const values=Object.fromEntries(parts.map(part=>[part.type,part.value]));
  return values.year+"-"+values.month+"-"+values.day;
}

function isCurrentOrFutureSession(date){
  return date>=luxembourgToday() && sessions.some(([session,disabled])=>session===date && !disabled);
}

// Seasonal content disappears after its data-show-until date (Luxembourg time).
document.querySelectorAll("[data-show-until]").forEach(el=>{
  el.hidden=luxembourgToday()>el.dataset.showUntil;
});

const newYearSession=document.querySelector("#new-year-session");
const nextSession=sessions.find(([date])=>isCurrentOrFutureSession(date));
if(newYearSession && nextSession){
  const label=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Luxembourg",weekday:"long",day:"numeric",month:"long"}).format(new Date(nextSession[0]+"T12:00:00Z"));
  newYearSession.textContent="Next session: "+label+", 19:30. Beginners welcome.";
}

let dropdownDay="";
function refreshMondayDates(){
  if(!mondaySelect) return;
  const today=luxembourgToday();
  const selectedDate=mondaySelect.value;
  dropdownDay=today;
  // Keep the original placeholder and replace only the generated dates.
  while(mondaySelect.options.length>1) mondaySelect.remove(1);
  sessions.filter(([date])=>date>=today).forEach(([date,disabled])=>{
    const d=new Date(date+"T12:00:00Z");
    const label=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Luxembourg",weekday:"long",day:"numeric",month:"long"}).format(d);
    const option=document.createElement("option");
    option.value=date;
    option.disabled=disabled;
    option.textContent=disabled ? label+" — no session" : label;
    mondaySelect.appendChild(option);
  });
  mondaySelect.value=isCurrentOrFutureSession(selectedDate)?selectedDate:"";
}

if(mondaySelect){
  refreshMondayDates();
  const refreshIfDayChanged=()=>{
    if(dropdownDay!==luxembourgToday()){
      refreshMondayDates();
      updateSelectedCalendarLink();
    }
  };
  window.setInterval(refreshIfDayChanged,30000);
  window.addEventListener("focus",refreshIfDayChanged);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshIfDayChanged()});
}

const REGISTRATION_ENDPOINT = "https://script.google.com/macros/s/AKfycbzC602tnl3QAYk1uN9fc9Ck7Kk6JcigcEmLdw6846U88mHPHLqLXFvr1M0w2sEUXAUvqA/exec";

function buildCalendarUrl(monday) {
  const date = monday.replace(/-/g, "");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: "CatchLux catchball session",
    dates: date + "T193000/" + date + "T213000",
    ctz: "Europe/Luxembourg",
    location: "Elsy Jacobs Gym, St George’s International School Luxembourg, 11 rue des Peupliers, L-2328 Luxembourg",
    details: "Your CatchLux Monday session, 19:30–21:30. Bring clean indoor sports shoes and water. Parking available on site. €15 per session, payable via Wero.\nhttps://catchlux.github.io/"
  });
  return "https://calendar.google.com/calendar/render?" + params.toString();
}

const selectedCalendarLink=document.querySelector("#selected-calendar-link");
function updateSelectedCalendarLink(){
  if(!selectedCalendarLink || !mondaySelect) return;
  const option=mondaySelect.options[mondaySelect.selectedIndex];
  const available=option && !option.disabled && isCurrentOrFutureSession(option.value);
  selectedCalendarLink.hidden=!available;
  if(available){
    selectedCalendarLink.href=buildCalendarUrl(option.value);
    selectedCalendarLink.textContent="Add this Monday to Google Calendar";
    selectedCalendarLink.setAttribute("aria-label","Add "+option.textContent+" at 19:30 to Google Calendar");
  }else{
    selectedCalendarLink.removeAttribute("href");
    selectedCalendarLink.removeAttribute("aria-label");
  }
}
if(mondaySelect){
  mondaySelect.addEventListener("change",updateSelectedCalendarLink);
  updateSelectedCalendarLink();
}

const form=document.querySelector("#monday-form");
const formStatus=document.querySelector("#form-status");
if(form){
  form.addEventListener("reset",()=>window.setTimeout(updateSelectedCalendarLink,0));
  form.addEventListener("submit", async e=>{
    e.preventDefault();
    if(!form.reportValidity()) return;

    const selectedOption=mondaySelect.options[mondaySelect.selectedIndex];
    if(!selectedOption || selectedOption.disabled || !selectedOption.value || !isCurrentOrFutureSession(selectedOption.value)) return;

    const submitButton=form.querySelector('button[type="submit"]');
    const originalText=submitButton.textContent;
    submitButton.disabled=true;
    submitButton.textContent="Joining…";
    formStatus.classList.remove("active","error");
    formStatus.textContent="";

    const payload={
      monday:selectedOption.value,
      name:form.elements.name.value.trim(),
      email:form.elements.email.value.trim(),
      timestamp:new Date().toISOString()
    };

    try{
      if(!REGISTRATION_ENDPOINT){
        formStatus.classList.add("active");
        formStatus.textContent="✓ Preview registration received for "+selectedOption.textContent+". The Google Sheet is ready; the final connection only needs the Apps Script web-app URL.";
        return;
      }

      const response=await fetch(REGISTRATION_ENDPOINT,{
        method:"POST",
        mode:"cors",
        headers:{"Content-Type":"text/plain;charset=utf-8"},
        body:JSON.stringify(payload)
      });

      if(!response.ok) throw new Error("Registration failed");
      const result=await response.json();
      if(result.success !== true) throw new Error("Registration was not saved");
      form.reset();
      formStatus.classList.add("active");
      formStatus.textContent="✓ You’re in! We’ve received your registration for "+selectedOption.textContent+". See you at 19:30 at the Elsy Jacobs Gym!";
      const calendarLink=document.createElement("a");
      calendarLink.className="calendar-link";
      calendarLink.href=buildCalendarUrl(payload.monday);
      calendarLink.target="_blank";
      calendarLink.rel="noopener noreferrer";
      calendarLink.textContent="Add to Google Calendar";
      formStatus.appendChild(document.createElement("br"));
      formStatus.appendChild(calendarLink);
    }catch(error){
      formStatus.classList.add("active","error");
      formStatus.textContent="We couldn’t save your registration. Please try again or join us on WhatsApp.";
    }finally{
      submitButton.disabled=false;
      submitButton.textContent=originalText;
    }
  });
}

if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>observer.observe(el));
}else{
  document.querySelectorAll(".reveal").forEach(el=>el.classList.add("visible"));
}

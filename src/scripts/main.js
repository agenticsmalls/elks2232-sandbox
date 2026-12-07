// Progressive enhancement for Mobile <dialog> Drawer, Scroll Header,
// Interactive Hall Availability Calendar, Members Sandbox Gate, and GA4 events.

function trackEvent(eventName, params = {}) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }
}

// 1. Mobile <dialog> Navigation Drawer
const drawer = document.getElementById('mobile-drawer');
const openBtn = document.getElementById('drawer-open');
const closeBtn = document.getElementById('drawer-close');

if (drawer instanceof HTMLDialogElement && openBtn && closeBtn) {
  const scroller = drawer.querySelector('.Drawer-scroller');
  const sheet = drawer.querySelector('.Drawer-sheet');

  if (scroller && sheet) {
    const openDrawer = async () => {
      drawer.showModal();
      if (!CSS.supports('scroll-initial-target', 'nearest')) {
        scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'instant' });
        await new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r))
        );
      }
      scroller.scrollTo({ left: 0, behavior: 'auto' });
    };

    const closeDrawer = () => {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: 'auto' });
    };

    const onDrawerOpened = () => openBtn.setAttribute('aria-expanded', 'true');
    const onDrawerClosed = () => {
      if (drawer.open) drawer.close();
      openBtn.setAttribute('aria-expanded', 'false');
    };

    const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold) onDrawerClosed();
        if (entry.intersectionRatio === 1) onDrawerOpened();
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);

    openBtn.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', closeDrawer);

    drawer.addEventListener('click', (event) => {
      if (event.target instanceof Node && !sheet.contains(event.target)) {
        closeDrawer();
      }
    });

    drawer.addEventListener('cancel', (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', onDrawerClosed);
    });

    if (!CSS.supports('animation-timeline: scroll()')) {
      scroller.addEventListener(
        'scroll',
        () => {
          const width = sheet.offsetWidth || 1;
          const ratio = Math.max(0, Math.min(1, 1 - scroller.scrollLeft / width));
          drawer.style.setProperty('--drawer-backdrop', String(ratio));
        },
        { passive: true }
      );
    }
  }
}

// 2. Scroll-state sticky header fallback
if (!CSS.supports('container-type', 'scroll-state')) {
  const bar = document.querySelector('.site-header');
  if (bar instanceof HTMLElement) {
    let lastY = window.scrollY;
    window.addEventListener(
      'scroll',
      () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const y = Math.max(0, Math.min(window.scrollY, maxScroll));
        if (y === lastY) return;
        bar.classList.toggle('is-hidden', y > lastY && y > bar.offsetHeight);
        lastY = y;
      },
      { passive: true }
    );
  }
}

// 3. Interactive Hall Availability Calendar & Dynamic Pricing Engine
const calTabs = document.querySelectorAll('.cal-tab');
const calPanels = document.querySelectorAll('.cal-month-panel');
const calInquiryBox = document.getElementById('cal-inquiry-box');
const calDateLabel = document.getElementById('cal-selected-date');
const calEmailLink = document.getElementById('cal-email-link');

const pricingConfigEl = document.getElementById('hall-pricing-config');
const calcEventSelect = document.getElementById('calc-event-type');
const calcDaySelect = document.getElementById('calc-day-tier');
const calcSeasonSelect = document.getElementById('calc-season-tier');
const calcGuestSelect = document.getElementById('calc-guest-tier');
const calcAddonBoxes = document.querySelectorAll('.calc-addon');
const calcDateBadge = document.getElementById('calc-date-badge');
const calcMemberTotal = document.getElementById('calc-member-total');
const calcNonMemberTotal = document.getElementById('calc-nonmember-total');
const calcSavingsBanner = document.getElementById('calc-savings-banner');
const calcBreakdown = document.getElementById('calc-breakdown');
const calcEmailCta = document.getElementById('calc-email-cta');

let selectedCalendarDate = '';
const pricingConfig = pricingConfigEl ? JSON.parse(pricingConfigEl.textContent || '{}') : null;

function formatUsd(amount) {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

function updateDynamicEstimate() {
  if (
    !pricingConfig ||
    !(calcEventSelect instanceof HTMLSelectElement) ||
    !(calcDaySelect instanceof HTMLSelectElement) ||
    !(calcSeasonSelect instanceof HTMLSelectElement) ||
    !(calcGuestSelect instanceof HTMLSelectElement)
  ) {
    return;
  }

  const eventObj =
    pricingConfig.eventTypes.find((e) => e.id === calcEventSelect.value) ||
    pricingConfig.eventTypes[0];
  const dayObj = pricingConfig.dayMultipliers[calcDaySelect.value] || pricingConfig.dayMultipliers.weekend;
  const seasonObj =
    pricingConfig.seasonMultipliers[calcSeasonSelect.value] || pricingConfig.seasonMultipliers.standard;
  const guestObj =
    pricingConfig.guestTiers.find((g) => g.id === calcGuestSelect.value) || pricingConfig.guestTiers[0];

  const baseRate = eventObj.baseRate;
  const dayFactor = eventObj.flatRate ? 1 : dayObj.multiplier;
  const seasonFactor = eventObj.flatRate ? 1 : seasonObj.multiplier;
  const adjustedHallRate = Math.round(baseRate * dayFactor * seasonFactor);

  const selectedAddons = [];
  let addonsTotal = 0;
  calcAddonBoxes.forEach((box) => {
    if (box instanceof HTMLInputElement && box.checked) {
      const found = pricingConfig.addOns.find((a) => a.id === box.value);
      if (found) {
        addonsTotal += found.price;
        selectedAddons.push(found);
      }
    }
  });

  const nonMemberTotal = adjustedHallRate + guestObj.extraBartenderFee + addonsTotal;
  const discountRate = (pricingConfig.memberDiscountPercent || 35) / 100;
  const memberHallPortion = Math.round(adjustedHallRate * (1 - discountRate));
  const memberTotal = memberHallPortion + guestObj.extraBartenderFee + addonsTotal;
  const savings = Math.max(0, nonMemberTotal - memberTotal);
  const netAfterDues = savings - (pricingConfig.annualRegularDues || 116);

  if (calcMemberTotal) calcMemberTotal.textContent = formatUsd(memberTotal);
  if (calcNonMemberTotal) calcNonMemberTotal.textContent = formatUsd(nonMemberTotal);

  if (calcDateBadge) {
    calcDateBadge.textContent = selectedCalendarDate
      ? `Selected Date: ${selectedCalendarDate}`
      : 'No calendar date selected (using dropdowns)';
  }

  if (calcSavingsBanner) {
    const netText =
      netAfterDues > 0
        ? ` Even with $${pricingConfig.annualRegularDues}/yr Regular Dues, joining still nets you <strong>${formatUsd(netAfterDues)}</strong> in savings on this single rental!`
        : ' Ask Heidi about joining Lodge #2232 to unlock Member pricing and year-round Lounge access.';
    calcSavingsBanner.innerHTML = `Save <strong>${formatUsd(savings)}</strong> as a Lodge #2232 Member!${netText}`;
  }

  if (calcBreakdown) {
    const rows = [
      `<div class="breakdown-row"><dt>${eventObj.label}</dt><dd>${formatUsd(baseRate)}</dd></div>`,
    ];
    if (!eventObj.flatRate) {
      const dayDelta = Math.round(baseRate * dayFactor) - baseRate;
      const seasonDelta = adjustedHallRate - Math.round(baseRate * dayFactor);
      if (dayDelta !== 0) {
        rows.push(
          `<div class="breakdown-row"><dt>${dayObj.label}</dt><dd>${dayDelta > 0 ? '+' : '-'}${formatUsd(Math.abs(dayDelta))}</dd></div>`
        );
      }
      if (seasonDelta !== 0) {
        rows.push(
          `<div class="breakdown-row"><dt>${seasonObj.label}</dt><dd>${seasonDelta > 0 ? '+' : '-'}${formatUsd(Math.abs(seasonDelta))}</dd></div>`
        );
      }
    } else {
      rows.push(
        `<div class="breakdown-row"><dt>Compassionate Flat Rate (No Surge)</dt><dd>Included</dd></div>`
      );
    }
    if (guestObj.extraBartenderFee > 0) {
      rows.push(
        `<div class="breakdown-row"><dt>2nd Bartender (${guestObj.label.split('(')[0].trim()})</dt><dd>+${formatUsd(guestObj.extraBartenderFee)}</dd></div>`
      );
    }
    for (const a of selectedAddons) {
      rows.push(`<div class="breakdown-row"><dt>${a.label}</dt><dd>+${formatUsd(a.price)}</dd></div>`);
    }
    rows.push(
      `<div class="breakdown-row"><dt>Elks Member Hall Discount (${pricingConfig.memberDiscountPercent}%)</dt><dd>-${formatUsd(savings)}</dd></div>`
    );
    calcBreakdown.innerHTML = rows.join('');
  }

  if (calcEmailCta instanceof HTMLAnchorElement) {
    const datePart = selectedCalendarDate || 'Flexible Date';
    const subject = encodeURIComponent(`Hall Rental Estimate Inquiry (${datePart})`);
    const addonNames = selectedAddons.length ? selectedAddons.map((a) => a.label).join(', ') : 'None';
    const body = encodeURIComponent(
      `Hello Heidi,\n\nI used the Lodge #2232 Dynamic Pricing Calculator and would like to check availability and confirm pricing:\n\nDate: ${datePart}\nEvent Type: ${eventObj.label}\nDay / Season: ${dayObj.label} / ${seasonObj.label}\nGuest Count: ${guestObj.label}\nAdd-Ons: ${addonNames}\nEstimated Rate: ${formatUsd(memberTotal)} (Member) / ${formatUsd(nonMemberTotal)} (Non-Member)\n\nMy Name & Phone:`
    );
    calcEmailCta.href = `mailto:manager@Elks2232.org?subject=${subject}&body=${body}`;
  }
}

calTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const targetId = tab.getAttribute('data-month-id');
    calTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    calPanels.forEach((p) => {
      const match = p.getAttribute('data-month-panel') === targetId;
      p.toggleAttribute('hidden', !match);
    });
  });
});

document.addEventListener('click', (event) => {
  const btn = event.target instanceof Element ? event.target.closest('.cal-day--available') : null;
  if (!(btn instanceof HTMLButtonElement)) return;

  document.querySelectorAll('.cal-day--selected').forEach((el) => el.classList.remove('cal-day--selected'));
  btn.classList.add('cal-day--selected');

  const dateText = btn.getAttribute('data-date-label') || 'Selected Date';
  const dayTier = btn.getAttribute('data-day-tier') || 'weekend';
  const seasonTier = btn.getAttribute('data-season-tier') || 'standard';
  selectedCalendarDate = dateText;

  if (calcDaySelect instanceof HTMLSelectElement) calcDaySelect.value = dayTier;
  if (calcSeasonSelect instanceof HTMLSelectElement) calcSeasonSelect.value = seasonTier;
  updateDynamicEstimate();

  if (calInquiryBox && calDateLabel && calEmailLink instanceof HTMLAnchorElement) {
    calDateLabel.textContent = dateText;
    const subject = encodeURIComponent(`Hall Rental Inquiry: ${dateText}`);
    const body = encodeURIComponent(
      `Hello Heidi,\n\nI saw ${dateText} listed as Open on the Lodge 2232 Hall Availability Calendar and would like to check pricing and availability for an event.\n\nEvent Type:\nEstimated Guest Count (up to 175):\nMember or Non-Member:\nPhone Number:`
    );
    calEmailLink.href = `mailto:manager@Elks2232.org?subject=${subject}&body=${body}`;
    calInquiryBox.hidden = false;
  }

  trackEvent('hall_calendar_date_select', { date: dateText, day_tier: dayTier });
});

[calcEventSelect, calcDaySelect, calcSeasonSelect, calcGuestSelect].forEach((sel) => {
  sel?.addEventListener('change', updateDynamicEstimate);
});
calcAddonBoxes.forEach((box) => {
  box.addEventListener('change', updateDynamicEstimate);
});
updateDynamicEstimate();

// 4. Members-Only Sandbox Preview Gate
const memberGate = document.getElementById('member-gate');
const memberContent = document.getElementById('member-portal-content');
const memberForm = document.getElementById('member-passcode-form');
const memberInput = document.getElementById('member-passcode-input');
const memberPreviewBtn = document.getElementById('member-preview-btn');
const memberLockBtn = document.getElementById('member-lock-btn');
const memberError = document.getElementById('member-passcode-error');

function setMemberUnlocked(unlocked) {
  if (!memberGate || !memberContent) return;
  memberGate.hidden = unlocked;
  memberContent.hidden = !unlocked;
  try {
    if (unlocked) sessionStorage.setItem('elks2232_member_preview', '1');
    else sessionStorage.removeItem('elks2232_member_preview');
  } catch {
    // Ignore storage restriction
  }
}

if (memberGate && memberContent) {
  try {
    if (sessionStorage.getItem('elks2232_member_preview') === '1') {
      setMemberUnlocked(true);
    }
  } catch {
    // Ignore
  }

  memberPreviewBtn?.addEventListener('click', () => {
    setMemberUnlocked(true);
    trackEvent('member_preview_unlock', { method: 'preview_button' });
  });

  memberLockBtn?.addEventListener('click', () => {
    setMemberUnlocked(false);
  });

  memberForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!(memberInput instanceof HTMLInputElement)) return;
    if (memberInput.value.trim() === '2232') {
      if (memberError) memberError.hidden = true;
      setMemberUnlocked(true);
      trackEvent('member_preview_unlock', { method: 'passcode' });
    } else if (memberError) {
      memberError.hidden = false;
    }
  });
}

// 5. Privacy-safe CTA & Accordion Event Tracking (active only when GA4 is set)
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  const href = link.getAttribute('href') || '';
  const text = (link.textContent || '').trim().slice(0, 80);
  const pagePath = window.location.pathname;

  if (href.includes('7814283915') || href.includes('manager@Elks2232.org')) {
    trackEvent('hall_rental_contact_click', { link_text: text, page_path: pagePath });
  } else if (href.includes('forms.gle')) {
    trackEvent('dct_apply_click', { link_text: text, page_path: pagePath });
  } else if (href.includes('zeffy.com')) {
    trackEvent('donate_click', { link_text: text, page_path: pagePath });
  }
});

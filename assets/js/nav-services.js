/**
 * nav-services.js
 * القائمة المنسدلة للخدمات في النافبار (Dropdown Menu)
 * تحتوي هذه القائمة على جميع خدمات شركة المنطلق لنقل العفش بجدة.
 */

(function () {
  // قائمة الخدمات المركزية لشركة المنطلق بجدة
  const SITE_SERVICES = [
    {
      name: 'نقل عفش بجدة',
      path: '/furniture-moving-companies-in-jeddah/',
      icon: 'fa-truck-moving',
      desc: 'نقل أثاث متكامل داخل وخارج جدة'
    },
    {
      name: 'شركة نقل عفش بجدة',
      path: '/furniture-moving-company-in-jeddah/',
      icon: 'fa-building',
      desc: 'أفضل شركة متخصصة وموثوقة'
    },
    {
      name: 'عمال نقل عفش بجدة',
      path: '/furniture-moving-workers-in-jeddah/',
      icon: 'fa-users',
      desc: 'عمالة مدربة واحترافية لنقل الأثاث'
    },
    {
      name: 'فك وتركيب الأثاث بجدة',
      path: '/furniture-dismantling-and-assembly-in-jeddah/',
      icon: 'fa-tools',
      desc: 'نجارون متخصصون لفك وتركيب الأثاث'
    },
    {
      name: 'تغليف الأثاث بجدة',
      path: '/furniture-packaging-in-jeddah/',
      icon: 'fa-box-open',
      desc: 'تغليف بحماية فائقة بمواد عالية الجودة'
    },
    {
      name: 'تخزين العفش بجدة',
      path: '/furniture-storage-in-jeddah/',
      icon: 'fa-warehouse',
      desc: 'مستودعات مؤمنة ومجهزة لتخزين العفش'
    },
    {
      name: 'نقل العفش مع التغليف',
      path: '/furniture-moving-with-packing/',
      icon: 'fa-boxes-packing',
      desc: 'خدمة دمج النقل والتغليف الشامل'
    },
    {
      name: 'نقل عفش فلل بجدة',
      path: '/moving-villa-furniture-in-jeddah/',
      icon: 'fa-house-chimney',
      desc: 'نقل أثاث الفلل والقصور بأمان'
    },
    {
      name: 'نقل أثاث مكاتب بجدة',
      path: '/moving-office-furniture-in-jeddah/',
      icon: 'fa-briefcase',
      desc: 'نقل المكاتب والشركات بدون تعطيل'
    },
    {
      name: 'نقل أجهزة كهربائية بجدة',
      path: '/moving-electrical-appliances-in-jeddah/',
      icon: 'fa-plug',
      desc: 'عناية خاصة للأجهزة الكهربائية'
    },
    {
      name: 'نقل وتثبيت مكيفات بجدة',
      path: '/ac-relocation-in-jeddah/',
      icon: 'fa-snowflake',
      desc: 'فك ونقل وتنظيف وتركيب المكيفات'
    },
    {
      name: 'نقل غرف نوم بجدة',
      path: '/bedroom-moving-jeddah/',
      icon: 'fa-bed',
      desc: 'فك ونقل وتغليف غرف النوم'
    },
    {
      name: 'نقل المطابخ بجدة',
      path: '/kitchen-moving-in-jeddah/',
      icon: 'fa-kitchen-set',
      desc: 'فك ونقل وتعديل ورص المطابخ'
    },
    {
      name: 'نقل أثاث الفنادق بجدة',
      path: '/hotel-furniture-moving-in-jeddah/',
      icon: 'fa-hotel',
      desc: 'خدمات نقل وتجهيز أثاث الفنادق'
    },
    {
      name: 'نقل أثاث المستشفيات والعيادات بجدة',
      path: '/hospital-furniture-moving-in-jeddah/',
      icon: 'fa-hospital',
      desc: 'نقل أثاث العيادات والمراكز الطبية على مراحل'
    },
    {
      name: 'نقل أثاث المدارس بجدة',
      path: '/school-furniture-moving-in-jeddah/',
      icon: 'fa-school',
      desc: 'نقل فصول ومعامل ومكتبات المدارس'
    },
    {
      name: 'نقل أثاث المطاعم والكافيهات بجدة',
      path: '/restaurant-furniture-moving-in-jeddah/',
      icon: 'fa-utensils',
      desc: 'نقل صالات ومعدات المطاعم ليلاً'
    },
    {
      name: 'نقل المحلات والمعارض بجدة',
      path: '/shop-showroom-moving-in-jeddah/',
      icon: 'fa-store',
      desc: 'نقل الأرفف والفترينات والبضاعة'
    },
    {
      name: 'نقل عفش سكني بجدة',
      path: '/residential-furniture-moving-in-jeddah/',
      icon: 'fa-home',
      desc: 'نقل أثاث المنازل والشقق السكنية'
    },
    {
      name: 'شركات نقل عفش جدة',
      path: '/furniture-moving-companies-in-jeddah/',
      icon: 'fa-city',
      desc: 'دليل وحساب تكاليف شركات النقل'
    }
  ];

  window.SITE_SERVICES = SITE_SERVICES;

  function initServicesDropdown() {
    setupDesktopDropdown();
    setupMobileDropdown();
  }

  function setupDesktopDropdown() {
    const desktopNav = document.querySelector('header#navbar .hidden.lg\\:flex') ||
      document.querySelector('header .hidden.lg\\:flex') ||
      document.querySelector('.hidden.lg\\:flex');
    if (!desktopNav) return;

    const servicesLink = Array.from(desktopNav.querySelectorAll('a')).find(a => {
      const href = a.getAttribute('href') || '';
      return href.includes('services') || a.textContent.trim() === 'خدماتنا';
    });

    if (!servicesLink) return;

    const currentPath = window.location.pathname;

    const wrapper = document.createElement('div');
    wrapper.className = 'relative inline-block';

    const newServicesLink = document.createElement('a');
    newServicesLink.href = '/services/';
    newServicesLink.className = 'nav-link relative px-4 py-2 font-bold text-slate-700 hover:text-blue-600 transition-all duration-300 flex items-center gap-1.5';
    newServicesLink.innerHTML = `
      <span>خدماتنا</span>
      <i class="fas fa-chevron-down text-[11px] opacity-75 transition-transform duration-300" id="servicesChevron"></i>
      <span class="absolute bottom-0 right-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 rounded-full" id="servicesLine"></span>
    `;

    const dropdownMenu = document.createElement('div');
    dropdownMenu.className = 'absolute right-0 top-full pt-2 opacity-0 invisible transition-all duration-200 transform translate-y-2 z-[999999] pointer-events-none';
    dropdownMenu.style.width = '650px';
    dropdownMenu.style.minWidth = '650px';
    dropdownMenu.style.display = 'none';

    let dropHtml = `
        <div class="bg-white border border-slate-200/90 rounded-2xl shadow-[0_20px_50px_rgba(15,23,42,0.22)] p-4" style="background-color: #ffffff; color: #1e293b;">
          <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-100 px-1">
            <span class="text-xs font-bold text-slate-600 flex items-center gap-2">
              <i class="fas fa-cubes text-blue-600 text-sm"></i>
              خدمات المنطلق لنقل العفش بجدة
            </span>
            <a href="/services/" class="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors bg-blue-50 px-3 py-1 rounded-full hover:bg-blue-100">
              عرض كل الخدمات <i class="fas fa-arrow-left text-[10px]"></i>
            </a>
          </div>

          <div class="grid grid-cols-2 gap-2 max-h-[460px] overflow-y-auto p-1" style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px;">
    `;

    SITE_SERVICES.forEach(service => {
      const folderName = service.path.replace(/^\/|\/$/g, '');
      const isActive = folderName && currentPath.includes(folderName);
      const activeStyle = isActive
        ? 'bg-blue-50 text-blue-700 font-bold border-blue-200 shadow-sm'
        : 'bg-slate-50/70 hover:bg-blue-50/80 text-slate-800 hover:text-blue-600 border-slate-100 hover:border-blue-200';

      dropHtml += `
        <a href="${service.path}" class="flex items-center gap-3 p-2.5 rounded-xl border transition-all duration-200 group/item ${activeStyle}" style="text-decoration: none;">
          <div class="w-9 h-9 rounded-xl bg-blue-100/70 text-blue-600 flex items-center justify-center shrink-0 group-hover/item:bg-blue-600 group-hover/item:text-white transition-all duration-200 border border-blue-200/50 shadow-sm">
            <i class="fas ${service.icon} text-sm"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-xs font-bold leading-tight group-hover/item:text-blue-600 transition-colors flex items-center justify-between">
              <span class="truncate text-slate-800 group-hover/item:text-blue-600">${service.name}</span>
              <i class="fas fa-chevron-left text-[9px] text-blue-500 opacity-0 group-hover/item:opacity-100 transform translate-x-1 group-hover/item:translate-x-0 transition-all"></i>
            </div>
            <p class="text-[11px] text-slate-500 truncate mt-0.5 font-medium leading-normal">${service.desc}</p>
          </div>
        </a>
      `;
    });

    dropHtml += `
          </div>
        </div>
    `;

    dropdownMenu.innerHTML = dropHtml;
    wrapper.appendChild(newServicesLink);
    wrapper.appendChild(dropdownMenu);

    servicesLink.replaceWith(wrapper);

    // Strict state control: ONLY opening when user hovers directly on newServicesLink ("خدماتنا")
    let closeTimer = null;
    let isMenuOpen = false;

    const openMenu = () => {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
      isMenuOpen = true;
      dropdownMenu.style.display = 'block';

      // RAF to ensure transition happens cleanly after display: block
      requestAnimationFrame(() => {
        dropdownMenu.classList.remove('opacity-0', 'invisible', 'translate-y-2', 'pointer-events-none');
        dropdownMenu.classList.add('opacity-100', 'visible', 'translate-y-0', 'pointer-events-auto');
      });

      const chevron = wrapper.querySelector('#servicesChevron');
      const line = wrapper.querySelector('#servicesLine');
      if (chevron) chevron.style.transform = 'rotate(180deg)';
      if (line) line.style.width = '100%';
      newServicesLink.classList.add('text-blue-600');
    };

    const closeMenu = () => {
      closeTimer = setTimeout(() => {
        isMenuOpen = false;
        dropdownMenu.classList.remove('opacity-100', 'visible', 'translate-y-0', 'pointer-events-auto');
        dropdownMenu.classList.add('opacity-0', 'invisible', 'translate-y-2', 'pointer-events-none');

        const chevron = wrapper.querySelector('#servicesChevron');
        const line = wrapper.querySelector('#servicesLine');
        if (chevron) chevron.style.transform = 'rotate(0deg)';
        if (line) line.style.width = '0';
        newServicesLink.classList.remove('text-blue-600');

        setTimeout(() => {
          if (!isMenuOpen) {
            dropdownMenu.style.display = 'none';
          }
        }, 200);
      }, 150);
    };

    // ONLY newServicesLink opens the menu when mouse enters it
    newServicesLink.addEventListener('mouseenter', openMenu);
    newServicesLink.addEventListener('mouseleave', closeMenu);

    // dropdownMenu ONLY maintains open state if it was already opened by hovering the link
    dropdownMenu.addEventListener('mouseenter', () => {
      if (isMenuOpen && closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    });

    dropdownMenu.addEventListener('mouseleave', closeMenu);
  }

  function setupMobileDropdown() {
    const mobileMenu = document.getElementById('mobileMenu');
    if (!mobileMenu) return;

    const mobileServicesLink = Array.from(mobileMenu.querySelectorAll('a')).find(a => {
      const href = a.getAttribute('href') || '';
      return href.includes('services') || a.textContent.trim() === 'خدماتنا';
    });

    if (!mobileServicesLink) return;

    const currentPath = window.location.pathname;

    const container = document.createElement('div');
    container.className = 'w-full';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full nav-link-mobile font-bold text-slate-700 hover:text-blue-600 hover:bg-blue-50 py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-between text-right';
    btn.innerHTML = `
      <span class="flex items-center gap-3">
        <i class="fas fa-cogs text-blue-500 w-5"></i>
        خدماتنا
      </span>
      <i class="fas fa-chevron-down text-xs transition-transform duration-300" id="mobileServicesArrow"></i>
    `;

    let subHtml = `
      <div id="mobileServicesSub" class="max-h-0 overflow-hidden transition-all duration-300 ease-in-out pr-4 pl-1 space-y-1 my-1">
    `;

    SITE_SERVICES.forEach(service => {
      const folderName = service.path.replace(/^\/|\/$/g, '');
      const isActive = folderName && currentPath.includes(folderName);
      const activeStyle = isActive
        ? 'bg-blue-50 text-blue-600 font-bold'
        : 'text-slate-700 hover:bg-slate-50 hover:text-blue-600';

      subHtml += `
        <a href="${service.path}" class="flex items-center gap-2.5 py-2 px-3 rounded-lg text-xs font-medium transition-all ${activeStyle}">
          <i class="fas ${service.icon} text-blue-500 text-xs w-4 text-center"></i>
          <span>${service.name}</span>
        </a>
      `;
    });

    subHtml += `
        <a href="/services/" class="flex items-center justify-between py-2.5 px-3 rounded-lg text-xs font-bold text-blue-600 bg-blue-50 mt-1">
          <span>عرض جميع الخدمات</span>
          <i class="fas fa-arrow-left text-[10px]"></i>
        </a>
      </div>
    `;

    container.appendChild(btn);
    container.insertAdjacentHTML('beforeend', subHtml);

    mobileServicesLink.replaceWith(container);

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const sub = document.getElementById('mobileServicesSub');
      const arrow = document.getElementById('mobileServicesArrow');
      if (!sub || !arrow) return;

      if (sub.classList.contains('max-h-0')) {
        sub.classList.remove('max-h-0');
        sub.classList.add('max-h-[800px]');
        arrow.classList.add('rotate-180');
      } else {
        sub.classList.add('max-h-0');
        sub.classList.remove('max-h-[800px]');
        arrow.classList.remove('rotate-180');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initServicesDropdown);
  } else {
    initServicesDropdown();
  }
})();

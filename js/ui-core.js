(function (global) {
  'use strict';

  const FLASH_TOAST_KEY = 'jamb_prototype_flash_toast';

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // =========================================================================
  // 1. PrimeNG Aura-Styled Toast Notification System
  // =========================================================================
  let toastContainer = null;

  function ensureToastContainer() {
    if (toastContainer && document.body && document.body.contains(toastContainer)) {
      return toastContainer;
    }
    const existing = document.getElementById('jambToastContainer');
    if (existing) {
      toastContainer = existing;
      return toastContainer;
    }
    toastContainer = document.createElement('div');
    toastContainer.id = 'jambToastContainer';
    toastContainer.setAttribute('aria-live', 'polite');
    toastContainer.setAttribute('aria-atomic', 'false');
    toastContainer.className =
      'fixed top-5 right-5 z-[100] flex flex-col gap-2.5 w-[25rem] max-w-[calc(100vw-2rem)] pointer-events-none';
    if (document.body) {
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  function getToastSeverityConfig(severity) {
    switch (String(severity || 'info').toLowerCase()) {
      case 'success':
        return {
          cardClass: 'bg-emerald-50/95 border-emerald-200 text-emerald-900',
          iconClass: 'text-emerald-600',
          summaryClass: 'text-emerald-950',
          detailClass: 'text-emerald-800',
          closeClass: 'text-emerald-600/70 hover:text-emerald-900 hover:bg-emerald-100/80',
          iconPath: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
        };
      case 'error':
        return {
          cardClass: 'bg-rose-50/95 border-rose-200 text-rose-900',
          iconClass: 'text-rose-600',
          summaryClass: 'text-rose-950',
          detailClass: 'text-rose-800',
          closeClass: 'text-rose-600/70 hover:text-rose-900 hover:bg-rose-100/80',
          iconPath: 'M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z',
        };
      case 'warn':
      case 'warning':
        return {
          cardClass: 'bg-amber-50/95 border-amber-200 text-amber-900',
          iconClass: 'text-amber-600',
          summaryClass: 'text-amber-950',
          detailClass: 'text-amber-800',
          closeClass: 'text-amber-600/70 hover:text-amber-900 hover:bg-amber-100/80',
          iconPath: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z',
        };
      case 'info':
      default:
        return {
          cardClass: 'bg-sky-50/95 border-sky-200 text-sky-900',
          iconClass: 'text-sky-600',
          summaryClass: 'text-sky-950',
          detailClass: 'text-sky-800',
          closeClass: 'text-sky-600/70 hover:text-sky-900 hover:bg-sky-100/80',
          iconPath: 'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z',
        };
    }
  }

  function removeToastElement(toastEl) {
    if (!toastEl || toastEl.dataset.removing === '1') return;
    toastEl.dataset.removing = '1';
    toastEl.classList.add('toast-leave');
    setTimeout(() => {
      if (toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
    }, 230);
  }

  const toast = {
    add: function (opts) {
      if (!opts || typeof document === 'undefined') return null;
      const container = ensureToastContainer();
      const severity = opts.severity || 'info';
      const summary = opts.summary || '';
      const detail = opts.detail || '';
      const life = typeof opts.life === 'number' ? opts.life : 3500;
      const cfg = getToastSeverityConfig(severity);

      const card = document.createElement('div');
      card.setAttribute('role', 'alert');
      card.className =
        'pointer-events-auto toast-enter backdrop-blur-md border rounded-xl shadow-lg p-3.5 flex items-start gap-3 transition-all ' +
        cfg.cardClass;

      card.innerHTML =
        '<svg class="size-5 shrink-0 mt-0.5 ' +
        cfg.iconClass +
        '" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="' +
        cfg.iconPath +
        '" />' +
        '</svg>' +
        '<div class="flex-1 min-w-0">' +
        (summary
          ? '<div class="text-xs font-bold leading-snug ' +
            cfg.summaryClass +
            '">' +
            escapeHtml(summary) +
            '</div>'
          : '') +
        (detail
          ? '<div class="text-xs leading-relaxed mt-0.5 ' +
            cfg.detailClass +
            '">' +
            escapeHtml(detail) +
            '</div>'
          : '') +
        '</div>' +
        '<button type="button" class="toast-close-btn shrink-0 size-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer ' +
        cfg.closeClass +
        '" aria-label="Close notification">' +
        '<svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">' +
        '<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />' +
        '</svg>' +
        '</button>';

      let dismissTimer = null;
      const closeBtn = card.querySelector('.toast-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          if (dismissTimer) clearTimeout(dismissTimer);
          removeToastElement(card);
        });
      }

      container.appendChild(card);

      if (life > 0) {
        dismissTimer = setTimeout(function () {
          removeToastElement(card);
        }, life);
      }

      return card;
    },

    flash: function (opts) {
      try {
        global.sessionStorage.setItem(FLASH_TOAST_KEY, JSON.stringify(opts || {}));
      } catch (_) {
        // Ignore storage errors
      }
    },

    consumeFlash: function () {
      try {
        const raw = global.sessionStorage.getItem(FLASH_TOAST_KEY);
        if (!raw) return;
        global.sessionStorage.removeItem(FLASH_TOAST_KEY);
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.summary || parsed.detail)) {
          toast.add(parsed);
        }
      } catch (_) {
        // Ignore storage/parse errors
      }
    },
  };

  // =========================================================================
  // 2. Page Loader (mirrors app-loader / LoaderService)
  // =========================================================================
  const loader = {
    initInitialLoader: function (delayMs) {
      const delay = typeof delayMs === 'number' ? delayMs : 950;
      const el = document.getElementById('pageLoader');
      if (!el) return;
      setTimeout(function () {
        el.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(function () {
          el.classList.add('hidden');
        }, 500);
      }, delay);
    },

    show: function (msg) {
      const el = document.getElementById('pageLoader');
      if (!el) return;
      const msgEl = el.querySelector('[data-loader-message]');
      if (msgEl && msg) {
        msgEl.textContent = msg;
      }
      el.classList.remove('hidden', 'opacity-0', 'pointer-events-none');
    },

    hide: function () {
      const el = document.getElementById('pageLoader');
      if (!el) return;
      el.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(function () {
        el.classList.add('hidden');
      }, 350);
    },
  };

  // =========================================================================
  // 3. DisableAutofill (mirrors DisableAutofill directive)
  // =========================================================================
  function initDisableAutofill(root) {
    const scope = root || document;
    const fields = scope.querySelectorAll('input[data-disable-autofill], textarea[data-disable-autofill]');
    fields.forEach(function (el) {
      if (el.dataset.autofillBound === '1') return;
      el.dataset.autofillBound = '1';
      el.setAttribute('data-lpignore', 'true');
      el.setAttribute('data-1p-ignore', 'true');
      el.setAttribute('data-bwignore', 'true');

      if (!el.value && !el.disabled) {
        el.readOnly = true;
      }

      const unlock = function () {
        if (el.readOnly) {
          el.readOnly = false;
        }
      };

      const relockIfEmpty = function () {
        if (!el.value && !el.disabled) {
          el.readOnly = true;
        }
      };

      el.addEventListener('pointerdown', unlock);
      el.addEventListener('keydown', unlock);
      el.addEventListener('focus', unlock);
      el.addEventListener('blur', relockIfEmpty);
    });
  }

  // =========================================================================
  // 4. Floating Body-Anchored Popover Manager (mirrors PrimeNG <p-popover>)
  // =========================================================================
  let activePopover = null; // { triggerEl, panelEl, onClose }
  let popoverGlobalBound = false;

  function positionPopover(triggerEl, panelEl, options) {
    const gap = options && typeof options.gap === 'number' ? options.gap : 10;
    const triggerRect = triggerEl.getBoundingClientRect();

    // Ensure measurable while hidden offscreen
    panelEl.style.visibility = 'hidden';
    panelEl.classList.remove('hidden');

    const panelWidth = panelEl.offsetWidth || 224;
    const panelHeight = panelEl.offsetHeight || 160;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = triggerRect.right - panelWidth;
    if (left < 8) left = Math.max(8, triggerRect.left);
    if (left + panelWidth > vw - 8) left = Math.max(8, vw - panelWidth - 8);

    const spaceBelow = vh - triggerRect.bottom - gap;
    const spaceAbove = triggerRect.top - gap;
    let placement = 'bottom';
    let top = triggerRect.bottom + gap;

    if (spaceBelow < panelHeight && spaceAbove > spaceBelow) {
      placement = 'top';
      top = Math.max(8, triggerRect.top - gap - panelHeight);
    } else if (top + panelHeight > vh - 8) {
      top = Math.max(8, vh - panelHeight - 8);
    }

    panelEl.classList.remove('popover-placement-bottom', 'popover-placement-top');
    panelEl.classList.add(placement === 'top' ? 'popover-placement-top' : 'popover-placement-bottom');

    panelEl.style.left = Math.round(left) + 'px';
    panelEl.style.top = Math.round(top) + 'px';
    panelEl.style.visibility = 'visible';
  }

  function bindPopoverGlobalListeners() {
    if (popoverGlobalBound || typeof document === 'undefined') return;
    popoverGlobalBound = true;

    document.addEventListener('click', function (e) {
      if (!activePopover) return;
      const t = e.target;
      if (activePopover.panelEl.contains(t) || activePopover.triggerEl.contains(t)) {
        return;
      }
      popover.closeAll();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activePopover) {
        popover.closeAll();
      }
    });

    window.addEventListener(
      'resize',
      function () {
        if (activePopover) popover.closeAll();
      },
      { passive: true }
    );

    window.addEventListener(
      'scroll',
      function (e) {
        if (!activePopover) return;
        if (e.target && activePopover.panelEl.contains(e.target)) return;
        popover.closeAll();
      },
      true
    );
  }

  const popover = {
    open: function (triggerEl, panelEl, options) {
      if (!triggerEl || !panelEl) return;
      bindPopoverGlobalListeners();

      if (activePopover && activePopover.panelEl !== panelEl) {
        popover.closeAll();
      }

      if (panelEl.parentElement !== document.body) {
        document.body.appendChild(panelEl);
      }

      panelEl.classList.add('popover-panel');
      if (options && options.noArrow) {
        panelEl.classList.remove('popover-arrow');
      } else {
        panelEl.classList.add('popover-arrow');
      }

      positionPopover(triggerEl, panelEl, options);
      activePopover = {
        triggerEl: triggerEl,
        panelEl: panelEl,
        onClose: options && options.onClose ? options.onClose : null,
      };
    },

    toggle: function (triggerEl, panelEl, options) {
      if (!triggerEl || !panelEl) return;
      const isCurrentlyOpen =
        activePopover && activePopover.panelEl === panelEl && !panelEl.classList.contains('hidden');
      if (isCurrentlyOpen) {
        popover.closeAll();
      } else {
        popover.open(triggerEl, panelEl, options);
      }
    },

    closeAll: function () {
      if (!activePopover) return;
      const current = activePopover;
      activePopover = null;
      current.panelEl.classList.add('hidden');
      if (typeof current.onClose === 'function') {
        current.onClose();
      }
    },
  };

  // =========================================================================
  // 5. Custom Table Paginator (exact port of table-paginator.ts)
  // =========================================================================
  let paginatorInstanceCounter = 0;

  function computePageItems(currentPage, pageCount) {
    if (pageCount === 0) return [];
    const makePage = function (label) {
      return { type: 'page', key: 'page-' + label, label: label, pageIndex: label - 1 };
    };
    if (pageCount <= 7) {
      return Array.from({ length: pageCount }, function (_, idx) {
        return makePage(idx + 1);
      });
    }
    const current1 = currentPage + 1;
    if (current1 <= 4) {
      return [
        makePage(1),
        makePage(2),
        makePage(3),
        makePage(4),
        makePage(5),
        { type: 'ellipsis', key: 'ellipsis-right' },
        makePage(pageCount),
      ];
    }
    if (current1 >= pageCount - 3) {
      return [
        makePage(1),
        { type: 'ellipsis', key: 'ellipsis-left' },
        makePage(pageCount - 4),
        makePage(pageCount - 3),
        makePage(pageCount - 2),
        makePage(pageCount - 1),
        makePage(pageCount),
      ];
    }
    return [
      makePage(1),
      { type: 'ellipsis', key: 'ellipsis-left' },
      makePage(current1 - 1),
      makePage(current1),
      makePage(current1 + 1),
      { type: 'ellipsis', key: 'ellipsis-right' },
      makePage(pageCount),
    ];
  }

  function renderTablePaginator(containerEl, opts) {
    if (!containerEl) return;

    const safeRows = Math.max(1, Number(opts.rows) || 20);
    const safeTotal = Math.max(0, Number(opts.totalRecords) || 0);
    const pageCount = safeTotal === 0 ? 0 : Math.ceil(safeTotal / safeRows);
    const rawPage = pageCount === 0 ? 0 : Math.floor(Math.max(0, Number(opts.first) || 0) / safeRows);
    const currentPage = pageCount === 0 ? 0 : Math.min(rawPage, pageCount - 1);
    const displayFirst = safeTotal === 0 ? 0 : currentPage * safeRows + 1;
    const displayLast = safeTotal === 0 ? 0 : Math.min((currentPage + 1) * safeRows, safeTotal);
    const isFirstPage = pageCount === 0 || currentPage <= 0;
    const isLastPage = pageCount === 0 || currentPage >= pageCount - 1;
    const entityLabel = opts.entityLabel || 'items';
    const rawOptions = Array.isArray(opts.rowsPerPageOptions) ? opts.rowsPerPageOptions : [];
    const availableRowsOptions =
      rawOptions.length === 0
        ? []
        : Array.from(new Set(rawOptions.concat([safeRows]).filter(function (n) { return n > 0; }))).sort(function (a, b) {
            return a - b;
          });

    if (!containerEl.dataset.paginatorSelectId) {
      containerEl.dataset.paginatorSelectId = 'table-paginator-rows-' + ++paginatorInstanceCounter;
    }
    const selectId = containerEl.dataset.paginatorSelectId;
    const pageItems = computePageItems(currentPage, pageCount);

    let html =
      '<div class="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 bg-white px-5 py-3.5 text-xs">' +
      '<div class="flex flex-wrap items-center gap-3 text-gray-600">' +
      '<p class="m-0">Showing <span class="font-bold text-gray-900">' +
      displayFirst +
      '</span> to <span class="font-bold text-gray-900">' +
      displayLast +
      '</span> of <span class="font-bold text-gray-900">' +
      safeTotal +
      '</span> ' +
      escapeHtml(entityLabel) +
      '</p>';

    if (availableRowsOptions.length > 0) {
      html +=
        '<div class="flex items-center gap-2 sm:pl-3 sm:border-l sm:border-gray-200">' +
        '<label for="' +
        selectId +
        '" class="text-xs text-gray-500 whitespace-nowrap">Rows</label>' +
        '<select id="' +
        selectId +
        '" ' +
        (safeTotal === 0 ? 'disabled' : '') +
        ' aria-label="Rows per page" class="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:border-gray-300 focus:outline-none focus:border-jamb focus:ring-2 focus:ring-jamb/15 cursor-pointer disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed">';

      availableRowsOptions.forEach(function (option) {
        html +=
          '<option value="' +
          option +
          '"' +
          (option === safeRows ? ' selected' : '') +
          '>' +
          option +
          '</option>';
      });

      html += '</select></div>';
    }

    html += '</div>';

    html += '<nav aria-label="Pagination" class="flex items-center gap-1.5 flex-wrap">';
    html +=
      '<button type="button" data-page-nav="prev" ' +
      (isFirstPage ? 'disabled' : '') +
      ' aria-label="Previous page" class="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-jamb/25 focus-visible:border-jamb ' +
      (isFirstPage
        ? 'border-gray-200/80 bg-white text-gray-300 cursor-not-allowed'
        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900 cursor-pointer') +
      '">' +
      '<svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />' +
      '</svg>' +
      '<span>Previous</span>' +
      '</button>';

    if (pageItems.length > 0) {
      html += '<div class="flex items-center gap-1">';
      pageItems.forEach(function (item) {
        if (item.type === 'page') {
          const isActive = item.pageIndex === currentPage;
          html +=
            '<button type="button" data-page-index="' +
            item.pageIndex +
            '" aria-label="Page ' +
            item.label +
            '" ' +
            (isActive ? 'aria-current="page"' : '') +
            ' class="min-w-8 h-8 px-2.5 rounded-lg text-xs inline-flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-jamb/25 ' +
            (isActive
              ? 'bg-jamb text-white font-semibold shadow-xs cursor-default'
              : 'bg-transparent text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900 cursor-pointer') +
            '">' +
            item.label +
            '</button>';
        } else {
          html +=
            '<span aria-hidden="true" class="min-w-7 h-8 px-1 text-xs font-medium text-gray-400 inline-flex items-center justify-center select-none">...</span>';
        }
      });
      html += '</div>';
    }

    html +=
      '<button type="button" data-page-nav="next" ' +
      (isLastPage ? 'disabled' : '') +
      ' aria-label="Next page" class="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-jamb/25 focus-visible:border-jamb ' +
      (isLastPage
        ? 'border-gray-200/80 bg-white text-gray-300 cursor-not-allowed'
        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:text-gray-900 cursor-pointer') +
      '">' +
      '<span>Next</span>' +
      '<svg class="size-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />' +
      '</svg>' +
      '</button>';

    html += '</nav></div>';
    containerEl.innerHTML = html;

    const emitPage = function (nextPage, nextRows, nextPageCount) {
      if (typeof opts.onPageChange === 'function') {
        opts.onPageChange({
          page: nextPage,
          first: nextPage * nextRows,
          rows: nextRows,
          pageCount: nextPageCount,
        });
      }
    };

    const prevBtn = containerEl.querySelector('[data-page-nav="prev"]');
    if (prevBtn && !isFirstPage) {
      prevBtn.addEventListener('click', function () {
        emitPage(currentPage - 1, safeRows, pageCount);
      });
    }

    const nextBtn = containerEl.querySelector('[data-page-nav="next"]');
    if (nextBtn && !isLastPage) {
      nextBtn.addEventListener('click', function () {
        emitPage(currentPage + 1, safeRows, pageCount);
      });
    }

    containerEl.querySelectorAll('[data-page-index]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = Number(btn.getAttribute('data-page-index'));
        if (!Number.isFinite(target) || target === currentPage || target < 0 || target >= pageCount) {
          return;
        }
        emitPage(target, safeRows, pageCount);
      });
    });

    const rowsSelect = containerEl.querySelector('#' + selectId);
    if (rowsSelect) {
      rowsSelect.addEventListener('change', function (e) {
        const nextRows = Number(e.target.value);
        if (!Number.isFinite(nextRows) || nextRows <= 0 || nextRows === safeRows) return;
        const nextPageCount = safeTotal === 0 ? 0 : Math.ceil(safeTotal / nextRows);
        const currentItemStart = currentPage * safeRows;
        const nextPage =
          nextPageCount === 0 ? 0 : Math.min(Math.floor(currentItemStart / nextRows), nextPageCount - 1);
        emitPage(nextPage, nextRows, nextPageCount);
      });
    }
  }

  // =========================================================================
  // 6. Formatting & Parsing Helpers (exact ports from list.ts & details.ts)
  // =========================================================================
  function formatSchedule(startDate) {
    if (!startDate) return 'Not scheduled';
    try {
      const date = new Date(startDate);
      if (isNaN(date.getTime())) return String(startDate);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (_) {
      return String(startDate);
    }
  }

  function formatEventTime(occurAt) {
    if (!occurAt) return 'Just now';
    try {
      const date = new Date(occurAt);
      if (isNaN(date.getTime())) return String(occurAt);
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch (_) {
      return String(occurAt);
    }
  }

  function formatSessionMeta(exam, fallbackDate) {
    const examStartStr = (exam && (exam.start_date || (exam.overview && exam.overview.start_date))) || '';
    const dateStr = examStartStr || fallbackDate || '';

    let dateLabel = '';
    let parsedStart = null;

    if (dateStr) {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        parsedStart = d;
        dateLabel = d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
      } else {
        dateLabel = String(dateStr);
      }
    }

    const duration = exam && (exam.duration !== undefined ? exam.duration : exam.overview && exam.overview.duration);
    const durationText =
      typeof duration === 'number' && duration > 0
        ? duration + ' ' + (duration === 1 ? 'Minute' : 'Minutes')
        : '';

    let timeRange = '';
    if (examStartStr && parsedStart) {
      const examEndStr = exam && (exam.end_date || (exam.overview && exam.overview.end_date));
      let parsedEnd = null;
      if (examEndStr) {
        const endCandidate = new Date(examEndStr);
        if (!isNaN(endCandidate.getTime())) {
          parsedEnd = endCandidate;
        }
      }
      if (!parsedEnd && typeof duration === 'number' && duration > 0) {
        parsedEnd = new Date(parsedStart.getTime() + duration * 60000);
      }
      if (parsedEnd) {
        const formatClock = function (dt) {
          return dt.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          });
        };
        timeRange = '(' + formatClock(parsedStart) + ' - ' + formatClock(parsedEnd) + ')';
      }
    }

    const durationSegment = [durationText, timeRange].filter(Boolean).join(' ');
    return [dateLabel, durationSegment].filter(Boolean).join(' • ');
  }

  function formatSeatNumber(seatNo) {
    if (seatNo === null || seatNo === undefined) return '';
    const trimmed = String(seatNo).trim();
    if (!trimmed) return '';
    return /^\d+$/.test(trimmed) ? trimmed.padStart(3, '0') : trimmed;
  }

  function formatSubjectName(name) {
    const trimmed = String(name || '').trim();
    if (!trimmed) return '';
    const normalized = trimmed === trimmed.toUpperCase() ? trimmed.toLowerCase() : trimmed;
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  function parseTechnicalReport(report) {
    if (!report || !String(report).trim()) {
      return { title: '', body: 'No technical report provided.' };
    }
    const text = String(report);
    const separatorMatch = /\r?\n\r?\n/.exec(text);
    if (!separatorMatch) {
      return { title: '', body: text };
    }
    const title = text.slice(0, separatorMatch.index).trim();
    const body = text.slice(separatorMatch.index + separatorMatch[0].length);
    return { title: title, body: body };
  }

  function parseTechnicalIssue(issue, fallbackTitle) {
    const fallback = fallbackTitle || '';
    const trimmed = String(issue || '').trim();
    if (!trimmed) {
      return { title: fallback, details: '' };
    }
    const spacedDashIndex = trimmed.indexOf(' - ');
    if (spacedDashIndex !== -1) {
      const title = trimmed.slice(0, spacedDashIndex).trim() || fallback;
      const details = trimmed.slice(spacedDashIndex + 3).trim();
      return { title: title, details: details };
    }
    const dashIndex = trimmed.indexOf('-');
    if (dashIndex !== -1) {
      const title = trimmed.slice(0, dashIndex).trim() || fallback;
      const details = trimmed.slice(dashIndex + 1).trim();
      return { title: title, details: details };
    }
    return { title: trimmed, details: '' };
  }

  function getServerConfig(server) {
    switch (String(server || '').toUpperCase()) {
      case 'MTN':
        return {
          name: 'MTN Server',
          sub: 'Server 1',
          dotClass: 'bg-amber-400 ring-amber-100',
        };
      case 'GLO':
        return {
          name: 'GLO Server',
          sub: 'Server 2',
          dotClass: 'bg-emerald-500 ring-emerald-100',
        };
      case 'AIRTEL':
        return {
          name: 'AIRTEL Server',
          sub: 'Server 3',
          dotClass: 'bg-rose-500 ring-rose-100',
        };
      case 'OTHER':
        return {
          name: 'OTHER',
          sub: 'Custom IP / Host',
          dotClass: 'bg-slate-400 ring-slate-100',
        };
      default:
        return {
          name: server + ' Server',
          sub: 'Network Gateway',
          dotClass: 'bg-sky-400 ring-sky-100',
        };
    }
  }

  global.JambUI = {
    toast: toast,
    loader: loader,
    initDisableAutofill: initDisableAutofill,
    popover: popover,
    renderTablePaginator: renderTablePaginator,
    computePageItems: computePageItems,
    escapeHtml: escapeHtml,
    formatSchedule: formatSchedule,
    formatEventTime: formatEventTime,
    formatSessionMeta: formatSessionMeta,
    formatSeatNumber: formatSeatNumber,
    formatSubjectName: formatSubjectName,
    parseTechnicalReport: parseTechnicalReport,
    parseTechnicalIssue: parseTechnicalIssue,
    getServerConfig: getServerConfig,
  };
})(typeof window !== 'undefined' ? window : globalThis);

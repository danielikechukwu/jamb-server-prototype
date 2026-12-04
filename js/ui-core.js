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
    toastContainer.className = 'p-toast p-component p-toast-top-right';
    if (document.body) {
      document.body.appendChild(toastContainer);
    }
    return toastContainer;
  }

  const TOAST_CLOSE_ICON_PATH =
    'M14.4199 4.51962C14.7128 4.22696 15.1876 4.22685 15.4805 4.51962C15.7731 4.81246 15.7731 5.28732 15.4805 5.58016L11.0606 10L15.4805 14.4199C15.773 14.7129 15.7732 15.1877 15.4805 15.4805C15.1877 15.7732 14.7128 15.773 14.4199 15.4805L10 11.0606L5.58014 15.4805C5.2873 15.7731 4.81245 15.7731 4.5196 15.4805C4.22682 15.1876 4.22692 14.7128 4.5196 14.4199L8.93949 10L4.5196 5.58016C4.22676 5.28727 4.22673 4.8125 4.5196 4.51962C4.81248 4.22677 5.28726 4.22678 5.58014 4.51962L10 8.93951L14.4199 4.51962Z';

  function getToastSeverityConfig(severity) {
    switch (String(severity || 'info').toLowerCase()) {
      case 'success':
        return {
          severityClass: 'p-toast-message-success',
          iconPath:
            'M17.4697 3.96973C17.7626 3.67684 18.2373 3.67684 18.5302 3.96973C18.8231 4.26262 18.8231 4.73738 18.5302 5.03028L7.53022 16.0303C7.23732 16.3232 6.76256 16.3232 6.46967 16.0303L1.46967 11.0303C1.17678 10.7374 1.17678 10.2626 1.46967 9.96973C1.76256 9.67684 2.23732 9.67684 2.53022 9.96973L6.99994 14.4395L17.4697 3.96973Z',
        };
      case 'error':
        return {
          severityClass: 'p-toast-message-error',
          iconPath:
            'M10 1C14.9706 1 19 5.02944 19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1ZM10 2.5C5.85786 2.5 2.5 5.85786 2.5 10C2.5 14.1421 5.85786 17.5 10 17.5C14.1421 17.5 17.5 14.1421 17.5 10C17.5 5.85786 14.1421 2.5 10 2.5ZM12.4697 6.46973C12.7626 6.17683 13.2374 6.17683 13.5303 6.46973C13.8232 6.76262 13.8232 7.23738 13.5303 7.53027L11.0605 10L13.5303 12.4697C13.8232 12.7626 13.8232 13.2374 13.5303 13.5303C13.2374 13.8232 12.7626 13.8232 12.4697 13.5303L10 11.0605L7.53027 13.5303C7.23738 13.8232 6.76262 13.8232 6.46973 13.5303C6.17683 13.2374 6.17683 12.7626 6.46973 12.4697L8.93945 10L6.46973 7.53027C6.17683 7.23738 6.17683 6.76262 6.46973 6.46973C6.76262 6.17683 7.23738 6.17683 7.53027 6.46973L10 8.93945L12.4697 6.46973Z',
        };
      case 'warn':
      case 'warning':
        return {
          severityClass: 'p-toast-message-warn',
          iconPath:
            'M10 2.25C10.2691 2.25005 10.5179 2.39429 10.6514 2.62793L18.6514 16.6279C18.7839 16.8599 18.7825 17.1448 18.6485 17.376C18.5143 17.6072 18.2673 17.75 18 17.75H2C1.73266 17.75 1.48576 17.6072 1.35156 17.376C1.21753 17.1448 1.21609 16.86 1.34863 16.6279L9.34864 2.62793C9.48218 2.39428 9.73089 2.25 10 2.25ZM3.29297 16.25H16.7071L10 4.51172L3.29297 16.25ZM10 13.25C10.4142 13.2501 10.75 13.5858 10.75 14V14.5C10.75 14.9142 10.4142 15.2499 10 15.25C9.5858 15.25 9.25001 14.9142 9.25001 14.5V14C9.25001 13.5858 9.5858 13.25 10 13.25ZM10 7.25C10.4142 7.25007 10.75 7.58583 10.75 8V11.5C10.75 11.9142 10.4142 12.2499 10 12.25C9.5858 12.25 9.25001 11.9142 9.25001 11.5V8C9.25001 7.58579 9.5858 7.25 10 7.25Z',
        };
      case 'info':
      default:
        return {
          severityClass: 'p-toast-message-info',
          iconPath:
            'M10 1C14.9706 1 19 5.02944 19 10C19 14.9706 14.9706 19 10 19C5.02944 19 1 14.9706 1 10C1 5.02944 5.02944 1 10 1ZM10 2.5C5.85786 2.5 2.5 5.85786 2.5 10C2.5 14.1421 5.85786 17.5 10 17.5C14.1421 17.5 17.5 14.1421 17.5 10C17.5 5.85786 14.1421 2.5 10 2.5ZM10 8.25C10.4142 8.25 10.75 8.58579 10.75 9V14C10.75 14.4142 10.4142 14.75 10 14.75C9.58579 14.75 9.25 14.4142 9.25 14V9C9.25 8.58579 9.58579 8.25 10 8.25ZM10 5.25C10.4142 5.25 10.75 5.58579 10.75 6V6.5C10.75 6.91421 10.4142 7.25 10 7.25C9.58579 7.25 9.25 6.91421 9.25 6.5V6C9.25 5.58579 9.58579 5.25 10 5.25Z',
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
      card.setAttribute('aria-live', 'assertive');
      card.setAttribute('aria-atomic', 'true');
      card.className = 'p-toast-message toast-enter ' + cfg.severityClass;

      card.innerHTML =
        '<div class="p-toast-message-content">' +
        '<svg class="p-toast-message-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
        '<path d="' +
        cfg.iconPath +
        '" fill="currentColor" />' +
        '</svg>' +
        '<div class="p-toast-message-text">' +
        (summary
          ? '<div class="p-toast-summary">' + escapeHtml(summary) + '</div>'
          : '') +
        (detail
          ? '<div class="p-toast-detail">' + escapeHtml(detail) + '</div>'
          : '') +
        '</div>' +
        '<button type="button" class="p-toast-close-button toast-close-btn" aria-label="Close">' +
        '<svg class="p-toast-close-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
        '<path d="' +
        TOAST_CLOSE_ICON_PATH +
        '" fill="currentColor" />' +
        '</svg>' +
        '</button>' +
        '</div>';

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

    let parsedStart = null;

    if (dateStr) {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        parsedStart = d;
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

    return [durationText, timeRange].filter(Boolean).join(' ');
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
      case 'AIRTEL':
        return {
          name: 'AIRTEL Server',
          sub: 'Server 2',
          dotClass: 'bg-rose-500 ring-rose-100',
        };
      case 'GLO':
        return {
          name: 'GLO Server',
          sub: 'Server 3',
          dotClass: 'bg-emerald-500 ring-emerald-100',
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

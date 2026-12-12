(function (global) {
  'use strict';

  const STORAGE_KEY = 'jamb_prototype_store_v8';

  function isoTodayAt(hour, minute, dayOffset) {
    const d = new Date();
    d.setDate(d.getDate() + (dayOffset || 0));
    d.setHours(hour, minute, 0, 0);
    return d.toISOString();
  }

  const FIRST_NAMES_M = [
    'Emmanuel Obinna',
    'Tunde Victor',
    'Chidiebere Jude',
    'Musa Sani',
    'Kabir Abubakar',
    'Kelechi Patrick',
    'Ibrahim Lawal',
    'Samuel Oluwaseun',
    'Chinedu Kenneth',
    'Abdulrahman Yakubu',
    'Damilare Ayodeji',
    'Uchechukwu Kingsley',
    'Babatunde Femi',
    'Nnamdi Collins',
    'Sadiq Mohammed',
    'Oluwatobi Isaac',
    'Peter Terrence',
    'Daniel Etim',
  ];

  const FIRST_NAMES_F = [
    'Aisha Mohammed',
    'Fatima Zahra',
    'Blessing Ngozi',
    'Damilola Esther',
    'Zainab Bello',
    'Chiamaka Grace',
    'Hauwa Ibrahim',
    'Temitope Deborah',
    'Nkechi Joy',
    'Amina Suleiman',
    'Folake Janet',
    'Onyinyechi Faith',
    'Maryam Abubakar',
    'Iniobong Victoria',
    'Adesuwa Precious',
    'Halima Abdullahi',
    'Chisom Ruth',
  ];

  const SUBJECT_COMBOS = [
    ['Use of English', 'Biology', 'Chemistry', 'Physics'],
    ['Use of English', 'Mathematics', 'Physics', 'Chemistry'],
    ['Use of English', 'Government', 'Literature in English', 'CRS'],
    ['Use of English', 'Mathematics', 'Economics', 'Commerce'],
  ];

  const REG_SUFFIXES = ['AB', 'EF', 'GH', 'KL', 'MN', 'OP', 'QR', 'ST', 'UV', 'WX', 'YZ', 'CD'];

  function buildCandidateRoster(exam) {
    const count = 35;
    const examStatus = String(exam.status || 'NOT_STARTED').toUpperCase();
    const durationLimit = exam.duration || 120;
    const seedOffset = Array.from(String(exam.id || 'exam-1')).reduce(function (acc, ch) {
      return acc + ch.charCodeAt(0);
    }, 0);

    const roster = [];
    for (let i = 0; i < count; i++) {
      const idx = i + 1;
      const isFemale = i % 2 === 1;
      const nameIdx = Math.floor(i / 2) + seedOffset;
      const name = isFemale
        ? FIRST_NAMES_F[nameIdx % FIRST_NAMES_F.length]
        : FIRST_NAMES_M[nameIdx % FIRST_NAMES_M.length];

      const regBase = 202630000000 + ((seedOffset * 7919 + idx * 104729) % 69999999);
      const regSuffix = REG_SUFFIXES[(i + seedOffset) % REG_SUFFIXES.length];
      const loginField = String(regBase) + regSuffix;
      const seatNo = String(idx).padStart(3, '0');
      const combo = SUBJECT_COMBOS[(i + seedOffset) % SUBJECT_COMBOS.length];
      const ipLastOctet = 100 + idx;
      const initialIp = '192.168.1.' + ipLastOctet;

      let status = 'STARTED';
      let online = true;
      let durationMins = 45 + ((i * 7) % 45);
      let loginTimes = [isoTodayAt(7, 30 + (i % 15), 0)];
      let ipSwaps = [];
      let ipAddressHistory = null;
      let currentIp = initialIp;
      let isRescheduled = false;
      let hasMalpractice = false;
      let suspended = false;

      if (examStatus === 'NOT_STARTED' || examStatus === 'LAUNCHED' || examStatus === 'LAUNCH') {
        status = examStatus === 'NOT_STARTED' ? 'NOT_STARTED' : i < 12 ? 'NOT_STARTED' : 'NOT_STARTED';
        online = examStatus !== 'NOT_STARTED' && i % 3 !== 0;
        durationMins = 0;
        loginTimes = online ? [isoTodayAt(8, 10 + (i % 20), 0)] : [];
      } else if (examStatus === 'ENDED') {
        status = i === 14 ? 'NOT_STARTED' : 'ENDED';
        online = false;
        durationMins = status === 'ENDED' ? Math.min(durationLimit, 82 + ((i * 5) % 38)) : 0;
        loginTimes = status === 'ENDED' ? [isoTodayAt(7, 32, 0)] : [];
      } else if (examStatus === 'SUSPENDED') {
        status = 'STARTED';
        online = false;
        suspended = true;
        durationMins = 32;
      } else {
        // STARTED / IN PROGRESS
        if (i === 5 || i === 13 || i === 21 || i === 29) {
          status = 'ENDED';
          online = false;
          durationMins = Math.min(durationLimit, 78 + (i % 20));
        } else if (i === 9 || i === 27) {
          status = 'NOT_STARTED';
          online = false;
          durationMins = 0;
          loginTimes = [];
          isRescheduled = true;
        } else {
          status = 'STARTED';
          online = i !== 18 && i !== 24;
          durationMins = 18 + ((i * 9) % 62);
        }
      }

      // Give realistic swap & login history on active/ended exams
      if (exam.id === 'exam-4' && i === 3) {
        const ip1 = '192.168.1.142';
        const ip2 = '192.168.1.178';
        const ip3 = '192.168.1.215';
        ipSwaps = [
          { previousIp: initialIp, swappedIp: ip1 },
          { previousIp: ip1, swappedIp: ip2 },
          { previousIp: ip2, swappedIp: ip3 },
        ];
        currentIp = ip3;
        loginTimes = [
          isoTodayAt(7, 31, 0),
          isoTodayAt(7, 44, 0),
          isoTodayAt(8, 2, 0),
          isoTodayAt(8, 19, 0),
        ];
        ipAddressHistory = [
          { ip_address: initialIp, time: isoTodayAt(7, 31, 0) },
          { ip_address: ip1, time: isoTodayAt(7, 44, 0) },
          { ip_address: ip2, time: isoTodayAt(8, 2, 0) },
          { ip_address: ip3, time: isoTodayAt(8, 19, 0) },
        ];
      } else if (examStatus !== 'NOT_STARTED' && (i === 2 || i === 16)) {
        const swappedIp = '192.168.1.' + (240 + i);
        ipSwaps = [{ previousIp: initialIp, swappedIp: swappedIp }];
        currentIp = swappedIp;
        loginTimes = [isoTodayAt(7, 31, 0), isoTodayAt(7, 46, 0)];
      }

      if (loginTimes.length === 0) {
        currentIp = '';
        ipSwaps = [];
        ipAddressHistory = [];
      }

      // Seed malpractice flags matching exam.malpractice_count
      if (exam.malpractice_count && i < exam.malpractice_count) {
        hasMalpractice = true;
      }
      if (i === 11 && examStatus === 'STARTED') {
        suspended = true;
        online = false;
      }

      const sections = combo.map(function (subj, sIdx) {
        const totalItems = sIdx === 0 ? 60 : 40;
        let attempted = 0;
        if (status === 'ENDED') {
          attempted = Math.max(Math.round(totalItems * 0.85), totalItems - ((i + sIdx) % 5));
        } else if (status === 'STARTED') {
          const ratio = Math.min(0.95, 0.25 + ((i * 13 + sIdx * 7) % 68) / 100);
          attempted = Math.round(totalItems * ratio);
        }
        return {
          id: 'sec-' + idx + '-' + sIdx,
          name: subj,
          total_attempted: attempted,
          total_items: totalItems,
        };
      });

      const totalAttempted = sections.reduce(function (sum, s) {
        return sum + s.total_attempted;
      }, 0);

      roster.push({
        id: exam.id + '-cand-' + idx,
        name: name,
        status: status,
        login_time: loginTimes[0] || null,
        duration_mins: durationMins,
        login_times: loginTimes,
        current_ip: currentIp,
        section_attempts: {
          total_attempted: totalAttempted,
          sections: sections,
        },
        suspended: suspended,
        compensatory_time_added: i === 4 && examStatus === 'STARTED',
        ip_addresses:
          loginTimes.length === 0
            ? []
            : ipAddressHistory
              ? ipAddressHistory
              : ipSwaps.length > 0
                ? [
                    { ip_address: initialIp, time: isoTodayAt(7, 31, 0) },
                    { ip_address: currentIp, time: isoTodayAt(7, 46, 0) },
                  ]
                : [{ ip_address: initialIp, time: isoTodayAt(7, 31, 0) }],
        online: online,
        login_field: loginField,
        end_time: status === 'ENDED' ? isoTodayAt(9, 15, 0) : null,
        end_times: status === 'ENDED' ? [isoTodayAt(9, 15, 0)] : [],
        score: [],
        retake: false,
        timed_out: false,
        batch: null,
        bvm_verified: !(status === 'NOT_STARTED' && i > 32),
        is_recheduled: isRescheduled,
        has_malpractice: hasMalpractice,
        accessibility_support: null,
        seat_no: seatNo,
        total_attempted: totalAttempted,
        calculated_total_attempted: totalAttempted,
        ip_swaps: ipSwaps,
      });
    }
    return roster;
  }

  function createSeedState() {
    const exams = [
      {
        id: 'exam-1',
        name: 'JAMB 2026 SESSION 1',
        description: 'Session 1',
        exam_type: 'DUMMY',
        status: 'NOT_STARTED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(7, 30, 0),
        end_date: isoTodayAt(9, 30, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: true,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(6, 15, 0),
        technical_issues_count: 2,
        malpractice_count: 3,
        overview: {
          status: 'NOT_STARTED',
          total_participants: 250,
          enable_lunch_exam: true,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: true,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'DUMMY',
        },
      },
      {
        id: 'exam-reschedule',
        name: 'JAMB 2026 SESSION 2',
        description: 'Session 2',
        exam_type: 'UTME',
        status: 'NOT_STARTED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(9, 0, 0),
        end_date: isoTodayAt(11, 0, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: true,
        uploaded_at: null,
        downloaded_at: isoTodayAt(6, 20, 0),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: 'NOT_STARTED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: true,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      },
      {
        id: 'exam-3',
        name: 'JAMB 2026 SESSION 3',
        description: 'Session 3',
        exam_type: 'UTME',
        status: 'LAUNCHED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(10, 30, 0),
        end_date: isoTodayAt(12, 30, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: true,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(6, 25, 0),
        technical_issues_count: 1,
        malpractice_count: 1,
        overview: {
          status: 'LAUNCHED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: true,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      },
      {
        id: 'exam-4',
        name: 'JAMB 2026 SESSION 4',
        description: 'Session 4',
        exam_type: 'UTME',
        status: 'STARTED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(13, 30, 0),
        end_date: isoTodayAt(15, 30, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: false,
        enable_end_exam: true,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(6, 30, 0),
        technical_issues_count: 1,
        malpractice_count: 0,
        overview: {
          status: 'STARTED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: false,
          enable_end_exam: true,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      },
      {
        id: 'exam-5',
        name: 'JAMB 2026 SESSION 5',
        description: 'Session 5',
        exam_type: 'DUMMY',
        status: 'ENDED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(16, 0, -1),
        end_date: isoTodayAt(18, 0, -1),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(14, 0, -1),
        technical_issues_count: 1,
        malpractice_count: 1,
        overview: {
          status: 'ENDED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: true,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'DUMMY',
        },
      },
      {
        id: 'exam-6',
        name: 'JAMB 2027 SESSION 1',
        description: 'Session 1',
        exam_type: 'UTME',
        status: 'ENDED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(8, 0, -1),
        end_date: isoTodayAt(10, 0, -1),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: isoTodayAt(10, 22, -1),
        downloaded_at: isoTodayAt(6, 0, -1),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: 'ENDED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: true,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      },
      {
        id: 'exam-7',
        name: 'JAMB 2027 SESSION 2',
        description: 'Session 2',
        exam_type: 'UTME',
        status: 'STARTED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(14, 0, 0),
        end_date: isoTodayAt(16, 0, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: false,
        enable_end_exam: true,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(7, 0, 0),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: 'STARTED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: false,
          enable_end_exam: true,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      },
      {
        id: 'exam-8',
        name: 'JAMB 2027 SESSION 3',
        description: 'Session 3',
        exam_type: 'UTME',
        status: 'SUSPENDED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(11, 30, 0),
        end_date: isoTodayAt(13, 30, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: false,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(7, 10, 0),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: 'SUSPENDED',
          total_participants: 250,
          enable_lunch_exam: false,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 0,
          bvm_pushed: false,
          exam_type: 'UTME',
        },
      },
      {
        id: 'exam-9',
        name: 'JAMB 2027 SESSION 4',
        description: 'Session 4',
        exam_type: 'UTME',
        status: 'NOT_STARTED',
        reschedule_status: 'RESCHEDULED',
        start_date: isoTodayAt(15, 0, 0),
        end_date: isoTodayAt(17, 0, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: true,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: isoTodayAt(7, 15, 0),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: 'NOT_STARTED',
          total_participants: 250,
          enable_lunch_exam: true,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      },
    ];

    const extraSessions = [
      { name: 'JAMB 2027 SESSION 5', description: 'Session 5' },
      { name: 'JAMB 2028 SESSION 1', description: 'Session 1' },
      { name: 'JAMB 2028 SESSION 2', description: 'Session 2' },
      { name: 'JAMB 2028 SESSION 3', description: 'Session 3' },
      { name: 'JAMB 2028 SESSION 4', description: 'Session 4' },
      { name: 'JAMB 2028 SESSION 5', description: 'Session 5' },
      { name: 'JAMB 2029 SESSION 1', description: 'Session 1' },
      { name: 'JAMB 2029 SESSION 2', description: 'Session 2' },
      { name: 'JAMB 2029 SESSION 3', description: 'Session 3' },
      { name: 'JAMB 2029 SESSION 4', description: 'Session 4' },
      { name: 'JAMB 2029 SESSION 5', description: 'Session 5' },
      { name: 'JAMB 2030 SESSION 1', description: 'Session 1' },
      { name: 'JAMB 2030 SESSION 2', description: 'Session 2' },
    ];

    extraSessions.forEach(function (entry, index) {
      const num = index + 10;
      const isUploaded = index % 3 === 0;
      const isEnded = index % 2 === 0 || isUploaded;
      const isLaunched = !isEnded && index % 4 === 1;
      const isForcedResched = !isEnded && !isLaunched && index % 5 === 4;
      const status = isEnded ? 'ENDED' : isLaunched ? 'LAUNCHED' : 'NOT_STARTED';

      exams.push({
        id: 'exam-' + num,
        name: entry.name,
        description: entry.description,
        exam_type: 'UTME',
        status: status,
        reschedule_status: isForcedResched ? 'FORCED_RESCHEDULED' : 'NONE',
        start_date: isoTodayAt(8 + (index % 7), 30, isEnded ? -1 : 0),
        end_date: isoTodayAt(10 + (index % 7), 30, isEnded ? -1 : 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: status === 'NOT_STARTED' && !isForcedResched,
        enable_start_exam: status === 'LAUNCHED',
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: isUploaded ? isoTodayAt(12 + (index % 5), 10, -1) : null,
        downloaded_at: isoTodayAt(6, 30, -1),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: status,
          total_participants: 250,
          enable_lunch_exam: status === 'NOT_STARTED' && !isForcedResched,
          enable_start_exam: status === 'LAUNCHED',
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: isUploaded,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'UTME',
        },
      });
    });

    const candidatesByExam = {};
    exams.forEach(function (exam) {
      candidatesByExam[exam.id] = buildCandidateRoster(exam);
    });

    const technicalIssues = [
      {
        id: 'issue-1',
        assessment_id: 'exam-1',
        center_id: '10001',
        category: 'Network & Connectivity',
        issue:
          'Workstation Node Switch Connectivity Fluctuation (LAN Pod 3) - Switch 03 in Hall A experienced intermittent packet drop during initial examination question asset caching. Cat6 trunk cables were reseated and gigabit uplink failover engaged on port 24. All 14 stations resumed synchronized telemetry within 90 seconds.',
        created_at: isoTodayAt(8, 14, 0),
      },
      {
        id: 'issue-2',
        assessment_id: 'exam-1',
        center_id: '10001',
        category: 'Biometric Scanner',
        issue:
          'Biometric Optical Scanner USB Buffer Lock at Station B - Optical fingerprint scanner locked up due to Windows USB power-saving state during batch check-in. Terminal was switched to high-performance profile and driver stack restarted.',
        created_at: isoTodayAt(8, 35, 0),
      },
      {
        id: 'issue-3',
        assessment_id: 'exam-3',
        center_id: '10001',
        category: 'Power & Facility',
        issue:
          'Auxiliary Power Phase Imbalance on Solar Inverter Array 2 - Inverter array 2 detected line voltage drop to 198V. The automatic static transfer switch shifted load instantaneously to the 45kVA Perkins diesel backup without workstation reboots.',
        created_at: isoTodayAt(10, 52, 0),
      },
      {
        id: 'issue-4',
        assessment_id: 'exam-4',
        center_id: '10001',
        category: 'Hardware / Workstation',
        issue:
          'Workstation WS-112 Display Signal Interruption - Candidate monitor display intermittently blinked black due to a loose HDMI connector pin. Candidate was transferred to adjacent hot-standby workstation WS-249 with exact timers preserved.',
        created_at: isoTodayAt(13, 48, 0),
      },
      {
        id: 'issue-5',
        assessment_id: 'exam-5',
        center_id: '10001',
        category: 'Network & Connectivity',
        issue:
          'Biometric Verification Image Synchronization Delay - Candidate passport thumbnails for 12 students in the pilot batch took 8 seconds to render. Local SQLite image cache was re-indexed and telemetry latency normalized under 15ms.',
        created_at: isoTodayAt(16, 12, -1),
      },
    ];

    const technicalReports = {
      'exam-1': {
        id: 'report-exam-1',
        center_id: '10001',
        assessment_id: 'exam-1',
        report:
          'Session Technical Audit & Infrastructure Summary\n\nThe UTME 2026 General Mock Session commenced punctually following standard pre-exam biometric verification. All 250 assigned candidates completed biometric check-in with a 99.8% first-pass match rate. Server resources remained within safe operating margins and local Gigabit LAN latency averaged 11ms with zero packet drop.',
        created_at: isoTodayAt(9, 45, 0),
        updated_at: isoTodayAt(9, 45, 0),
      },
      'exam-5': {
        id: 'report-exam-5',
        center_id: '10001',
        assessment_id: 'exam-5',
        report:
          'Day 1 Pilot Rehearsal & System Integrity Report\n\nPilot test and system integrity rehearsal concluded with full marks. All 250 candidates tested end-to-end question delivery, timer mechanics, review screen, and biometric submission verification without interruption.',
        created_at: isoTodayAt(18, 15, -1),
        updated_at: isoTodayAt(18, 15, -1),
      },
    };

    const malpracticeRecords = [
      {
        assessment_id: 'exam-1',
        malpractice_code: 'Contraband Communication Device',
        reason:
          'Invigilator observed candidate touching left ear repeatedly; search uncovered concealed magnetic micro-earpiece and active GSM module in pen pouch. Session terminated and exhibits logged.',
        login_values: [candidatesByExam['exam-1'][0].login_field],
        is_batched: false,
        created_at: isoTodayAt(8, 22, 0),
        candidates: [
          {
            name: candidatesByExam['exam-1'][0].name,
            login_value: candidatesByExam['exam-1'][0].login_field,
          },
        ],
      },
      {
        assessment_id: 'exam-1',
        malpractice_code: 'Unauthorized Collusion & Screen Glancing',
        reason:
          'Candidate observed making deliberate physical gestures and peeking toward neighboring workstation. Issued caution and reseated to isolated proctor terminal.',
        login_values: [candidatesByExam['exam-1'][1].login_field, candidatesByExam['exam-1'][2].login_field],
        is_batched: true,
        created_at: isoTodayAt(8, 47, 0),
        candidates: [
          {
            name: candidatesByExam['exam-1'][1].name,
            login_value: candidatesByExam['exam-1'][1].login_field,
          },
          {
            name: candidatesByExam['exam-1'][2].name,
            login_value: candidatesByExam['exam-1'][2].login_field,
          },
        ],
      },
      {
        assessment_id: 'exam-3',
        malpractice_code: 'Impersonation Attempt',
        reason:
          'Individual failed 4 successive biometric fingerprint checks during gate verification; facial recognition comparison triggered identity mismatch alert.',
        login_values: [candidatesByExam['exam-3'][0].login_field],
        created_at: isoTodayAt(10, 15, 0),
        candidates: [
          {
            name: candidatesByExam['exam-3'][0].name,
            login_value: candidatesByExam['exam-3'][0].login_field,
          },
        ],
      },
      {
        assessment_id: 'exam-5',
        malpractice_code: 'Unauthorized Inscription / Materials',
        reason:
          'Candidate discovered with handwritten formulas on reverse side of printed examination slip. Slip confiscated and incident filed.',
        login_values: [candidatesByExam['exam-5'][0].login_field],
        created_at: isoTodayAt(16, 30, -1),
        candidates: [
          {
            name: candidatesByExam['exam-5'][0].name,
            login_value: candidatesByExam['exam-5'][0].login_field,
          },
        ],
      },
    ];

    return {
      auth: {
        user: { username: '10001', name: 'David Adeleke', state: 'Abuja' },
        signedInPassword: null,
      },
      scheduler: {
        activeServer: 'MTN',
        availableServers: ['MTN', 'AIRTEL', 'GLO', 'OTHER'],
      },
      exams: exams,
      candidatesByExam: candidatesByExam,
      technicalIssues: technicalIssues,
      technicalReports: technicalReports,
      malpracticeRecords: malpracticeRecords,
    };
  }

  let memoryState = null;

  function loadState() {
    if (memoryState) return memoryState;
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.exams) && parsed.candidatesByExam) {
          memoryState = parsed;
          return memoryState;
        }
      }
    } catch (_) {
      // Ignore storage errors
    }
    memoryState = createSeedState();
    saveState();
    return memoryState;
  }

  function saveState() {
    if (!memoryState) return;
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
      }
    } catch (_) {
      // Ignore quota/storage errors
    }
  }

  function clone(val) {
    return JSON.parse(JSON.stringify(val));
  }

  const MockStore = {
    reset: function () {
      memoryState = createSeedState();
      saveState();
      return clone(memoryState);
    },

    // =====================================================================
    // Auth Session
    // =====================================================================
    getCurrentUser: function () {
      const state = loadState();
      return state.auth && state.auth.user ? clone(state.auth.user) : null;
    },

    getUserState: function () {
      const user = this.getCurrentUser();
      const raw = user && user.state ? String(user.state).trim() : '';
      if (!raw) return '';
      const normalized = raw === raw.toUpperCase() ? raw.toLowerCase() : raw;
      return normalized.charAt(0).toUpperCase() + normalized.slice(1);
    },

    getUserInitials: function () {
      const user = this.getCurrentUser();
      const name = (user && (user.name || user.username) ? String(user.name || user.username) : '').trim();
      if (!name) return '';
      const parts = name.split(/\s+/).filter(Boolean);
      if (parts.length === 0) return '';
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    },

    login: function (username, password) {
      const state = loadState();
      const trimmedUser = String(username || '').trim();
      const enteredPass = String(password || '');

      if (trimmedUser.toLowerCase() === 'offline') {
        return { ok: false, error: 'Network not connected!' };
      }
      if (trimmedUser.toLowerCase() === 'fail') {
        return { ok: false, error: 'Authentication failed. try again!' };
      }
      if (enteredPass === 'wrong' || enteredPass === 'wrongpass') {
        return { ok: false, error: 'Incorrect username or password.' };
      }

      const user = {
        username: trimmedUser || '10001',
        name: trimmedUser === '10001' ? 'David Adeleke' : 'Centre Admin',
        state: 'Abuja',
      };
      state.auth = {
        user: user,
        signedInPassword: enteredPass,
      };
      saveState();
      return { ok: true, user: clone(user) };
    },

    verifyPassword: function (entered) {
      const state = loadState();
      const saved = state.auth ? state.auth.signedInPassword : null;
      if (!saved) return true;
      return String(entered || '') === saved;
    },

    logout: function () {
      const state = loadState();
      state.auth = {
        user: null,
        signedInPassword: null,
      };
      saveState();
    },

    ensureDemoUser: function () {
      const state = loadState();
      if (!state.auth || !state.auth.user) {
        state.auth = {
          user: { username: '10001', name: 'David Adeleke', state: 'Abuja' },
          signedInPassword: null,
        };
        saveState();
      }
      return clone(state.auth.user);
    },

    // =====================================================================
    // Scheduler Gateway
    // =====================================================================
    getSchedulerState: function () {
      const state = loadState();
      return clone(state.scheduler);
    },

    switchSchedulerServer: function (server, opts) {
      const state = loadState();
      const normalized = String(server || 'MTN').trim().toUpperCase();
      if (opts && opts.simulateFailure) {
        return {
          success: false,
          endpoint: normalized,
          error: 'Failed to switch scheduler to ' + normalized,
        };
      }
      state.scheduler.activeServer = normalized;
      if (!state.scheduler.availableServers.includes(normalized)) {
        state.scheduler.availableServers.push(normalized);
      }
      saveState();
      return { success: true, endpoint: normalized };
    },

    // =====================================================================
    // Exams & KPIs
    // =====================================================================
    getExams: function () {
      const state = loadState();
      return clone(state.exams);
    },

    getExamById: function (examId) {
      const state = loadState();
      const found = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      return found ? clone(found) : null;
    },

    getExamListKpiStats: function () {
      const state = loadState();
      const exams = state.exams;
      let totalNotStarted = 0;
      let totalLaunched = 0;
      let totalInProgress = 0;
      let totalCompleted = 0;
      let totalUploaded = 0;

      exams.forEach(function (exam) {
        const st = String(exam.status || '').toUpperCase();
        if (st === 'NOT_STARTED') totalNotStarted++;
        else if (st === 'LAUNCH' || st === 'LAUNCHED') totalLaunched++;
        else if (st === 'STARTED') totalInProgress++;
        else if (st === 'ENDED') totalCompleted++;

        if (exam.uploaded_at && st === 'ENDED') {
          totalUploaded++;
        }
      });

      const totalExams = exams.length || totalNotStarted + totalLaunched + totalInProgress + totalCompleted;

      return {
        totalExams: totalExams,
        taken: totalInProgress + totalCompleted,
        uploaded: totalUploaded,
        inProgress: totalInProgress,
        completedToday: totalCompleted,
      };
    },

    activateExam: function (examId) {
      const state = loadState();
      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (!exam) return null;

      exam.status = 'LAUNCHED';
      exam.enable_lunch_exam = false;
      exam.enable_start_exam = true;
      exam.enable_end_exam = false;
      exam.enable_force_reschedule = false;
      if (exam.overview) {
        exam.overview.status = 'LAUNCHED';
        exam.overview.enable_lunch_exam = false;
        exam.overview.enable_start_exam = true;
        exam.overview.enable_end_exam = false;
        exam.overview.enable_force_reschedule = false;
      }

      const roster = state.candidatesByExam[exam.id] || [];
      roster.forEach(function (c, i) {
        if (i % 3 !== 0) c.online = true;
      });

      saveState();
      return clone(exam);
    },

    startExam: function (examId) {
      const state = loadState();
      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (!exam) return null;

      exam.status = 'STARTED';
      exam.enable_lunch_exam = false;
      exam.enable_start_exam = false;
      exam.enable_end_exam = true;
      exam.enable_force_reschedule = false;
      if (exam.overview) {
        exam.overview.status = 'STARTED';
        exam.overview.enable_lunch_exam = false;
        exam.overview.enable_start_exam = false;
        exam.overview.enable_end_exam = true;
        exam.overview.enable_force_reschedule = false;
      }

      const roster = state.candidatesByExam[exam.id] || [];
      roster.forEach(function (c, i) {
        if (!c.is_recheduled && c.status === 'NOT_STARTED') {
          c.status = 'STARTED';
          c.online = i % 7 !== 0;
          c.duration_mins = 12 + (i % 25);
          if (!c.login_times || c.login_times.length === 0) {
            const nowIso = new Date().toISOString();
            c.login_times = [nowIso];
            c.login_time = nowIso;
          }
          if (!c.current_ip) {
            c.current_ip = '192.168.1.' + (101 + i);
          }
          if (!Array.isArray(c.ip_addresses) || c.ip_addresses.length === 0) {
            c.ip_addresses = [{ ip_address: c.current_ip, time: c.login_times[0] }];
          }
          if (c.section_attempts && Array.isArray(c.section_attempts.sections)) {
            c.section_attempts.sections.forEach(function (s, sIdx) {
              if (s.total_attempted === 0) {
                s.total_attempted = Math.min(s.total_items, 4 + ((i + sIdx * 3) % 12));
              }
            });
            c.section_attempts.total_attempted = c.section_attempts.sections.reduce(function (sum, s) {
              return sum + s.total_attempted;
            }, 0);
          }
        }
      });

      saveState();
      return clone(exam);
    },

    endExam: function (examId) {
      const state = loadState();
      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (!exam) return null;

      exam.status = 'ENDED';
      exam.enable_lunch_exam = false;
      exam.enable_start_exam = false;
      exam.enable_end_exam = false;
      exam.enable_force_reschedule = false;
      if (exam.overview) {
        exam.overview.status = 'ENDED';
        exam.overview.enable_lunch_exam = false;
        exam.overview.enable_start_exam = false;
        exam.overview.enable_end_exam = false;
        exam.overview.enable_force_reschedule = false;
      }

      const roster = state.candidatesByExam[exam.id] || [];
      roster.forEach(function (c) {
        if (c.status === 'STARTED') {
          c.status = 'ENDED';
          c.online = false;
          c.end_time = new Date().toISOString();
        }
      });

      saveState();
      return clone(exam);
    },

    forceRescheduleExam: function (examId, reason, reuseCenter) {
      const state = loadState();
      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (!exam) return null;

      exam.reschedule_status = 'FORCED_RESCHEDULED';
      exam.enable_force_reschedule = false;
      exam.enable_lunch_exam = false;
      exam.enable_start_exam = false;
      if (exam.overview) {
        exam.overview.enable_force_reschedule = false;
        exam.overview.enable_lunch_exam = false;
        exam.overview.enable_start_exam = false;
        exam.overview.force_reschedule_reason = reason;
        exam.overview.reuse_center = Boolean(reuseCenter);
      }

      saveState();
      return clone(exam);
    },

    markExamUploaded: function (examId) {
      const state = loadState();
      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (!exam) return null;

      const nowIso = new Date().toISOString();
      exam.uploaded_at = nowIso;
      if (exam.overview) {
        exam.overview.uploaded_at = nowIso;
      }
      saveState();
      return clone(exam);
    },

    addDownloadedMockExam: function () {
      const state = loadState();
      const existing = state.exams.find(function (e) {
        return e.id === 'exam-downloaded-01';
      });
      if (existing) {
        return clone(existing);
      }

      const newExam = {
        id: 'exam-downloaded-01',
        name: 'JAMB 2026 SESSION 6',
        description: 'Session 6',
        exam_type: 'DUMMY',
        status: 'NOT_STARTED',
        reschedule_status: 'NONE',
        start_date: isoTodayAt(11, 0, 0),
        end_date: isoTodayAt(13, 0, 0),
        duration: 120,
        participant_count: 250,
        enable_lunch_exam: true,
        enable_start_exam: false,
        enable_end_exam: false,
        enable_force_reschedule: false,
        uploaded_at: null,
        downloaded_at: new Date().toISOString(),
        technical_issues_count: 0,
        malpractice_count: 0,
        overview: {
          status: 'NOT_STARTED',
          total_participants: 250,
          enable_lunch_exam: true,
          enable_start_exam: false,
          enable_end_exam: false,
          enable_force_reschedule: false,
          biometrics_enabled: true,
          technical_report_submitted: false,
          participants_bvm_pushed: 250,
          bvm_pushed: true,
          exam_type: 'DUMMY',
        },
      };

      state.exams.unshift(newExam);
      state.candidatesByExam[newExam.id] = buildCandidateRoster(newExam);
      saveState();
      return clone(newExam);
    },

    // =====================================================================
    // Candidates & Exam Details Stats
    // =====================================================================
    getCandidatesForExam: function (examId) {
      const state = loadState();
      if (!state.candidatesByExam[examId]) {
        const exam = state.exams.find(function (e) {
          return String(e.id) === String(examId);
        });
        if (!exam) return [];
        state.candidatesByExam[examId] = buildCandidateRoster(exam);
        saveState();
      }
      return clone(state.candidatesByExam[examId]);
    },

    getExamDetailStats: function (examId) {
      const state = loadState();
      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      const roster = state.candidatesByExam[examId] || this.getCandidatesForExam(examId);

      let startedCount = 0;
      let endedCount = 0;
      let bvmVerifiedCount = 0;
      let rescheduledCount = 0;
      let flaggedCount = 0;

      roster.forEach(function (c) {
        if (c.status === 'STARTED' || c.status === 'ENDED') startedCount++;
        if (c.status === 'ENDED') endedCount++;
        if (c.bvm_verified) bvmVerifiedCount++;
        if (c.is_recheduled) rescheduledCount++;
        if (c.has_malpractice) flaggedCount++;
      });

      const totalCandidates = roster.length;
      const bvmVerifiedPercent =
        totalCandidates > 0 ? Math.round((bvmVerifiedCount / totalCandidates) * 100) + '%' : '0%';

      return {
        totalCandidates: totalCandidates || (exam ? exam.participant_count : 0),
        totalStarted: startedCount,
        totalEnded: endedCount,
        bvmVerified: bvmVerifiedCount,
        bvmVerifiedPercent: bvmVerifiedPercent,
        rescheduledCount: rescheduledCount,
        flaggedCount: flaggedCount,
      };
    },

    rescheduleCandidates: function (examId, loginValues, reuseCenter) {
      const state = loadState();
      const roster = state.candidatesByExam[examId] || [];
      const targets = new Set((loginValues || []).map(String));
      const updated = [];

      roster.forEach(function (c) {
        if (targets.has(String(c.login_field)) || targets.has(String(c.id))) {
          c.is_recheduled = true;
          c.online = false;
          c.status = 'NOT_STARTED';
          c.reuse_center = Boolean(reuseCenter);
          updated.push(clone(c));
        }
      });

      saveState();
      return updated;
    },

    releaseCandidateIps: function (examId, loginValues) {
      const state = loadState();
      const roster = state.candidatesByExam[examId] || [];
      const targets = new Set((loginValues || []).map(String));
      const updated = [];

      roster.forEach(function (c, idx) {
        if (targets.has(String(c.login_field)) || targets.has(String(c.id))) {
          const prevIp = c.current_ip || '';
          const swapNum = (c.ip_swaps ? c.ip_swaps.length : 0) + 1;
          const nextIp = '192.168.1.' + (210 + ((idx + swapNum * 7) % 40));
          if (!Array.isArray(c.ip_swaps)) c.ip_swaps = [];
          c.ip_swaps.push({ previousIp: prevIp, swappedIp: nextIp });
          c.current_ip = nextIp;
          if (!Array.isArray(c.ip_addresses)) c.ip_addresses = [];
          c.ip_addresses.push({ ip_address: nextIp, time: new Date().toISOString() });
          updated.push(clone(c));
        }
      });

      saveState();
      return updated;
    },

    allowCandidateRelogin: function (examId, loginValues) {
      const state = loadState();
      const roster = state.candidatesByExam[examId] || [];
      const targets = new Set((loginValues || []).map(String));
      const granted = [];
      const skipped = [];

      roster.forEach(function (c) {
        if (targets.has(String(c.login_field)) || targets.has(String(c.id))) {
          if (c.status === 'ENDED') {
            skipped.push({ login_value: c.login_field, reason: 'ENDED' });
            return;
          }
          if (c.suspended) {
            skipped.push({ login_value: c.login_field, reason: 'SUSPENDED' });
            return;
          }
          if (!Array.isArray(c.login_times)) c.login_times = [];
          c.login_times.push(new Date().toISOString());
          if (c.status === 'STARTED') {
            c.online = true;
          }
          granted.push(c.login_field);
        }
      });

      saveState();
      return { granted: granted, skipped: skipped };
    },

    reportMalpractice: function (examId, malpracticeCode, reason, loginValues) {
      const state = loadState();
      const roster = state.candidatesByExam[examId] || [];
      const targets = new Set((loginValues || []).map(String));
      const matchedCandidates = [];

      roster.forEach(function (c) {
        if (targets.has(String(c.login_field)) || targets.has(String(c.id))) {
          c.has_malpractice = true;
          matchedCandidates.push({
            name: c.name,
            login_value: c.login_field,
          });
        }
      });

      const record = {
        assessment_id: examId,
        malpractice_code: malpracticeCode,
        reason: reason || 'Malpractice incident reported',
        login_values: Array.from(targets),
        is_batched: matchedCandidates.length > 1 || targets.size > 1,
        created_at: new Date().toISOString(),
        candidates: matchedCandidates,
      };
      state.malpracticeRecords.unshift(record);

      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (exam) {
        exam.malpractice_count = roster.filter(function (c) {
          return c.has_malpractice;
        }).length;
      }

      saveState();
      return clone(record);
    },

    // =====================================================================
    // Reports, Issues & Malpractice Queries
    // =====================================================================
    getTechnicalIssues: function () {
      const state = loadState();
      return clone(state.technicalIssues);
    },

    getTechnicalReports: function () {
      const state = loadState();
      return clone(state.technicalReports);
    },

    getMalpracticeRecords: function () {
      const state = loadState();
      return clone(state.malpracticeRecords);
    },

    saveTechnicalReport: function (examId, reportText) {
      const state = loadState();
      const nowIso = new Date().toISOString();
      const record = {
        id: 'report-' + examId + '-' + Date.now(),
        center_id: (state.auth && state.auth.user && state.auth.user.username) || '10001',
        assessment_id: examId,
        report: reportText,
        created_at: nowIso,
        updated_at: nowIso,
      };
      state.technicalReports[examId] = record;

      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (exam && exam.overview) {
        exam.overview.technical_report_submitted = true;
      }

      saveState();
      return clone(record);
    },

    saveTechnicalIssue: function (examId, category, issueText) {
      const state = loadState();
      const record = {
        id: 'issue-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        assessment_id: examId,
        center_id: (state.auth && state.auth.user && state.auth.user.username) || '10001',
        category: category,
        issue: issueText,
        created_at: new Date().toISOString(),
      };
      state.technicalIssues.unshift(record);

      const exam = state.exams.find(function (e) {
        return String(e.id) === String(examId);
      });
      if (exam) {
        exam.technical_issues_count = (exam.technical_issues_count || 0) + 1;
      }

      saveState();
      return clone(record);
    },
  };

  global.MockStore = MockStore;
})(typeof window !== 'undefined' ? window : globalThis);
